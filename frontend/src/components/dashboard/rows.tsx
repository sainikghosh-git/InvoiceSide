import { displayMoney, type Invoice } from '@/lib/domain';
import { sample } from '@/components/marketing/sample';
import { calculateInvoiceTotals } from '@/lib/domain';
export function Badge({ status }: { status: string }) {
  return <span className={'state ' + status}>{status}</span>;
}
export function Row({
  item,
  locale,
  children,
}: {
  item: Pick<Invoice, 'invoiceNumber' | 'currency' | 'status' | 'createdAt'> & {
    document: { dueDate?: string | null; clientSnapshot?: { name: string } };
    clientName?: string;
    totals: { totalMinor: string };
  };
  locale?: string;
  children?: React.ReactNode;
}) {
  return (
    <tr>
      <td>{item.invoiceNumber || 'Draft'}</td>
      <td>{item.clientName || item.document?.clientSnapshot?.name || '—'}</td>
      <td>{item.createdAt.slice(0, 10)}</td>
      <td>{item.document?.dueDate || '—'}</td>
      <td>{displayMoney(item.totals.totalMinor, item.currency, locale)}</td>
      <td>
        <Badge status={item.status} />
      </td>
      {children}
    </tr>
  );
}
export function Head({ actions = true }: { actions?: boolean }) {
  return (
    <thead>
      <tr>
        {['Number', 'Client', 'Created', 'Due', 'Amount', 'Status', ...(actions ? ['Actions'] : [])].map(
          (x) => (
            <th key={x}>{x}</th>
          ),
        )}
      </tr>
    </thead>
  );
}
export function SampleTable() {
  return (
    <>
      <b>Invoices · Sample workspace</b>
      <table>
        <Head actions={false} />
        <tbody>
          {(['draft', 'published', 'archived'] as const).map((status, i) => (
            <Row
              key={status}
              item={{
                status,
                invoiceNumber: i ? 'INV-000' + (3 - i) : null,
                document: sample,
                createdAt: sample.issueDate,
                currency: sample.currency,
                totals: calculateInvoiceTotals(sample),
              }}
            />
          ))}
        </tbody>
      </table>
    </>
  );
}
