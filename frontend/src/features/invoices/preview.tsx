'use client';
import { useState } from 'react';
import type { Draft, Totals } from '@/lib/domain';
import { Document } from './document';
import { useAsset } from '@/features/signatures/assets';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut } from 'lucide-react';
export function Preview({
  draft,
  totals,
  number,
  precision,
}: {
  draft: Draft;
  totals: Totals;
  number?: string | null;
  precision?: number;
}) {
  const [pdf, setPdf] = useState(false);
  const [scale, set] = useState(100),
    logo = draft.businessSnapshot.logoAssetId,
    id = draft.signature?.type === 'typed' ? undefined : draft.signature?.assetId;
  const l = useAsset(logo),
    s = useAsset(id);
  return (
    <div className="stack">
      <div className="row justify-between">
        <h3>{number || 'Live preview'}</h3>
        <div className="row">
          <Button
            size="icon"
            variant="outline"
            disabled={scale <= 75}
            aria-label="Zoom out"
            onClick={() => set(scale - 25)}
          >
            <ZoomOut size={17} />
          </Button>
          {scale}%
          <Button
            size="icon"
            variant="outline"
            aria-label="Zoom in"
            disabled={scale >= 200}
            onClick={() => set(scale + 25)}
          >
            <ZoomIn size={17} />
          </Button>
        </div>
      </div>
      {!number && (
        <div>
          <label className="row text-sm template-toggle">
            <input type="checkbox" checked={pdf} onChange={(e) => setPdf(e.target.checked)} /> Show standard
            PDF layout
          </label>
          {!pdf && <p className="hint">Screen preview only. Downloads use the standard PDF layout.</p>}
        </div>
      )}
      <div className="preview-viewport" tabIndex={0} role="region" aria-label="Scrollable invoice">
        <div style={{ width: scale + '%' }}>
          <Document
            concept={!number && !pdf}
            draft={draft}
            totals={totals}
            number={number}
            assets={{ ...(logo && l ? { [logo]: l } : {}), ...(id && s ? { [id]: s } : {}) }}
            precision={precision}
          />
        </div>
      </div>
      <p className="hint">Continuous preview. The published PDF determines final page breaks.</p>
    </div>
  );
}
