import Auth from '@/features/auth/form';
export const metadata = { title: 'reset password' };
export default function Page() {
  return <Auth mode="reset-password" />;
}
