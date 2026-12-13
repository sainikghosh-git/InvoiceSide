import { Shell } from '@/components/dashboard/shell';
import './dashboard.css';
export const metadata = { title: 'Workspace', robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
