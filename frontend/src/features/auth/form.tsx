'use client';
import { useEffect, useState, useRef } from 'react';
import { Eye, EyeOff, ArrowRight, LoaderCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { publicApi, loginSession } from '@/lib/api';
import { Field, useAction } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
const names = {
  login: 'Log in',
  signup: 'Create account',
  'verify-email': 'Verify email',
  'forgot-password': 'Send reset link',
  'reset-password': 'Reset password',
  'resend-verification': 'Resend verification',
};
export const passwordSchema = z
  .string()
  .min(12)
  .max(72)
  .refine((v) => new TextEncoder().encode(v).length <= 72);
type Inputs = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
};
export default function Auth({ mode }: { mode: Exclude<keyof typeof names, 'resend-verification'> }) {
  const [visible, reveal] = useState(false);
  const [ready, enable] = useState(false);
  const [step, set] = useState<keyof typeof names>(mode),
    [done, finish] = useState(''),
    token = useRef(''),
    router = useRouter(),
    a = useAction();
  const { register, handleSubmit, reset } = useForm<Inputs>({ shouldUnregister: true });
  const login = step === 'login',
    signup = step === 'signup',
    verify = step === 'verify-email',
    recover = step === 'forgot-password',
    change = step === 'reset-password';
  useEffect(() => {
    enable(true);
    if (mode === 'verify-email' || mode === 'reset-password') {
      const value = new URLSearchParams(location.search).get('token');
      if (value) {
        token.current = value;
        history.replaceState(history.state, '', location.pathname);
      }
    }
  }, [mode]);
  function submit(v: Inputs) {
    return a.run(async () => {
      if ((signup || change) && !passwordSchema.safeParse(v.password).success)
        throw Error('Use at least 12 characters and at most 72 UTF-8 bytes.');
      if ((signup || change) && v.password !== v.confirmPassword) throw Error('Passwords do not match.');
      if ((verify || change) && !/^[0-9a-f]{64}$/.test(token.current))
        throw Error('Open the link in your email or request another one.');
      if (v.email && !z.email().safeParse(v.email.trim()).success)
        throw Error('Enter a valid email address.');
      const body = verify || change ? { ...v, token: token.current } : v;
      if (login) {
        const data = await publicApi<{ accessToken: string; user: { id: string } }>('/auth/login', body);
        loginSession(data.accessToken, data.user.id);
        const from = new URLSearchParams(location.search).get('from') || '';
        router.replace(/^\/dashboard(?:\/[a-zA-Z0-9-]+)*$/.test(from) ? from : '/dashboard');
        return;
      }
      await publicApi('/auth/' + (signup ? 'register' : step), body);
      reset();
      token.current = '';
      finish(
        verify
          ? 'Email verified. You can now log in.'
          : change
            ? 'Password reset. Sign in with your new password.'
            : recover
              ? 'If an account exists, check your inbox for a password reset link.'
              : 'Check your inbox and spam folder for a verification link. Use the password from that signup. If you already verified your email, log in instead.',
      );
    });
  }
  return (
    <div className="panel stack">
      <h1 className="text-3xl tracking-tight font-semibold">{done ? 'Next step' : names[step]}</h1>
      {!done && (login || signup) && (
        <p className="hint">
          {login
            ? 'Welcome back. Continue to your invoice workspace.'
            : 'Create and customize your first invoice for free.'}
        </p>
      )}
      {done ? (
        <p role="status">{done}</p>
      ) : (
        <form method="post" onSubmit={handleSubmit(submit)}>
          <fieldset className="stack" disabled={!ready || a.pending}>
            {signup && (
              <Field
                label="Full name"
                autoComplete="name"
                maxLength={100}
                required
                {...register('fullName')}
              />
            )}
            {!verify && !change && (
              <Field
                label="Email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                {...register('email')}
              />
            )}
            {verify && (
              <p className="hint">Enter the password you used when signing up to confirm this address.</p>
            )}
            {(signup || login || verify || change) && (
              <div className="relative">
                <Field
                  label={change ? 'New password' : 'Password'}
                  type={visible ? 'text' : 'password'}
                  autoComplete={signup || change ? 'new-password' : 'current-password'}
                  minLength={signup || change ? 12 : 1}
                  maxLength={signup || change ? 72 : 128}
                  style={{ paddingRight: 52 }}
                  required
                  {...register('password')}
                />
                <button
                  type="button"
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => reveal(!visible)}
                  className="absolute bottom-0 right-0 grid place-items-center size-[50px] text-slate-600"
                >
                  {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            )}
            {(signup || change) && (
              <>
                <p className="hint">At least 12 characters, up to 72 UTF-8 bytes.</p>
                <Field
                  label="Confirm password"
                  required
                  type="password"
                  autoComplete="new-password"
                  {...register('confirmPassword')}
                />
              </>
            )}
            {signup && (
              <label className="text-sm">
                <input type="checkbox" required {...register('acceptTerms')} /> I agree to the{' '}
                <Link className="textlink" target="_blank" href="/terms">
                  Terms
                </Link>{' '}
                and{' '}
                <Link target="_blank" className="textlink" href="/privacy">
                  Privacy Policy
                </Link>
                .
              </label>
            )}
            {a.feedback}
            {verify && a.error != null && (
              <Link href="/signup" className="textlink">
                Start signup again
              </Link>
            )}
            <Button type="submit" size="large" disabled={a.pending} aria-busy={a.pending}>
              {a.pending ? (
                <>
                  <LoaderCircle aria-hidden className="motion-safe:animate-spin" size={18} />
                  Please wait…
                </>
              ) : (
                <>
                  {names[step]}
                  <ArrowRight aria-hidden size={18} />
                </>
              )}
            </Button>
          </fieldset>
        </form>
      )}
      <div className="stack text-sm">
        {login && (
          <>
            <Link href="/forgot-password" className="textlink">
              Forgot password?
            </Link>
            <Link href="/signup" className="textlink">
              Create a free account
            </Link>
          </>
        )}
        {!login && (
          <Link className="textlink" href="/login">
            Back to log in
          </Link>
        )}
        {(login || (verify && !done) || (signup && done)) && (
          <button
            className="textlink text-left"
            disabled={a.pending}
            onClick={() => {
              reset();
              token.current = '';
              a.clearFeedback();
              finish('');
              set('resend-verification');
            }}
          >
            Resend verification
          </button>
        )}
        {change && !done && (
          <Link href="/forgot-password" className="textlink">
            Request another reset link
          </Link>
        )}
      </div>
    </div>
  );
}
