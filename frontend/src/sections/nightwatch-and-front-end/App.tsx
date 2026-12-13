import Link from 'next/link';
import { ArrowUpRight, Check, Building, Users, Signature, Palette } from 'lucide-react';
import { SampleTable } from '@/components/dashboard/rows';
export default function Organize() {
  return (
    <section className="rail halves" data-reveal>
      <div className="copy">
        <h2>A place for every invoice.</h2>
        <p>Search by client or number, filter by currency and keep completed work out of the active list.</p>
        <ul>
          <li>
            <Check />
            Archive published invoices
          </li>
          <li>
            <Check />
            Restore from trash for 30 days
          </li>
          <li>
            <Check />
            Duplicate a previous invoice as a draft
          </li>
        </ul>
        <Link href="/dashboard" className="more">
          Explore dashboard <ArrowUpRight />
        </Link>
        <div className="mini-table">
          <SampleTable />
        </div>
      </div>
      <div className="copy">
        <h2>Keep the details you use most.</h2>
        <p>
          Save business and client information for your next invoice. Your published documents keep their
          original details.
        </p>
        <Link className="more" href="/dashboard/settings/business">
          Set up a business <ArrowUpRight />
        </Link>
        <div className="files">
          {[Building, Users, Signature, Palette].map((Icon, i) => (
            <div key={i}>
              <Icon />
              {['Business profile', 'Client details', 'Saved signature', 'Invoice style'][i]}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
