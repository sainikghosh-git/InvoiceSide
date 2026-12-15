'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import type { Invoice } from '@/lib/domain';
import { useUpdate } from '@/components/dashboard/data';
import { Button, buttonVariants } from '@/components/ui/button';
import { Modal, useAction } from '@/components/ui/fields';
import { api, binary, download } from '@/lib/api';
export function Pdf({ item }: { item: Invoice }) {
  const [url, set] = useState(''),
    a = useAction();
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  function fetchFile(preview: boolean) {
    a.run(async () => {
      const file = await binary('/invoices/' + item.id + '/pdf', 'pdf');
      if (preview) set(URL.createObjectURL(file));
      else download(file, 'InvoiceSide-' + item.invoiceNumber + '.pdf');
    });
  }
  return (
    <>
      <Button variant="outline" disabled={a.pending} onClick={() => fetchFile(true)}>
        Preview PDF
      </Button>
      <Button disabled={a.pending} onClick={() => fetchFile(false)}>
        Download PDF
      </Button>
      {a.feedback}
      {url && (
        <Modal title="Saved PDF" close={() => set('')}>
          <iframe title="Final invoice" className="w-full h-[58dvh]" src={url} />
          <a className="textlink" href={url} download={'InvoiceSide-' + item.invoiceNumber + '.pdf'}>
            Download PDF
          </a>
        </Modal>
      )}
    </>
  );
}
export function Actions({
  item,
  detail = false,
  close,
}: {
  item: Invoice;
  detail?: boolean;
  close?: () => void;
}) {
  const router = useRouter(),
    a = useAction(),
    update = useUpdate(),
    key = useRef(''),
    path = '/invoices/' + item.id,
    link = '/dashboard' + path,
    draft = item.status === 'draft';
  function change(
    action: 'restore' | 'delete' | 'archive' | 'unarchive' | 'trash' | 'duplicate' | 'publish',
  ) {
    if (action === 'trash' && !confirm('Move this invoice to trash? Restore within 30 days.')) return;
    if (action === 'delete' && !confirm('Permanently delete this draft? This cannot be undone.')) return;
    if (
      action === 'publish' &&
      !confirm('Publish this version? It will use one publication and become read-only.')
    )
      return;
    a.run(async () => {
      const trash = action === 'restore' || action === 'delete',
        remove = action === 'trash' || action === 'delete';
      if (action === 'duplicate' && !key.current) key.current = crypto.randomUUID();
      const result = await api<Invoice>(
        (trash ? '/trash' : '') + path + (remove ? '' : '/' + action),
        remove ? 'DELETE' : 'POST',
        action === 'delete'
          ? { confirm: true }
          : action === 'publish'
            ? { version: item.version }
            : undefined,
        action === 'duplicate' ? key.current : action === 'publish' ? 'publish-' + item.id : undefined,
      );
      key.current = '';
      close?.();
      if (action === 'duplicate') router.push('/dashboard/invoices/' + result.id + '/edit');
      else if (detail && remove) router.replace('/dashboard/invoices');
      else if (action === 'publish') router.push(link);
      await update('/invoices', '/trash', '/dashboard', '/billing');
    });
  }
  function button(action: Parameters<typeof change>[0], name: string, danger = false) {
    return (
      <Button disabled={a.pending} variant={danger ? 'danger' : 'outline'} onClick={() => change(action)}>
        {name}
      </Button>
    );
  }
  return (
    <div className="stack">
      <div className="row invoice-actions">
        {item.isDeleted ? (
          <>
            {item.purgeAt && Date.parse(item.purgeAt) > Date.now() && button('restore', 'Restore')}
            {draft ? (
              button('delete', 'Delete forever', true)
            ) : (
              <span className="hint">Finalized record on retention hold</span>
            )}
          </>
        ) : (
          <>
            {!detail && (
              <Link className={buttonVariants({ variant: 'outline' })} href={link}>
                View invoice
              </Link>
            )}
            {draft ? (
              <>
                <Link className={buttonVariants()} href={link + '/edit'}>
                  Edit draft
                </Link>
                {button('publish', 'Publish')}
              </>
            ) : (
              <>
                <Pdf item={item} />
                {item.status === 'published'
                  ? button('archive', 'Archive')
                  : button('unarchive', 'Unarchive')}
              </>
            )}
            {button('duplicate', 'Duplicate')}
            {button('trash', 'Move to trash', true)}
          </>
        )}
      </div>
      {a.feedback}
    </div>
  );
}
