'use client';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Area, Field, Select } from '@/components/ui/fields';
import type { Editing } from './money';
import { displayMoney, type Totals } from '@/lib/domain';
export function Items({
  d,
  change,
  totals,
}: {
  d: Editing;
  change: (p: Partial<Editing>) => void;
  totals?: Totals;
}) {
  function move(i: number, j: number) {
    const items = d.items.slice();
    [items[i], items[j]] = [items[j], items[i]];
    change({ items });
  }
  return (
    <div className="stack">
      {d.items.map((item, i) => {
        function patch(p: Partial<typeof item>) {
          change({ items: d.items.map((v, n) => (i === n ? { ...v, ...p } : v)) });
        }
        return (
          <div className="stack border-b border-line pb-4" key={i}>
            <div className="row">
              <b>Item {i + 1}</b>
              <div className="row ml-auto">
                {[ArrowUp, ArrowDown, Trash2].map((Icon, n) => (
                  <Button
                    aria-label={['Move up', 'Move down', 'Remove'][n] + ' item ' + (i + 1)}
                    size="icon"
                    variant="outline"
                    disabled={n === 0 ? i === 0 : n === 1 && i === d.items.length - 1}
                    key={n}
                    onClick={() =>
                      n === 2
                        ? change({ items: d.items.filter((_, x) => i !== x) })
                        : move(i, n === 0 ? i - 1 : i + 1)
                    }
                  >
                    <Icon size={16} />
                  </Button>
                ))}
              </div>
            </div>
            <Field
              label="Product or service"
              maxLength={150}
              value={item.name}
              onChange={(e) => patch({ name: e.target.value })}
            />
            <Area
              label="Description"
              maxLength={500}
              value={item.description ?? ''}
              onChange={(e) => patch({ description: e.target.value })}
            />
            <div className="pair">
              <Field
                label="Quantity"
                inputMode="decimal"
                maxLength={22}
                value={item.quantity}
                onChange={(e) => patch({ quantity: e.target.value })}
              />
              <Field
                label="Unit price"
                inputMode="decimal"
                maxLength={20}
                value={item.price}
                onChange={(e) => patch({ price: e.target.value })}
              />
            </div>
            {totals && <b>{displayMoney(totals.amounts[i], d.currency)}</b>}
          </div>
        );
      })}
      <Button
        variant="outline"
        disabled={d.items.length >= 100}
        onClick={() => change({ items: [...d.items, { name: '', quantity: '1', price: '0' }] })}
      >
        <Plus size={16} />
        Add item
      </Button>
      <div className="pair">
        <Select
          label="Discount"
          value={d.discount?.type ?? ''}
          onChange={(e) =>
            change({
              discount: e.target.value
                ? { type: e.target.value as 'fixed' | 'percentage', value: '0' }
                : null,
            })
          }
        >
          <option value="">None</option>
          <option value="percentage">Percentage</option>
          <option value="fixed">Fixed amount</option>
        </Select>
        {d.discount && (
          <Field
            label={d.discount.type === 'percentage' ? 'Discount %' : 'Discount amount'}
            inputMode="decimal"
            maxLength={22}
            value={d.discount.value}
            onChange={(e) => change({ discount: { ...d.discount!, value: e.target.value } })}
          />
        )}
      </div>
      <label>
        <input
          type="checkbox"
          checked={!!d.tax}
          onChange={(e) => change({ tax: e.target.checked ? { name: 'Tax', percentage: '0' } : null })}
        />{' '}
        Add manual tax after discount
      </label>
      {d.tax && (
        <div className="pair">
          <Field
            label="Tax label"
            value={d.tax.name}
            maxLength={50}
            onChange={(e) => change({ tax: { ...d.tax!, name: e.target.value } })}
          />
          <Field
            label="Tax %"
            inputMode="decimal"
            maxLength={10}
            value={d.tax.percentage}
            onChange={(e) => change({ tax: { ...d.tax!, percentage: e.target.value } })}
          />
        </div>
      )}
      {totals && <h3>Total · {displayMoney(totals.totalMinor, d.currency)}</h3>}
    </div>
  );
}
