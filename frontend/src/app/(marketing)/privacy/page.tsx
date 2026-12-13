import { Legal } from '@/components/marketing/legal';
import { meta } from '@/lib/meta';
export const metadata = meta(
  'Privacy Policy',
  'Read how InvoiceSide processes personal and invoice information.',
  '/privacy',
);
export default function Page() {
  return <Legal policy />;
}
