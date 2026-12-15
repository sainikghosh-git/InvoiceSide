import { z } from 'zod';
export type Page<T> = {
  data: T[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
};
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
  }
}
const errors: Record<string, string> = {
  PLAN_LIMIT_REACHED: 'Monthly publication limit reached. You can still save drafts.',
  FEATURE_NOT_AVAILABLE: 'Choose a template and branding available on your plan.',
  VERSION_CONFLICT: 'Another save changed this invoice. Reload the saved version before continuing.',
  TRASH_RECOVERY_EXPIRED: 'The recovery period has ended.',
  RETENTION_HOLD: 'This finalized invoice is on retention hold.',
  EMAIL_NOT_VERIFIED: 'Check your inbox for a verification link. Use the password you just entered.',
};
const http: Record<number, string> = {
  401: 'Please check your credentials or sign in again.',
  403: 'This action is unavailable.',
  404: 'Record unavailable.',
  409: 'This record has changed. Reload before continuing.',
  410: 'This link or record has expired.',
  413: 'This request exceeds the size limit.',
  415: 'Choose a PNG or JPEG file.',
  429: 'Too many requests. Wait before trying again.',
};
export function message(error: unknown) {
  return error instanceof Error ? error.message : 'Request failed. Please try again.';
}
let token = '',
  owner = '',
  rotateAt = 0,
  generation = 0,
  refreshing: Promise<void> | undefined;
export function clearIdentity() {
  generation++;
  token = '';
  owner = '';
  window.dispatchEvent(new Event('session-ended'));
}
export function notifyChange() {
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel('invoice-session');
    channel.postMessage('changed');
    channel.close();
  }
}
export function loginSession(value: string, id: string) {
  generation++;
  owner = id;
  token = value;
  rotateAt = Date.now() + 13 * 60_000;
  notifyChange();
}
type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';
async function request(path: string, method: Method, body: unknown, bearer: string, key?: string) {
  const headers = new Headers();
  if (bearer) headers.set('Authorization', 'Bearer ' + bearer);
  if (key) headers.set('Idempotency-Key', key);
  const raw = body instanceof Blob;
  if (body !== undefined) headers.set('Content-Type', raw ? body.type : 'application/json');
  let res: Response;
  try {
    res = await fetch('/api/v1' + path, {
      method,
      headers,
      body: raw ? body : JSON.stringify(body),
      cache: 'no-store',
      credentials: 'same-origin',
      redirect: 'error',
      signal: AbortSignal.timeout(25000),
    });
  } catch {
    throw new ApiError('Could not reach InvoiceSide. Check your connection and retry.', 0, 'NETWORK');
  }
  if (!res.ok) {
    const { error } = await res.json().catch(() => ({}));
    const code = String(error?.code ?? '');
    if (res.status === 400 && path === '/auth/verify-email') {
      throw new ApiError(
        error?.fields?.password
          ? 'Use the password you chose for this signup. If you forgot it, sign up again and open the new email.'
          : 'This link has expired or was already used. Try logging in or request another link.',
        res.status,
        code,
      );
    }
    const detail =
      res.status === 400
        ? Object.entries(error?.fields ?? {})
            .slice(0, 3)
            .map(([field, value]) => field + ' — ' + String(value))
            .join('. ')
        : '';
    throw new ApiError(
      errors[code] ||
        http[res.status] ||
        detail ||
        (res.status === 400 ? 'Check the fields and try again.' : 'Service unavailable. Try again shortly.'),
      res.status,
      code,
    );
  }
  return res;
}
async function json<T>(res: Response) {
  const data = await res.json();
  if (data.success !== true || !('data' in data)) throw new Error('Unexpected server response.');
  return data as { data: T };
}
export async function publicApi<T>(path: string, body?: unknown) {
  return (await json<T>(await request(path, body === undefined ? 'GET' : 'POST', body, ''))).data;
}
export function refresh() {
  if (refreshing) return refreshing;
  const start = generation;
  async function rotate() {
    if (start !== generation) throw new Error('Session changed.');
    const data = await publicApi<unknown>('/auth/refresh', {});
    const { accessToken } = z.object({ accessToken: z.string().min(1) }).parse(data);
    const me = await json<{ _id: string }>(await request('/users/me', 'GET', undefined, accessToken));
    if (start !== generation || !me.data._id || (owner && owner !== me.data._id))
      throw new ApiError('Session changed.', 401, 'ACCOUNT_CHANGED');
    token = accessToken;
    owner = me.data._id;
    rotateAt = Date.now() + 13 * 60_000;
  }
  refreshing = (navigator.locks ? navigator.locks.request('invoiceside-refresh', rotate) : rotate())
    .catch((error) => {
      if (start === generation && error.status === 401) clearIdentity();
      throw error;
    })
    .finally(() => {
      refreshing = undefined;
    });
  return refreshing;
}
async function authorized(path: string, method: Method, body?: unknown, key?: string) {
  const start = generation;
  if (!token || Date.now() >= rotateAt || refreshing) await refresh();
  if (start !== generation) throw new Error('Session changed.');
  const used = token;
  try {
    const res = await request(path, method, body, used, key);
    if (start !== generation) throw new Error('Session changed.');
    return res;
  } catch (error) {
    if (start !== generation || !(error instanceof ApiError) || error.status !== 401) throw error;
    if (
      error.code !== 'TOKEN_EXPIRED' &&
      (path === '/users/me/change-password' || (path === '/users/me' && method === 'DELETE'))
    )
      throw error;
    if (token === used) await refresh();
    if (start !== generation) throw new Error('Session changed.');
    // Retry only reads. A mutation needs an explicit retry with the same saved version.
    if (method !== 'GET') throw new Error('Session renewed. Retry your change.');
    return request(path, method, body, token);
  }
}
export async function api<T>(path: string, method: Method = 'GET', body?: unknown, key?: string) {
  return (await json<T>(await authorized(path, method, body, key))).data;
}
export async function list<T>(path: string) {
  return (await json<T[]>(await authorized(path, 'GET'))) as Page<T>;
}
export async function binary(path: string, type: 'pdf' | 'image') {
  const file = await (await authorized(path, 'GET')).blob();
  if (!(type === 'pdf' ? file.type === 'application/pdf' : /^image\/(png|jpeg)$/.test(file.type)))
    throw new Error('Invalid file response.');
  return file;
}
export function download(file: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
