'use client';
import { useState } from 'react';
import { colors, type Draft, type PlanConfig, type Template } from '@/lib/domain';
import { Area, Field, Select } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
import { Picker } from './templates';
type Design = Pick<Draft, 'customization' | 'templateId' | 'removeBranding'>;
function Color({ label, value, change }: { label: string; value: string; change: (v: string) => void }) {
  const [input, set] = useState<string>();
  return (
    <div className="row color-field">
      <input
        type="color"
        className="size-11"
        aria-label={label + ' picker'}
        value={value}
        onChange={(e) => {
          set(undefined);
          change(e.target.value);
        }}
      />
      <div className="flex-1">
        <Field
          label={label}
          maxLength={7}
          value={input ?? value}
          pattern="#[a-fA-F0-9]{6}"
          onBlur={() => set(undefined)}
          onChange={(e) => {
            const v = e.target.value;
            set(v);
            if (/^#[a-f0-9]{6}$/i.test(v)) change(v);
          }}
        />
      </div>
    </div>
  );
}
export function StyleControls({
  draft,
  templates,
  plan,
  change,
}: {
  draft: Design;
  templates: Template[];
  plan: PlanConfig;
  change: (patch: Partial<Design>) => void;
}) {
  const c = draft.customization,
    patch = (v: Draft['customization']) => change({ customization: { ...c, ...v } }),
    primary = c.primaryColor ?? colors[draft.templateId];
  return (
    <div className="stack">
      <Picker templates={templates} id={draft.templateId} onPick={(templateId) => change({ templateId })} />
      <p className="hint">
        {plan.name} · {plan.limits.customization} customization. Choose dark colors for readable text on white
        and white text on the table header.
      </p>
      <div className="pair">
        {(
          [
            ['fontFamily', 'Heading font', ['sans', 'serif']],
            ['pageSize', 'Paper size', ['A4', 'LETTER']],
            ['dateFormat', 'Date format', ['iso', 'long']],
            ['signaturePosition', 'Signature position', ['left', 'right']],
          ] as const
        ).map(([k, label, options]) => (
          <Select
            key={k}
            label={label}
            disabled={k === 'fontFamily' && draft.templateId === 'editorial'}
            value={k === 'fontFamily' && draft.templateId === 'editorial' ? 'serif' : (c[k] ?? options[0])}
            onChange={(e) => patch({ [k]: e.target.value })}
          >
            {options.map((v) => (
              <option key={v} value={v}>
                {
                  {
                    sans: 'Sans serif',
                    serif: 'Serif',
                    A4: 'A4',
                    LETTER: 'US Letter',
                    iso: 'ISO · YYYY-MM-DD',
                    long: 'Long date',
                    left: 'Left',
                    right: 'Right',
                  }[v]
                }
              </option>
            ))}
          </Select>
        ))}
        {(
          [
            ['primaryColor', 'Primary', primary],
            ['headingColor', 'Headings', '#08090D'],
            ['tableHeaderColor', 'Table header', primary],
            ['secondaryColor', 'Branding', '#414755'],
          ] as const
        ).map(([k, label, defaultValue]) => (
          <Color key={k} label={label} value={c[k] ?? defaultValue} change={(v) => patch({ [k]: v })} />
        ))}
      </div>
      <div className="row">
        {['#0734DB', '#060D3D', '#0F766E', '#7E22CE'].map((color) => (
          <button
            type="button"
            className="size-10 rounded-full swatch"
            title={'Apply palette ' + color}
            aria-pressed={
              primary === color && (c.tableHeaderColor ?? primary) === color && c.headingColor === color
            }
            aria-label={'Apply palette ' + color}
            key={color}
            style={{ background: color }}
            onClick={() => patch({ primaryColor: color, tableHeaderColor: color, headingColor: color })}
          />
        ))}
        <Button
          variant="outline"
          onClick={() => change({ customization: { footer: c.footer }, removeBranding: false })}
        >
          Reset style
        </Button>
      </div>
      <Area
        label="Footer"
        maxLength={500}
        value={c.footer ?? ''}
        onChange={(e) => patch({ footer: e.target.value })}
      />
      <label>
        <input
          type="checkbox"
          disabled={!plan.limits.brandingRemovable && !draft.removeBranding}
          checked={draft.removeBranding}
          onChange={(e) => change({ removeBranding: e.target.checked })}
        />{' '}
        Hide InvoiceSide branding (Pro)
      </label>
    </div>
  );
}
