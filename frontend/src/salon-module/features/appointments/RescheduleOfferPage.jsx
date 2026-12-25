import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { confirmReschedule, declineReschedule, fetchAppointment } from './api';
import { apiMessage } from '../../api/http';
import { useModuleActions } from '../../ModuleContext';
import { formatDateTime } from '../../format';
import { Loading, Notice, StatusBadge } from '../../shared';

export default function RescheduleOfferPage() {
  const { id } = useParams();
  const { onChat } = useModuleActions();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // 'confirmed' | 'declined'

  useEffect(() => {
    const ctrl = new AbortController();
    fetchAppointment(id, ctrl.signal).then(setBooking).catch((e) => setError(apiMessage(e) || ''));
    return () => ctrl.abort();
  }, [id]);

  const respond = async (fn, outcome) => {
    setBusy(true);
    setError('');
    try {
      setBooking(await fn(id));
      setResult(outcome);
    } catch (e) {
      setError(apiMessage(e) || '');
    } finally {
      setBusy(false);
    }
  };

  if (!booking) return error ? <Notice>{error}</Notice> : <Loading />;

  const offer = booking.reschedule || {};
  const open = booking.status === 'RESCHEDULE_PROPOSED' && !result;
  const phone = booking.stylist?.phone;

  return (
    <section>
      <Link to="/appointments/mine" className="back">‹ My orders</Link>
      <h1>New time offered</h1>
      <p className="muted">{booking.stylist?.name}{booking.salon?.name ? ` at ${booking.salon.name}` : ''}</p>

      <div className="card">
        <div className="compare">
          <div><span className="muted">You asked for</span><p className="strike">{formatDateTime(offer.previousAt || booking.scheduledAt)}</p></div>
          <div><span className="muted">Stylist offers</span><p><strong>{formatDateTime(open ? offer.proposedAt : booking.scheduledAt)}</strong></p></div>
        </div>
        {offer.note && <p className="muted">“{offer.note}”</p>}
        <p><StatusBadge status={booking.status} /></p>
        {open && offer.expiresAt && <p className="muted">Reply before {formatDateTime(offer.expiresAt)}</p>}
      </div>

      <Notice>{error}</Notice>
      {result === 'confirmed' && <Notice kind="success">Your appointment is confirmed for {formatDateTime(booking.scheduledAt)}</Notice>}
      {result === 'declined' && <Notice kind="info">You declined the new time. The request is cancelled</Notice>}
      {!open && !result && <Notice kind="info">This offer is no longer open</Notice>}

      {open && (
        <div className="actions">
          <button className="btn" disabled={busy} onClick={() => respond(confirmReschedule, 'confirmed')}>Confirm new time</button>
          <button className="btn btn-ghost" disabled={busy} onClick={() => respond(declineReschedule, 'declined')}>Decline</button>
        </div>
      )}

      {open && (
        <div className="actions">
          {phone && <a className="btn btn-ghost" href={`tel:+91${phone}`}>Call stylist</a>}
          {/* Chat belongs to Tushar's screen: the host app passes onChat(booking) when it exists. */}
          {onChat && <button className="btn btn-ghost" onClick={() => onChat(booking)}>Chat</button>}
        </div>
      )}
    </section>
  );
}
