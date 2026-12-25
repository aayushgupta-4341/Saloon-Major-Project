import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchAppointment } from './api';
import { useModuleActions } from '../../ModuleContext';
import { apiMessage } from '../../api/http';
import { formatDateTime, formatRupees } from '../../format';
import { Loading, Notice, StatusBadge } from '../../shared';

// Hand-offs to other people's screens go through the host app (AppointmentsApp props),
// because the app has no URL router yet.

const POLL_MS = 15000; // while the request is waiting, re-check every 15 seconds

export default function RequestStatusPage() {
  const { id } = useParams();
  const { onProceedToPay, onChooseStylist } = useModuleActions();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      setBooking(await fetchAppointment(id, signal));
      setError('');
    } catch (e) {
      const msg = apiMessage(e);
      if (msg) setError(msg);
    }
  }, [id]);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    return () => ctrl.abort();
  }, [load]);

  const waiting = booking?.status === 'PENDING';
  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setInterval(() => load(), POLL_MS);
    return () => clearInterval(timer);
  }, [waiting, load]);

  if (!booking) return error ? <Notice>{error}</Notice> : <Loading />;

  const name = booking.salon?.name || booking.stylist?.name || 'The stylist';
  const { status } = booking;

  return (
    <section>
      <Link to="/appointments/mine" className="back">‹ My orders</Link>
      <h1>Your request</h1>

      {status === 'PENDING' && (
        <Notice kind="info">Waiting for {name} to respond. This page updates by itself</Notice>
      )}
      {status === 'ACCEPTED' && (
        <Notice kind="success">{name} has accepted your request</Notice>
      )}
      {status === 'REJECTED' && (
        <Notice>{name} has not accepted your request{booking.rejectionReason ? `: ${booking.rejectionReason}` : ''}</Notice>
      )}
      {status === 'RESCHEDULE_PROPOSED' && (
        <Notice kind="info">{name} offered a different time</Notice>
      )}
      {status === 'CANCELLED' && <Notice kind="info">This request was cancelled</Notice>}
      {status === 'EXPIRED' && <Notice kind="info">This request expired without a response</Notice>}
      {(status === 'PAID' || status === 'COMPLETED') && (
        <Notice kind="success">{status === 'PAID' ? 'Payment received' : 'This appointment is completed'}</Notice>
      )}
      <Notice>{error}</Notice>

      <div className="card">
        <div className="salon-head">
          <h2>{booking.stylist?.name}</h2>
          <StatusBadge status={status} />
        </div>
        {booking.salon?.name && <p className="muted">{booking.salon.name}</p>}
        <p><strong>{formatDateTime(booking.scheduledAt)}</strong></p>
        <ul className="lines">
          {booking.services.map((s) => (
            <li key={s.name}><span>{s.name}</span><span className="muted">{s.durationMin} min · {formatRupees(s.price)}</span></li>
          ))}
        </ul>
        <p className="muted">Total {formatRupees(booking.totalAmount)} · {booking.totalDurationMin} min</p>
        {booking.serviceAddress && <p className="muted">At {booking.serviceAddress}</p>}
      </div>

      <div className="actions">
        {status === 'ACCEPTED' && onProceedToPay && (
          <button className="btn" onClick={() => onProceedToPay(booking)}>Proceed to pay</button>
        )}
        {status === 'RESCHEDULE_PROPOSED' && (
          <Link className="btn" to={`/appointments/${booking._id}/reschedule`}>Review new time</Link>
        )}
        {(status === 'REJECTED' || status === 'EXPIRED' || status === 'CANCELLED') && onChooseStylist && (
          <button className="btn" onClick={() => onChooseStylist()}>Choose another stylist</button>
        )}
        {status === 'PENDING' && <button className="btn btn-ghost" onClick={() => load()}>Refresh now</button>}
      </div>
    </section>
  );
}
