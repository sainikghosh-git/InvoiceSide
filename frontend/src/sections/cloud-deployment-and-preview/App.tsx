import { ArrowUpRight, Check, CloudCheck, FilePenLine, FileCheck2, Download } from 'lucide-react';
import Link from 'next/link';
export default function Cloud() {
  return (
    <section className="rail halves" data-reveal>
      <div className="copy">
        <h2>Pick up where you left off.</h2>
        <p>
          Valid edits save to your account as you work. Check the live preview alongside your draft, even
          before you publish.
        </p>
        <ul>
          <li>
            <Check />
            See when your changes have saved
          </li>
          <li>
            <Check />
            Review totals without leaving the editor
          </li>
        </ul>
        <Link className="more" href="/dashboard/drafts">
          Open drafts <ArrowUpRight />
        </Link>
        <div className="network" aria-hidden="true">
          <svg viewBox="0 0 700 180" preserveAspectRatio="none">
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={
                  'M-5 ' +
                  (i * 50 - 28) +
                  ' Q65 ' +
                  (i * 26 + 35) +
                  ' 140 ' +
                  (i * 26 + 35) +
                  'H560 Q635 ' +
                  (i * 26 + 35) +
                  ' 705 ' +
                  (i * 50 - 28)
                }
              />
            ))}
          </svg>
          <span>
            <CloudCheck /> Draft saved
          </span>
        </div>
      </div>
      <div className="copy lines">
        <h2>One number for every final invoice.</h2>
        <p>
          Publish to lock the details and assign the next number in your series. Download a PDF to share with
          your client.
        </p>
        <ul>
          <li>
            <Check />
            A4 and US Letter formats
          </li>
          <li>
            <Check />
            Download again without using your quota
          </li>
        </ul>
        <Link className="more" href="/dashboard/published">
          View published invoices <ArrowUpRight />
        </Link>
        <div className="tracks" aria-hidden="true">
          <span>
            <FilePenLine />
            Draft
          </span>
          <span>
            <FileCheck2 />
            INV-0001
          </span>
          <span>
            <Download />
            PDF
          </span>
        </div>
      </div>
    </section>
  );
}
