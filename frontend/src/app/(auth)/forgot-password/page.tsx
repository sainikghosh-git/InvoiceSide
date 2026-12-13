import Auth from '@/features/auth/form';
export const metadata = { title: 'forgot password' };
export default function Page() {
  return <Auth mode="forgot-password" />;
}
