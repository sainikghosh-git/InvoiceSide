import { meta } from '@/lib/meta';
import { Contact } from '@/components/marketing/contact';
export const metadata = meta('Contact', 'Ask about your account, invoices or product plans.', '/contact');
export default function Page() {
  return (
    <section className="rail copy pair">
      <div>
        <small>[ CONTACT ]</small>
        <h1 className="page-title mt-4">Talk to us.</h1>
        <p className="max-w-md">
          Need help with your account or have a product question? Leave out passwords, signatures and private
          client details.
        </p>
      </div>
      <Contact />
    </section>
  );
}
