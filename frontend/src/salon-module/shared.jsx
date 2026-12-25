import { STATUS_LABEL } from './format';

export function StatusBadge({ status }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{STATUS_LABEL[status] || status}</span>;
}

export function Notice({ kind = 'error', children }) {
  if (!children) return null;
  return (
    <p className={`notice notice-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}

export function Loading({ label = 'Loading' }) {
  return <p className="muted" aria-live="polite">{label}…</p>;
}
