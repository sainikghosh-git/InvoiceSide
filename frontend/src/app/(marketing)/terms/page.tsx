import { Legal } from '@/components/marketing/legal';
import { meta } from '@/lib/meta';
export const metadata = meta(
  'Terms of Service',
  'Review account responsibilities and terms for using InvoiceSide.',
  '/terms',
);
export default function Page() {
  return <Legal />;
}
