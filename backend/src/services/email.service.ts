import nodemailer, { Transporter } from 'nodemailer';
import { setTimeout as delay } from 'node:timers/promises';
import { ServiceUnavailableError } from '../middleware/errorHandler.js';
import { env } from '../config/env.js';

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    if (!env.SMTP_HOST || !env.SMTP_PORT || !env.SMTP_USER || !env.SMTP_PASS) {
      throw new ServiceUnavailableError('Email delivery is unavailable');
    }

    const localSmtp = ['localhost', '127.0.0.1', '::1'].includes(env.SMTP_HOST.toLowerCase());
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      requireTLS: env.NODE_ENV === 'production' || !localSmtp,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      disableFileAccess: true,
      disableUrlAccess: true,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
    });

  }
  return transporter;
}

export class EmailTransportVerificationError extends Error {
  constructor() {
    super('SMTP verification failed. Check the configured host, TLS port, and credentials.');
    this.name = 'EmailTransportVerificationError';
  }
}

export async function verifyEmailTransport(): Promise<void> {
  try {
    await getTransporter().verify();
  } catch {
    throw new EmailTransportVerificationError();
  }
}

function escapeHtml(value: string): string {
  const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return value.replace(/[&<>"']/g, char => entities[char]);
}

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

async function sendEmail(options: EmailOptions): Promise<void> {
  const transport = getTransporter();
  const from = env.EMAIL_FROM || 'InvoiceSide <noreply@invoiceside.com>';

  await transport.sendMail({ from, ...options });
}

export async function sendVerificationEmail(email: string, fullName: string, token: string): Promise<void> {
  const verifyUrl = `${env.APP_URL}/verify-email?token=${token}`;

  const text = `
Hello ${fullName},

Welcome to InvoiceSide! Please verify your email address by clicking the link below:

${verifyUrl}

The link expires in 24 hours. Use the password you chose when you registered. If you did not register, ignore this email.

If you didn't create an account, please ignore this email.

Thanks,
The InvoiceSide Team
  `.trim();

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #08090D; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0734DB; padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
    <h1 style="color: #FFFFFF; margin: 0; font-size: 28px; font-weight: 700;">InvoiceSide</h1>
    <p style="color: #DDF747; margin: 8px 0 0; font-size: 14px;">Create. Send. Sign.</p>
  </div>
  <div style="background: #FFFFFF; padding: 30px; border: 1px solid #E4E7EC; border-top: none; border-radius: 0 0 16px 16px;">
    <h2 style="color: #08090D; margin-top: 0;">Verify your email</h2>
    <p>Hello ${escapeHtml(fullName)},</p>
    <p>Welcome to InvoiceSide! Please verify your email address by clicking the button below:</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${verifyUrl}" style="background: #0734DB; color: #FFFFFF; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 600; display: inline-block;">Verify Email</a>
    </div>
    <p style="color: #737780; font-size: 14px;">Or copy this link: <br><a href="${verifyUrl}" style="color: #1260F8; word-break: break-all;">${verifyUrl}</a></p>
    <p style="color: #737780; font-size: 14px;">The link expires in 24 hours. Use the password you chose when you registered. If you did not register, ignore this email.</p>
    <hr style="border: none; border-top: 1px solid #E4E7EC; margin: 30px 0;">
    <p style="color: #737780; font-size: 12px; margin: 0;">If you didn't create an account, please ignore this email.</p>
  </div>
</body>
</html>
  `.trim();

  const message = { to: email, subject: 'Verify your InvoiceSide account', text, html };
  try {
    await sendEmail(message);
  } catch (error) {
    // Retry a temporary SMTP rejection or connection failure once with the same link.
    const { responseCode, code } = error as { responseCode?: number; code?: string };
    const temporary = responseCode
      ? responseCode >= 400 && responseCode < 500
      : ['ECONNECTION', 'ETIMEDOUT', 'ECONNRESET', 'EAI_AGAIN'].includes(code ?? '');
    if (!temporary) throw error;
    await delay(750);
    await sendEmail(message);
  }
}

export async function sendPasswordResetEmail(email: string, fullName: string, token: string): Promise<void> {
  const resetUrl = `${env.APP_URL}/reset-password?token=${token}`;

  const text = `
Hello ${fullName},

You requested a password reset for your InvoiceSide account. Click the link below to set a new password:

${resetUrl}

This link will expire in 1 hour.

If you didn't request this, please ignore this email or contact support.

Thanks,
The InvoiceSide Team
  `.trim();

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #08090D; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0734DB; padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
    <h1 style="color: #FFFFFF; margin: 0; font-size: 28px; font-weight: 700;">InvoiceSide</h1>
    <p style="color: #DDF747; margin: 8px 0 0; font-size: 14px;">Create. Send. Sign.</p>
  </div>
  <div style="background: #FFFFFF; padding: 30px; border: 1px solid #E4E7EC; border-top: none; border-radius: 0 0 16px 16px;">
    <h2 style="color: #08090D; margin-top: 0;">Reset your password</h2>
    <p>Hello ${escapeHtml(fullName)},</p>
    <p>You requested a password reset for your InvoiceSide account. Click the button below to set a new password:</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${resetUrl}" style="background: #0734DB; color: #FFFFFF; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 600; display: inline-block;">Reset Password</a>
    </div>
    <p style="color: #737780; font-size: 14px;">Or copy this link: <br><a href="${resetUrl}" style="color: #1260F8; word-break: break-all;">${resetUrl}</a></p>
    <p style="color: #737780; font-size: 14px;">This link will expire in 1 hour.</p>
    <hr style="border: none; border-top: 1px solid #E4E7EC; margin: 30px 0;">
    <p style="color: #737780; font-size: 12px; margin: 0;">If you didn't request this, please ignore this email or contact support.</p>
  </div>
</body>
</html>
  `.trim();

  await sendEmail({ to: email, subject: 'Reset your InvoiceSide password', text, html });
}

export async function sendWelcomeEmail(email: string, fullName: string): Promise<void> {
  const dashboardUrl = `${env.APP_URL}/dashboard`;

  const text = `
Hello ${fullName},

Your email has been verified! Welcome to InvoiceSide.

You can now create your first invoice: ${dashboardUrl}

Thanks,
The InvoiceSide Team
  `.trim();

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #08090D; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0734DB; padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
    <h1 style="color: #FFFFFF; margin: 0; font-size: 28px; font-weight: 700;">InvoiceSide</h1>
    <p style="color: #DDF747; margin: 8px 0 0; font-size: 14px;">Create. Send. Sign.</p>
  </div>
  <div style="background: #FFFFFF; padding: 30px; border: 1px solid #E4E7EC; border-top: none; border-radius: 0 0 16px 16px;">
    <h2 style="color: #08090D; margin-top: 0;">Welcome to InvoiceSide! 🎉</h2>
    <p>Hello ${escapeHtml(fullName)},</p>
    <p>Your email has been verified. You're now ready to create professional invoices.</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${dashboardUrl}" style="background: #0734DB; color: #FFFFFF; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 600; display: inline-block;">Create Your First Invoice</a>
    </div>
    <hr style="border: none; border-top: 1px solid #E4E7EC; margin: 30px 0;">
    <p style="color: #737780; font-size: 12px; margin: 0;">Need help? Check out our <a href="${env.APP_URL}/contact" style="color: #1260F8;">help center</a> or reply to this email.</p>
  </div>
</body>
</html>
  `.trim();

  await sendEmail({ to: email, subject: 'Welcome to InvoiceSide!', text, html });
}
export async function sendContactEmail(input: { name: string; email: string; subject: string; message: string }) {
  if (!env.SUPPORT_EMAIL) throw new ServiceUnavailableError('Contact delivery is unavailable');
  await getTransporter().sendMail({
    from: env.EMAIL_FROM,
    to: env.SUPPORT_EMAIL,
    replyTo: input.email,
    subject: `InvoiceSide contact: ${input.subject}`,
    text: `From ${input.name} (${input.email})\n\n${input.message}`,
  }).catch(() => { throw new ServiceUnavailableError('Contact delivery is unavailable'); });
}
