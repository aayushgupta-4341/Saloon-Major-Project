// Tiny fetch wrapper that mimics the bits of axios this module uses, so no new dependency is needed.
// Default is the team's API. For solo testing against the sandbox server set VITE_SALON_API_URL=http://localhost:5001/api
const BASE = import.meta.env.VITE_SALON_API_URL || 'http://localhost:5000/api';

// The team's login keeps the JWT in React state, so the host app passes it in (see AppointmentsApp).
// localStorage 'token' is only a fallback for the sandbox Dev tab.
export const TOKEN_KEY = 'token';
let authToken = null;
export const setAuthToken = (token) => { authToken = token || null; };

async function request(method, url, { params, body, signal } = {}) {
  const query = params
    ? new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString()
    : '';
  const headers = { 'Content-Type': 'application/json' };
  const token = authToken || localStorage.getItem(TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${url}${query ? `?${query}` : ''}`, {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    const err = new Error(e.name === 'AbortError' ? 'canceled' : 'network');
    err.code = e.name === 'AbortError' ? 'ERR_CANCELED' : 'ERR_NETWORK';
    throw err;
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(json?.error?.message || 'Something went wrong. Try again');
    err.status = res.status;
    err.code = json?.error?.code;
    throw err;
  }
  return { data: json };
}

export const http = {
  get: (url, opts) => request('GET', url, opts),
  patch: (url, body, opts) => request('PATCH', url, { ...opts, body }),
};

/** Human-readable message for a failed request (null = cancelled, show nothing). */
export function apiMessage(err) {
  if (err?.code === 'ERR_CANCELED') return null;
  if (err?.code === 'ERR_NETWORK') return 'Mobile not connected to internet. Check your network and try again'; // E001
  return err?.message || 'Something went wrong. Try again';
}

export const unwrap = (res) => res.data.data;
