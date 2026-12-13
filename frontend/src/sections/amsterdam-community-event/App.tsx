'use client';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { Document } from '@/features/invoices/document';
import { sample } from '@/components/marketing/sample';
export default function Studio() {
  const ref = useRef<HTMLDivElement>(null),
    [slide, set] = useState(0);
  function step(n: number) {
    const el = ref.current!;
    el.scrollIntoView({ block: 'center' });
    el.scrollTo({
      left: el.clientWidth * n,
      behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
    });
  }
  return (
    <section className="rail" data-reveal>
      <div className="copy">
        <small>[ STUDIO WALKTHROUGH ]</small>
        <h2>After the design is delivered.</h2>
        <p>
          See how a studio bills for a brand identity and three hours of art direction. Follow the sample
          project from the worktable to the final document.
        </p>
        <button className="more" onClick={() => step(1)}>
          See the invoice <ArrowUpRight />
        </button>
      </div>
      <div
        className="carousel"
        ref={ref}
        onScroll={(e) => set(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        <article inert={slide !== 0}>
          <Image
            src="/images/studio.webp"
            alt="Designer arranging a blue print on a studio worktable"
            fill
            sizes="(max-width: 1280px) 100vw,1280px"
          />
          <div>
            01 / 02　 The project
            <button onClick={() => step(1)} aria-label="Next slide">
              <ArrowRight />
            </button>
          </div>
        </article>
        <article inert={slide !== 1}>
          <div className="walk-paper">
            <Document draft={sample} number="INV-0001" />
          </div>
          <div>
            <button onClick={() => step(0)} aria-label="Previous slide">
              <ArrowLeft />
            </button>
            02 / 02　 Sample PDF layout
            <Link href="/signup">
              Start free <ArrowUpRight />
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
