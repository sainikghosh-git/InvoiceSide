import Auth from '@/features/auth/form';
export const metadata = { title: 'login' };
export default function Page() {
  return <Auth mode="login" />;
}
