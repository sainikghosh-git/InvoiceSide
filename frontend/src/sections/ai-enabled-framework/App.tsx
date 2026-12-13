'use client';
import { useState } from 'react';
export default function Workflow() {
  const [on, set] = useState(true);
  return (
    <section id="workflow" className="rail centered" data-reveal>
      <h2>
        From a first draft to
        <br />a{' '}
        <button role="switch" aria-checked={on} aria-label="Show signed workflow" onClick={() => set(!on)}>
          <span />
        </button>{' '}
        {on ? 'signed' : 'custom'} invoice.
      </h2>
    </section>
  );
}
