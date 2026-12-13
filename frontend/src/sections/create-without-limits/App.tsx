import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
export default function Create() {
  return (
    <section className="rail centered lines stack" data-reveal>
      <h2>
        One invoice. Six styles.
        <br />
        Which one fits your work?
      </h2>
      <div className="row justify-center mt-5">
        <Link className="cta blue" href="/signup">
          Start free <ArrowRight />
        </Link>
        <a href="#templates" className="cta">
          Browse templates <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}
