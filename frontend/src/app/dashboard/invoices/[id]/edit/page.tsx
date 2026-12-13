import { notFound } from 'next/navigation';
import InvoicePage from '@/features/invoices/editor';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  return <InvoicePage id={id} edit />;
}
