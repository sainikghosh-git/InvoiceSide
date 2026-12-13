import Link from 'next/link';
import Image from 'next/image';
import { meta } from '@/lib/meta';
import { Final } from '@/components/marketing/extras';
export const metadata = meta(
  'About',
  'Why we built a simpler invoicing workspace for independent businesses.',
  '/about',
);
export default function About() {
  return (
    <>
      <section className="rail copy stack">
        <small>[ ABOUT INVOICESIDE ]</small>
        <h1 className="page-title max-w-4xl">Business paperwork should never slow down business.</h1>
        <p className="max-w-2xl">
          A freelancer finishing a project and a small studio billing its next client have the same problem.
          Copying yesterday’s spreadsheet means checking every formula, date and invoice number all over
          again.
        </p>
        <Image
          className="rounded-xl"
          src="/images/studio.webp"
          width={1800}
          height={800}
          alt="A blue print on a designer’s worktable"
        />
        <div className="pair py-8">
          <h2>Our approach</h2>
          <div>
            <p>
              Keep the work visible. Preview changes while you edit, reuse details you trust and let the
              system assign the next number. Every published invoice keeps the details you signed off on.
            </p>
            <Link className="textlink" href="/contact">
              Talk to us
            </Link>
          </div>
        </div>
      </section>
      <Final />
    </>
  );
}
