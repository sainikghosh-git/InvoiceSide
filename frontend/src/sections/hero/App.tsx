'use client';
import { useRef, useEffect, useState } from 'react';
import { ArrowRight, ArrowDown, Layers3 } from 'lucide-react';
import Link from 'next/link';
import { Document } from '@/features/invoices/document';
import { sample } from '@/components/marketing/sample';
import { themes } from '@/lib/domain';
export default function Hero() {
  const ref = useRef<HTMLElement>(null),
    [index, choose] = useState(0),
    [manual, stop] = useState(false);
  useEffect(() => {
    const element = ref.current!,
      reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const draw = () => {
      frame = 0;
      const r = element.getBoundingClientRect();
      const p = reduce.matches ? 1 : Math.min(1, Math.max(0, -r.top / (r.height * 0.57)));
      element.style.setProperty('--offset', String(1 - p));
    };
    const update = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const timer = window.setInterval(() => {
      if (!manual && !reduce.matches && !document.hidden && element.getBoundingClientRect().bottom > 0)
        choose((i) => (i + 1) % 3);
    }, 4200);
    draw();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    reduce.addEventListener('change', update);
    return () => {
      removeEventListener('scroll', update);
      removeEventListener('resize', update);
      reduce.removeEventListener('change', update);
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, [manual]);
  return (
    <section ref={ref} className="rail">
      <div className="hero-copy">
        <h1>
          Professional invoices.
          <br />
          <em>Less paperwork.</em>
        </h1>
        <p>Customize, sign and download polished invoices. Keep every draft and final PDF in one place.</p>
        <div className="row">
          <Link className="cta acid" href="/signup">
            Create your first invoice <ArrowRight />
          </Link>
          <a className="cta glass" href="#workflow">
            See how it works <ArrowDown />
          </a>
        </div>
      </div>
      <div className="stage">
        <svg viewBox="0 0 750 680" aria-hidden="true" className="traces">
          <g fill="none" strokeWidth="1.4">
            {['#6595ff', '#ddf747', '#fff'].map((c, i) => (
              <g key={c} stroke={c} transform={'translate(0 ' + i * 43 + ')'}>
                <path d="M-160 740L85 598Q110 582 91 570L70 558Q48 542 80 524L620 212Q690 172 741 200L880 280" />
                <circle cx="161" cy="477" r="6" fill={c} />
                <circle cx="560" cy="247" r="7" fill="#060D3D" />
              </g>
            ))}
          </g>
        </svg>
        <div className="tower">
          <div className="slab base" />
          <div className="slab middle" />
          <div className="slab top" />
          <div className="hero-paper">
            <Document draft={{ ...sample, templateId: themes[index] }} number="INV-0001" />
          </div>
        </div>
        <div className="selector">
          <Layers3 size={17} />
          <span>Sample · {themes[index]}</span>
          {themes.slice(0, 3).map((name, i) => (
            <button
              key={name}
              aria-label={'Preview ' + name}
              aria-pressed={index === i}
              onClick={() => {
                choose(i);
                stop(true);
              }}
            />
          ))}
          <button className="pause" onClick={() => stop(!manual)}>
            {manual ? 'Play' : 'Pause'}
          </button>
        </div>
      </div>
    </section>
  );
}
