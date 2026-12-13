'use client';
import { useState, useRef, type PointerEvent } from 'react';
import { api } from '@/lib/api';
import type { Signature } from '@/lib/domain';
import { usePage, useUpdate, Pager, Status } from '@/components/dashboard/data';
import { Button } from '@/components/ui/button';
import { Field, Select, useAction } from '@/components/ui/fields';
import { AssetField, upload } from './assets';
type Point = [number, number];
function Pad({ accept }: { accept: (id: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null),
    strokes = useRef<Point[][]>([]),
    pointer = useRef<number | null>(null),
    a = useAction();
  function draw() {
    const canvas = ref.current!,
      ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#08090D';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    for (const stroke of strokes.current) {
      ctx.beginPath();
      ctx.moveTo(...stroke[0]);
      ctx.lineTo(stroke[0][0] + 0.1, stroke[0][1]);
      for (const pt of stroke) ctx.lineTo(...pt);
      ctx.stroke();
    }
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    if (pointer.current !== e.pointerId) return;
    const c = e.currentTarget,
      b = c.getBoundingClientRect();
    strokes.current
      .at(-1)
      ?.push([((e.clientX - b.left) * c.width) / b.width, ((e.clientY - b.top) * c.height) / b.height]);
    draw();
  }
  return (
    <div className="stack">
      <canvas
        className="pad"
        width={1440}
        height={480}
        ref={ref}
        aria-label="Draw signature with mouse or touch, or use the Type option"
        onPointerDown={(e) => {
          if (!e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pointer.current = e.pointerId;
          strokes.current.push([]);
          move(e);
        }}
        onPointerMove={move}
        onLostPointerCapture={() => {
          pointer.current = null;
        }}
      />
      <div className="row">
        <Button
          variant="outline"
          onClick={() => {
            strokes.current.pop();
            draw();
          }}
        >
          Undo
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            strokes.current = [];
            draw();
          }}
        >
          Clear
        </Button>
        <Button
          disabled={a.pending}
          onClick={() =>
            a.run(async () => {
              if (!strokes.current.length) throw Error('Draw a signature first.');
              const blob = await new Promise<Blob>((resolve, reject) =>
                ref.current!.toBlob((b) => (b ? resolve(b) : reject(Error('Could not read drawing.')))),
              );
              accept(await upload(blob, 'signature'));
            })
          }
        >
          Use drawing
        </Button>
      </div>
      {a.feedback}
    </div>
  );
}
type Saved = { _id: string; label: string; signature: Signature };
export function SignatureEditor({
  value,
  change,
}: {
  value: Signature | null;
  change: (v: Signature | null) => void;
}) {
  const [mode, set] = useState(value?.type ?? 'typed'),
    [label, name] = useState(''),
    [page, go] = useState(1),
    a = useAction(),
    update = useUpdate();
  const q = usePage<Saved>('/signatures?page=' + page + '&limit=6');
  const typed =
    value?.type === 'typed'
      ? value
      : { type: 'typed' as const, text: '', color: '#08090D', fontSize: 22, fontFamily: 'script' as const };
  return (
    <div className="stack">
      <p className="hint">
        Insert a visual signature you’re authorized to use. This does not certify identity.
      </p>
      <div className="row">
        {(['typed', 'drawn', 'uploaded'] as const).map((t, i) => (
          <Button
            key={t}
            size="small"
            aria-pressed={t === mode}
            variant={t === mode ? 'default' : 'outline'}
            onClick={() => set(t)}
          >
            {['Type', 'Draw', 'Upload / paste'][i]}
          </Button>
        ))}
      </div>
      {mode === 'typed' ? (
        <>
          <Field
            label="Signature text"
            maxLength={120}
            value={typed.text}
            onChange={(e) => change(e.target.value ? { ...typed, text: e.target.value } : null)}
          />
          <div className="pair">
            <Select
              label="Signature font"
              value={typed.fontFamily}
              onChange={(e) => change({ ...typed, fontFamily: e.target.value as 'script' | 'italic' })}
            >
              <option value="script">Caveat</option>
              <option value="italic">Noto Sans Italic</option>
            </Select>
            <Field
              label={'Size · ' + typed.fontSize}
              type="range"
              min={10}
              max={36}
              value={typed.fontSize}
              onChange={(e) => change({ ...typed, fontSize: Number(e.target.value) })}
            />
            <Field
              label="Signature color"
              type="color"
              value={typed.color}
              onChange={(e) => change({ ...typed, color: e.target.value })}
            />
          </div>
        </>
      ) : mode === 'drawn' ? (
        <Pad accept={(assetId) => change({ type: 'drawn', assetId })} />
      ) : (
        <AssetField
          purpose="signature"
          id={value?.type === 'uploaded' ? value.assetId : undefined}
          change={(assetId) => change(assetId ? { type: 'uploaded', assetId } : null)}
        />
      )}
      {value && (
        <>
          <Button variant="outline" onClick={() => change(null)}>
            Clear inserted signature
          </Button>
          <Field
            label="Save for reuse as"
            value={label}
            maxLength={100}
            onChange={(e) => name(e.target.value)}
          />
          <Button
            disabled={!label.trim() || a.pending}
            onClick={() =>
              a.run(async () => {
                await api('/signatures', 'POST', { label, signature: value });
                name('');
                go(1);
                await update('/signatures');
              }, 'Signature saved.')
            }
          >
            Save signature
          </Button>
        </>
      )}
      {a.feedback}
      <Status query={q} />
      {q.data?.data.map((s) => (
        <div className="row justify-between" key={s._id}>
          <Button
            variant="outline"
            onClick={() => {
              change(s.signature);
              set(s.signature.type);
            }}
          >
            Use {s.label}
          </Button>
          <Button
            variant="ghost"
            disabled={a.pending}
            onClick={() => {
              if (confirm('Remove saved signature? Existing invoices keep their copy.'))
                a.run(async () => {
                  await api('/signatures/' + s._id, 'DELETE');
                  await update('/signatures');
                });
            }}
          >
            Remove saved
          </Button>
        </div>
      ))}
      {q.data && q.data.pagination.totalPages > 1 && <Pager data={q.data} go={go} />}
    </div>
  );
}
