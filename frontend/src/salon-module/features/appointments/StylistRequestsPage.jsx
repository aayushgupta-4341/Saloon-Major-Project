import { useCallback, useEffect, useState } from 'react';
import { acceptRequest, completeRequest, fetchRequests, proposeReschedule, rejectRequest } from './api';
import { apiMessage } from '../../api/http';
import { formatDateTime, formatRupees, toLocalInput } from '../../format';
import { Loading, Notice, StatusBadge } from '../../shared';

const TABS = [
  ['PENDING', 'New'],
  ['RESCHEDULE_PROPOSED', 'Offered'],
  ['ACCEPTED', 'Confirmed'],
  ['COMPLETED', 'Done'],
];

function RequestCard({ booking, onChanged }) {
  const [mode, setMode] = useState(null); // null | 'reject' | 'reschedule'
  const [reason, setReason] = useState('');
  const [when, setWhen] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [minWhen] = useState(() => toLocalInput(new Date(Date.now() + 30 * 60000))); // earliest offer time

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      onChanged();
    } catch (e) {
      setError(apiMessage(e) || '');
      setBusy(false);
    }
  };

  const submitReschedule = (e) => {
    e.preventDefault();
    if (!when) return setError('Pick the new date and time');
    run(() => proposeReschedule(booking._id, { proposedAt: new Date(when).toISOString(), note: note.trim() || undefined }));
  };

  const submitReject = (e) => {
    e.preventDefault();
    if (reason.trim().length < 3) return setError('Give a short reason (3+ characters)');
    run(() => rejectRequest(booking._id, reason.trim()));
  };

  return (
    <li className="card">
      <div className="salon-head">
        <h2>{booking.customer?.name || 'Customer'}</h2>
        <StatusBadge status={booking.status} />
      </div>
      <p><strong>{formatDateTime(booking.scheduledAt)}</strong></p>
      <ul className="lines">
        {booking.services.map((s) => (
          <li key={s.name}><span>{s.name}</span><span className="muted">{s.durationMin} min · {formatRupees(s.price)}</span></li>
        ))}
      </ul>
      <p className="muted">Total {formatRupees(booking.totalAmount)} · {booking.totalDurationMin} min</p>
      {booking.serviceAddress && <p className="muted">At {booking.serviceAddress}</p>}
      {booking.status === 'RESCHEDULE_PROPOSED' && booking.reschedule?.proposedAt && (
        <p className="muted">You offered {formatDateTime(booking.reschedule.proposedAt)}. Waiting for the customer</p>
      )}

      <Notice>{error}</Notice>

      {booking.status === 'PENDING' && !mode && (
        <div className="actions">
          <button className="btn" disabled={busy} onClick={() => run(() => acceptRequest(booking._id))}>Accept</button>
          <button className="btn btn-ghost" disabled={busy} onClick={() => { setError(''); setMode('reschedule'); }}>Offer new time</button>
          <button className="btn btn-danger" disabled={busy} onClick={() => { setError(''); setMode('reject'); }}>Reject</button>
        </div>
      )}

      {booking.status === 'ACCEPTED' || booking.status === 'PAID' ? (
        <button className="btn btn-ghost" disabled={busy} onClick={() => run(() => completeRequest(booking._id))}>Mark completed</button>
      ) : null}

      {mode === 'reschedule' && (
        <form onSubmit={submitReschedule} className="form">
          <label>New date and time
            <input className="input" type="datetime-local" required value={when} min={minWhen} onChange={(e) => setWhen(e.target.value)} />
          </label>
          <label>Message to customer (optional)
            <input className="input" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Fully booked at that time" />
          </label>
          <div className="actions">
            <button className="btn" disabled={busy}>Send offer</button>
            <button type="button" className="btn btn-ghost" onClick={() => setMode(null)}>Cancel</button>
          </div>
        </form>
      )}

      {mode === 'reject' && (
        <form onSubmit={submitReject} className="form">
          <label>Reason for rejecting
            <input className="input" maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Not available that day" />
          </label>
          <div className="actions">
            <button className="btn btn-danger" disabled={busy}>Reject request</button>
            <button type="button" className="btn btn-ghost" onClick={() => setMode(null)}>Cancel</button>
          </div>
        </form>
      )}
    </li>
  );
}

export default function StylistRequestsPage() {
  const [status, setStatus] = useState('PENDING');
  const [data, setData] = useState({ items: [], page: 1, hasMore: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    setError('');
    fetchRequests({ status, limit: 20 }, ctrl.signal)
      .then(setData)
      .catch((e) => { const m = apiMessage(e); if (m) setError(m); })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [status, version]);

  return (
    <section>
      <h1>Requests</h1>
      <div className="chips" role="tablist">
        {TABS.map(([value, label]) => (
          <button key={value} role="tab" aria-selected={status === value} className={`chip ${status === value ? 'chip-on' : ''}`} onClick={() => setStatus(value)}>
            {label}
          </button>
        ))}
      </div>
      <Notice>{error}</Notice>
      {loading ? <Loading /> : (
        <ul className="list">
          {data.items.map((b) => <RequestCard key={b._id} booking={b} onChanged={refresh} />)}
          {!data.items.length && !error && <li className="empty">Nothing here yet</li>}
        </ul>
      )}
    </section>
  );
}
