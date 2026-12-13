'use client';
import Link from 'next/link';
import { UsageMeter } from '@/components/dashboard/usage';
import { useData, Status } from '@/components/dashboard/data';
import type { PlanConfig, Usage } from '@/lib/domain';
export default function Billing() {
  const plan = useData<PlanConfig>('/users/me/plan-limits'),
    usage = useData<Usage>('/billing/usage'),
    sub = useData<{ plan: string; billingEnabled: false }>('/billing/subscription');
  return (
    <div className="stack max-w-2xl">
      <Status query={plan} />
      <Status query={usage} />
      <Status query={sub} />
      {plan.data && sub.data && (
        <section className="panel stack">
          <h2>{plan.data.name}</h2>
          <p>Templates · {plan.data.limits.templates.join(', ')}</p>
          <p>{plan.data.limits.brandingRemovable ? 'Optional branding' : 'InvoiceSide branding included'}</p>
          <p className="hint">Paid checkout is disabled. No payment details are collected.</p>
          <Link href="/pricing" className="textlink">
            Compare plans
          </Link>
        </section>
      )}
      {usage.data && <UsageMeter usage={usage.data} />}
    </div>
  );
}
