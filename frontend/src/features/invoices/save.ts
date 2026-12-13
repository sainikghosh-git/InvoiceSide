'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, ApiError, message } from '@/lib/api';
import type { Invoice, Draft } from '@/lib/domain';
import { edit, prepare, type Editing } from './money';
export function useDraft(initial: Invoice) {
  const qc = useQueryClient();
  const [form, set] = useState(() => edit(initial.document)),
    latest = useRef(form),
    saved = useRef(form),
    record = useRef(initial);
  const [last, track] = useState(initial),
    [state, status] = useState('Saved'),
    [error, fail] = useState(''),
    [conflict, block] = useState(false);
  const flight = useRef<Promise<void> | null>(null),
    stale = useRef(false);
  const mounted = useRef(true);
  const dirty = form !== saved.current;
  function change(patch: Partial<Editing>) {
    const next = { ...latest.current, ...patch };
    latest.current = next;
    set(next);
    if (!stale.current) {
      status('Unsaved changes');
      fail('');
    }
  }
  const flush = useCallback(async () => {
    if (stale.current) throw Error('Reload this invoice to continue.');
    if (flight.current) await flight.current;
    while (latest.current !== saved.current && mounted.current) {
      if (flight.current) {
        await flight.current;
        continue;
      }
      const target = latest.current;
      status('Saving…');
      fail('');
      const write = async () => {
        const { document } = prepare(target);
        const prev = record.current;
        const diff = Object.fromEntries(
          (Object.keys(document) as (keyof Draft)[])
            .filter((k) => JSON.stringify(prev.document[k]) !== JSON.stringify(document[k]))
            .map((k) => [k, document[k]]),
        );
        const body = { ...diff, version: prev.version };
        if (new TextEncoder().encode(JSON.stringify(body)).length > 10240)
          throw Error('Changes exceed 10 KiB. Shorten this section before saving.');
        const result = Object.keys(diff).length
          ? await api<Invoice>('/invoices/' + prev.id, 'PATCH', body)
          : prev;
        record.current = result;
        saved.current = target;
        track(result);
        qc.setQueryData(['/invoices/' + prev.id], result);
        void qc.invalidateQueries({
          predicate: (q) => /^\/(dashboard|invoices\?)/.test(String(q.queryKey[0])),
          refetchType: 'none',
        });
      };
      flight.current = write();
      try {
        await flight.current;
        status('Saved');
      } catch (e) {
        if (e instanceof ApiError && e.status === 409) {
          stale.current = true;
          block(true);
        }
        status('Save failed');
        fail(message(e));
        throw e;
      } finally {
        flight.current = null;
      }
    }
    return record.current;
  }, [qc]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (!dirty || conflict) return;
    const timer = setTimeout(() => {
      flush().catch(() => {});
    }, 1350);
    function unload(e: BeforeUnloadEvent) {
      if (latest.current !== saved.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    function link(e: MouseEvent) {
      if (
        (e.target as Element)?.closest('a[href]') &&
        latest.current !== saved.current &&
        !confirm('Discard unsaved changes and leave?')
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    function back() {
      if (latest.current !== saved.current && !confirm('Discard unsaved changes and leave?'))
        history.forward();
    }
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', link, true);
    window.addEventListener('popstate', back);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeunload', unload);
      document.removeEventListener('click', link, true);
      window.removeEventListener('popstate', back);
    };
  }, [form, dirty, conflict, flush]);
  return { form, last, change, flush, state, error, dirty, conflict };
}
