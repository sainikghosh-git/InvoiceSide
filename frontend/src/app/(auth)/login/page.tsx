import Auth from '@/features/auth/form';
export const metadata = { title: 'Log in' };
export default function Page() {
  return <Auth mode="login" />;
}
