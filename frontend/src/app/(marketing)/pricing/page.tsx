import { Pricing, FAQ, Final } from '@/components/marketing/extras';
import { meta } from '@/lib/meta';
export const metadata = meta(
  'Pricing',
  'Compare Free Forever and InvoiceSide Pro template access, branding and publication allowances.',
  '/pricing',
);
export default function Page() {
  return (
    <>
      <h1 className="sr-only">InvoiceSide pricing</h1>
      <Pricing />
      <FAQ />
      <Final />
    </>
  );
}
