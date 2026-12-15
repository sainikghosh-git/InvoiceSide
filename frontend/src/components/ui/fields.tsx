'use client';
import { useState, useRef, useEffect, type ComponentProps, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './button';
import { message } from '@/lib/api';
export function Field({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="field">
      {label}
      <input className="control" {...props} />
    </label>
  );
}
export function Area({ label, ...props }: ComponentProps<'textarea'> & { label: string }) {
  return (
    <label className="field">
      {label}
      <textarea className="control" {...props} />
    </label>
  );
}
export function Select({ label, ...props }: ComponentProps<'select'> & { label: string }) {
  return (
    <label className="field">
      {label}
      <select className="control" {...props} />
    </label>
  );
}
export function Feedback({ error, success }: { error?: unknown; success?: string }) {
  return error ? (
    <p role="alert" className="fail">
      {message(error)}
    </p>
  ) : success ? (
    <p role="status" className="ok">
      {success}
    </p>
  ) : null;
}
export function useAction() {
  const lock = useRef(false),
    [pending, set] = useState(false),
    [error, fail] = useState<unknown>(),
    [success, done] = useState('');
  function clearFeedback() {
    fail(null);
    done('');
  }
  async function run(fn: () => Promise<unknown>, notice = '') {
    if (lock.current) return;
    lock.current = true;
    set(true);
    clearFeedback();
    try {
      await fn();
      done(notice);
    } catch (e) {
      fail(e);
    } finally {
      set(false);
      lock.current = false;
    }
  }
  return { run, pending, error, clearFeedback, feedback: <Feedback error={error} success={success} /> };
}
export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="row justify-between mb-5">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Button size="icon" variant="ghost" onClick={close} aria-label="Close">
          <X />
        </Button>
      </div>
      {children}
    </dialog>
  );
}
