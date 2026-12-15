'use client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, list, type Page } from '@/lib/api';
import { Feedback } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
export function useData<T>(path: string, options: { enabled?: boolean; staleTime?: number } = {}) {
  return useQuery({ queryKey: [path], queryFn: () => api<T>(path), ...options });
}
export function usePage<T>(path: string) {
  return useQuery({ queryKey: [path], queryFn: () => list<T>(path) });
}
export function useUpdate() {
  const qc = useQueryClient();
  return (...starts: string[]) =>
    qc.invalidateQueries({ predicate: (q) => starts.some((s) => String(q.queryKey[0]).startsWith(s)) });
}
export function Status({ query }: { query: { error: unknown; isPending: boolean; refetch: () => unknown } }) {
  return query.error ? (
    <div className="stack">
      <Feedback error={query.error} />
      <Button variant="outline" onClick={() => query.refetch()}>
        Retry
      </Button>
    </div>
  ) : query.isPending ? (
    <div role="status" className="panel animate-pulse">
      Loading…
    </div>
  ) : null;
}
export function Pager({ data, go }: { data: Page<unknown>; go: (page: number) => void }) {
  const { page, totalPages, total } = data.pagination;
  if (totalPages <= 1) return null;
  return (
    <div className="row justify-end">
      <span className="hint">
        {total} records · Page {page} of {Math.max(1, totalPages)}
      </span>
      <Button variant="outline" size="small" disabled={page <= 1} onClick={() => go(page - 1)}>
        Previous
      </Button>
      <Button variant="outline" size="small" disabled={page >= totalPages} onClick={() => go(page + 1)}>
        Next
      </Button>
    </div>
  );
}
