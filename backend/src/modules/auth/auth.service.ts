import mongoose, { ClientSession, Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import { createHmac } from 'node:crypto';
import { User, IUser } from '../users/user.model.js';
import { Session } from '../sessions/session.model.js';
import { VerificationToken, VerificationTokenType } from './auth.model.js';
import { AuthAttempt } from './authAttempts.model.js';
import { generateSecureToken, hashToken, refreshLifetimeMs, signAccessToken } from '../../utils/jwt.js';
import { sendVerificationEmail, sendPasswordResetEmail, sendWelcomeEmail } from '../../services/email.service.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { ForbiddenError, RateLimitError, UnauthorizedError, ValidationError } from '../../middleware/errorHandler.js';

const BCRYPT_COST = 12;
const dummyHash = bcrypt.hash(generateSecureToken(), BCRYPT_COST);

function duplicateKey(error: unknown): boolean {
  return error instanceof mongoose.mongo.MongoServerError && error.code === 11000;
}

async function countAccountAttempt(email: string, action: string): Promise<string> {
  const windowMs = 15 * 60_000;
  const expiresAt = new Date((Math.floor(Date.now() / windowMs) + 1) * windowMs);
  const key = createHmac('sha256', env.JWT_ACCESS_SECRET)
    .update(JSON.stringify([action, email, expiresAt.getTime()])).digest('hex');
  const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt } };
  let attempt;
  try {
    attempt = await AuthAttempt.findOneAndUpdate({ _id: key }, update, { upsert: true, returnDocument: 'after' });
  } catch (error) {
    if (!duplicateKey(error)) throw error;
    attempt = await AuthAttempt.findByIdAndUpdate(key, update, { returnDocument: 'after' });
  }
  if (!attempt || attempt.count > 5) throw new RateLimitError();
  return key;
}

type Signup = { signupPasswordHash: string; signupName: string };

async function issueEmailToken(userId: Types.ObjectId, type: VerificationTokenType, session: ClientSession, signup?: Signup) {
  const token = generateSecureToken();
  const hours = type === 'email_verification' ? 24 : 1;
  await VerificationToken.create([{
    userId, type, ...signup, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + hours * 3_600_000),
  }], { session });
  return token;
}

function deliver(action: string, send: () => Promise<void>): void {
  void send().catch(() => logger.error('Transactional email delivery failed', { action }));
}

export async function register(input: { fullName: string; email: string; password: string }): Promise<void> {
  await countAccountAttempt(input.email, 'registration');
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
  try {
    const token = await mongoose.connection.transaction(async (session) => {
      const [user] = await User.create([{
        fullName: input.fullName,
        email: input.email,
        passwordHash,
        termsAcceptedAt: new Date(),
      }], { session });
      return issueEmailToken(user._id, 'email_verification', session);
    });
    deliver('verification', () => sendVerificationEmail(input.email, input.fullName, token));
  } catch (error) {
    if (!duplicateKey(error)) throw error;
    // A repeat signup may propose credentials, but only the mailbox owner can commit them.
    await requestEmailToken(input.email, 'email_verification', {
      signupPasswordHash: passwordHash, signupName: input.fullName,
    });
  }
}

async function createSession(user: IUser, session: ClientSession, expiresAt: Date, userAgent?: string, ip?: string) {
  const id = new Types.ObjectId();
  const refreshToken = generateSecureToken();
  await Session.create([{
    _id: id, userId: user._id, tokenDigest: hashToken(refreshToken),
    userAgent: userAgent?.slice(0, 500), ip, expiresAt,
  }], { session });
  const accessToken = signAccessToken(user._id.toString(), id.toString());
  return { id, accessToken, refreshToken, expiresAt };
}

export async function login(input: { email: string; password: string }, userAgent?: string, ip?: string) {
  const key = await countAccountAttempt(input.email, 'login');
  const user = await User.findOne({ email: input.email }).select('+passwordHash');
  const matches = await bcrypt.compare(input.password, user?.passwordHash ?? await dummyHash);
  if (!user || !matches || user.accountStatus !== 'active') {
    throw new UnauthorizedError('Invalid email or password');
  }
  if (!user.emailVerifiedAt) {
    await requestEmailToken(user.email, 'email_verification', {
      signupPasswordHash: user.passwordHash, signupName: user.fullName,
    });
    throw new ForbiddenError('Check your inbox to verify your email', 'EMAIL_NOT_VERIFIED');
  }

  const tokens = await mongoose.connection.transaction(async (session) => {
    const current = await User.findOneAndUpdate(
      { _id: user._id, passwordHash: user.passwordHash, accountStatus: 'active', emailVerifiedAt: { $type: 'date' } },
      { $inc: { sessionMutation: 1 } }, { session, timestamps: false },
    );
    if (!current) throw new UnauthorizedError('Invalid email or password');
    return createSession(current, session, new Date(Date.now() + refreshLifetimeMs()), userAgent, ip);
  });
  await AuthAttempt.deleteOne({ _id: key });
  return { user, ...tokens };
}

export async function refreshAccessToken(refreshToken: string, userAgent?: string, ip?: string) {
  const result = await mongoose.connection.transaction(async (session) => {
    const current = await Session.findOne({
      tokenDigest: hashToken(refreshToken), expiresAt: { $gt: new Date() },
    }).session(session);
    if (!current) return null;

    // Serialize rotations, replay response and credential changes for this account.
    const user = await User.findOneAndUpdate(
      { _id: current.userId, accountStatus: 'active', emailVerifiedAt: { $type: 'date' } },
      { $inc: { sessionMutation: 1 } }, { session, timestamps: false },
    );
    if (!user) return null;
    if (current.revokedAt) {
      if (current.replacedBy) {
        await Session.updateMany({ userId: user._id, revokedAt: null }, { revokedAt: new Date() }, { session });
      }
      return null;
    }
    const tokens = await createSession(user, session, current.expiresAt, userAgent, ip);
    current.revokedAt = new Date();
    current.replacedBy = tokens.id;
    await current.save({ session });
    return tokens;
  });
  if (!result) throw new UnauthorizedError('Invalid or expired refresh token', 'REFRESH_TOKEN_INVALID');
  return result;
}

export async function logout(refreshToken: string): Promise<void> {
  const digest = hashToken(refreshToken);
  await mongoose.connection.transaction(async (session) => {
    const current = await Session.findOne({ tokenDigest: digest }).session(session);
    if (!current) return;
    await User.updateOne({ _id: current.userId }, { $inc: { sessionMutation: 1 } }, { session, timestamps: false });
    if (current.replacedBy) {
      await Session.updateMany({ userId: current.userId, revokedAt: null }, { revokedAt: new Date() }, { session });
    } else {
      await Session.updateOne({ _id: current._id, revokedAt: null }, { revokedAt: new Date() }, { session });
    }
  });
}

async function consumeEmailToken(token: string, type: VerificationTokenType, session: ClientSession) {
  const now = new Date();
  const grant = await VerificationToken.findOneAndUpdate(
    { tokenHash: hashToken(token), type, usedAt: null, expiresAt: { $gt: now } },
    { usedAt: now }, { session },
  ).select('+signupPasswordHash');
  if (!grant) throw new ValidationError('Invalid or expired token', { token: ['Invalid or expired token'] });
  return grant;
}

export async function verifyEmail(token: string, password: string): Promise<void> {
  const user = await mongoose.connection.transaction(async (session) => {
    const { userId, signupPasswordHash, signupName } = await consumeEmailToken(token, 'email_verification', session);
    const pending = await User.findOne({ _id: userId, accountStatus: 'active', emailVerifiedAt: null }).select('+passwordHash').session(session);
    if (!pending || !await bcrypt.compare(password, signupPasswordHash ?? pending.passwordHash)) {
      throw new ValidationError('Invalid verification credentials', { password: ['Use the password for this signup link.'] });
    }
    await VerificationToken.deleteMany({ userId, type: 'email_verification' }).session(session);
    return User.findOneAndUpdate(
      { _id: userId, accountStatus: 'active', emailVerifiedAt: null },
      { emailVerifiedAt: new Date(), ...(signupPasswordHash && {
        passwordHash: signupPasswordHash, fullName: signupName, termsAcceptedAt: new Date(),
      }) }, { session },
    );
  });
  if (user) deliver('welcome', () => sendWelcomeEmail(user.email, user.fullName));
}

async function requestEmailToken(email: string, type: VerificationTokenType, signup?: Signup): Promise<void> {
  // Signup and login already have per-account limits. Keep duplicate registration responses generic.
  if (!signup) await countAccountAttempt(email, type);
  const result = await mongoose.connection.transaction(async (session) => {
    const user = await User.findOneAndUpdate({
      email, accountStatus: 'active',
      emailVerifiedAt: type === 'email_verification' ? null : { $type: 'date' },
    }, { $inc: { sessionMutation: 1 } }, { session, timestamps: false });
    if (!user) return null;
    let proposal = signup;
    if (type === 'password_reset') {
      await VerificationToken.deleteMany({ userId: user._id, type, usedAt: null }).session(session);
    } else if (!proposal) {
      // Resend the latest attempt. Delayed verification emails remain usable until one succeeds.
      const last = await VerificationToken.findOne({ userId: user._id, type, usedAt: null, expiresAt: { $gt: new Date() } })
        .select('+signupPasswordHash').sort({ createdAt: -1, _id: -1 }).session(session);
      if (last?.signupPasswordHash && last.signupName) {
        proposal = { signupPasswordHash: last.signupPasswordHash, signupName: last.signupName };
      }
    }
    return { user, name: proposal?.signupName ?? user.fullName, token: await issueEmailToken(user._id, type, session, proposal) };
  });
  if (!result) return;
  const send = type === 'email_verification' ? sendVerificationEmail : sendPasswordResetEmail;
  deliver(type, () => send(result.user.email, result.name, result.token));
}

export const resendVerificationEmail = (email: string) => requestEmailToken(email, 'email_verification');
export const forgotPassword = (email: string) => requestEmailToken(email, 'password_reset');

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);
  await mongoose.connection.transaction(async (session) => {
    const { userId } = await consumeEmailToken(token, 'password_reset', session);
    const user = await User.findOneAndUpdate(
      { _id: userId, accountStatus: 'active', emailVerifiedAt: { $type: 'date' } },
      { passwordHash }, { session },
    );
    if (!user) throw new ValidationError('Invalid or expired token', { token: ['Invalid or expired token'] });
    await VerificationToken.deleteMany({ userId, type: 'password_reset', usedAt: null }).session(session);
    await Session.updateMany({ userId, revokedAt: null }, { revokedAt: new Date() }, { session });
  });
}
