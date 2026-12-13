import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, UpdateUserInput, ChangePasswordInput } from './user.model.js';
import { Session } from '../sessions/session.model.js';
import { VerificationToken } from '../auth/auth.model.js';
import { NotFoundError } from '../../utils/ownershipCheck.js';
import { UnauthorizedError } from '../../middleware/errorHandler.js';
import { getPlanConfig } from '../../config/plans.js';

export async function findUserById(id: string) {
  return User.findOne({ _id: id, accountStatus: 'active' });
}

export async function updateUser(userId: string, input: UpdateUserInput) {
  const set: Record<string, string> = {};
  if (input.fullName !== undefined) set.fullName = input.fullName;
  for (const [key, value] of Object.entries(input.preferences ?? {})) {
    if (value !== undefined) set[`preferences.${key}`] = value;
  }

  const user = Object.keys(set).length > 0
    ? await User.findOneAndUpdate(
      { _id: userId, accountStatus: 'active' }, { $set: set }, { returnDocument: 'after', runValidators: true },
    )
    : await findUserById(userId);
  if (!user) throw new NotFoundError('User not found');
  return user;
}

async function updateCredentials(userId: string, password: string, replacement?: string) {
  const user = await User.findOne({ _id: userId, accountStatus: 'active' }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new UnauthorizedError('Current password is incorrect');
  }

  const changes = replacement === undefined
    ? { accountStatus: 'pending_deletion' }
    : { passwordHash: await bcrypt.hash(replacement, 12) };

  await mongoose.connection.transaction(async session => {
    const result = await User.updateOne(
      { _id: userId, accountStatus: 'active', passwordHash: user.passwordHash },
      { $set: changes }, { session },
    );
    if (result.matchedCount !== 1) throw new UnauthorizedError('Credentials changed');
    await Session.updateMany({ userId, revokedAt: null }, { revokedAt: new Date() }, { session });
    await VerificationToken.deleteMany({ userId, usedAt: null }).session(session);
  });
}

export async function changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
  await updateCredentials(userId, input.currentPassword, input.newPassword);
}

export async function deleteUser(userId: string, password: string): Promise<void> {
  await updateCredentials(userId, password);
}

export async function getUserPlanLimits(userId: string) {
  const user = await findUserById(userId);
  if (!user) throw new NotFoundError('User not found');
  return getPlanConfig(user.plan);
}

export async function exportUserData(userId: string) {
  const user = await findUserById(userId);
  if (!user) throw new NotFoundError('User not found');
  return {
    fullName: user.fullName,
    email: user.email,
    emailVerifiedAt: user.emailVerifiedAt,
    termsAcceptedAt: user.termsAcceptedAt,
    accountStatus: user.accountStatus,
    plan: user.plan,
    monthlyPublishedCount: user.monthlyPublishedCount,
    billingPeriodStart: user.billingPeriodStart,
    preferences: user.preferences,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
