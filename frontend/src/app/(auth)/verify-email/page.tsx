import Auth from '@/features/auth/form';
export const metadata = { title: 'verify email' };
export default function Page() {
  return <Auth mode="verify-email" />;
}
