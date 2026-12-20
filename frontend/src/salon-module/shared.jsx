const IST = 'Asia/Kolkata';

export const formatDateTime = (iso) =>
  iso ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: IST }).format(new Date(iso)) : '';

export const formatRupees = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export const formatDistance = (m) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`);

const pad = (n) => String(n).padStart(2, '0');
/** Value for <input type="datetime-local"> in the browser's local time. */
export const toLocalInput = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export const STATUS_LABEL = {
  PENDING: 'Waiting for stylist',
  ACCEPTED: 'Confirmed',
  REJECTED: 'Declined by stylist',
  RESCHEDULE_PROPOSED: 'New time offered',
  CANCELLED: 'Cancelled',
  PAID: 'Paid',
  COMPLETED: 'Completed',
  EXPIRED: 'Expired',
};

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
