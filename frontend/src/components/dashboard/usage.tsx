import Link from 'next/link';
import type { Usage } from '@/lib/domain';
export function UsageMeter({ usage: u }: { usage: Usage }) {
  return (
    <div className="usage panel">
      <div className="row justify-between">
        <b>
          {u.published}
          {u.limit !== null ? ' of ' + u.limit : ''} published · {u.period} UTC
        </b>
        <Link href="/dashboard/settings/billing" className="textlink">
          Plan details
        </Link>
      </div>
      {u.limit !== null && u.limit > 0 && (
        <progress aria-label="Monthly publication usage" value={u.published} max={u.limit} />
      )}
      <p className="hint">Drafts and repeat downloads don’t use your allowance.</p>
    </div>
  );
}
