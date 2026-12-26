// Demo API client (production: server-side fetch / React Query)
const BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000/api/v1';

export async function api<T = any>(
  path: string,
  opts: { method?: string; body?: any; token?: string; query?: Record<string, string> } = {},
): Promise<T> {
  const qs = opts.query
    ? '?' + new URLSearchParams(opts.query).toString()
    : '';
  const res = await fetch(`${BASE}${path}${qs}`, {
    method: opts.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    cache: 'no-store',
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  kyc?: { status: string } | null;
}

export function formatBDT(n: number) {
  return `৳${n.toLocaleString('en-BD')}`;
}

export function fmtDate(d: string | Date) {
  return new Date(d).toLocaleDateString('en-BD', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function roleColor(role: string) {
  switch (role) {
    case 'SUPER_ADMIN': return 'badge-red';
    case 'ADMIN': return 'badge-blue';
    case 'OWNER': return 'badge-gold';
    case 'GUEST': return 'badge-green';
    case 'STAFF': return 'badge-slate';
    default: return 'badge-slate';
  }
}
