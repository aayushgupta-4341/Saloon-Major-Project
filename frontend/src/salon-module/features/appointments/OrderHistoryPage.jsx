import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMine } from './api';
import { apiMessage } from '../../api/http';
import { formatDateTime, formatRupees } from '../../format';
import { Loading, Notice, StatusBadge } from '../../shared';

const TABS = [['upcoming', 'Upcoming'], ['history', 'Past orders']];

export default function OrderHistoryPage() {
  const [bucket, setBucket] = useState('upcoming');
  const [data, setData] = useState({ items: [], page: 1, hasMore: false });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    setError('');
    fetchMine({ bucket, limit: 10 }, ctrl.signal)
      .then(setData)
      .catch((e) => { const m = apiMessage(e); if (m) setError(m); })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [bucket]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const next = await fetchMine({ bucket, limit: 10, page: data.page + 1 });
      setData((d) => ({ ...next, items: [...d.items, ...next.items] }));
    } catch (e) {
      setError(apiMessage(e) || '');
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section>
      <h1>My orders</h1>
      <div className="chips" role="tablist">
        {TABS.map(([value, label]) => (
          <button key={value} role="tab" aria-selected={bucket === value} className={`chip ${bucket === value ? 'chip-on' : ''}`} onClick={() => setBucket(value)}>
            {label}
          </button>
        ))}
      </div>
      <Notice>{error}</Notice>
      {loading ? <Loading /> : (
        <ul className="list">
          {data.items.map((b) => (
            <li key={b._id} className="card">
              <div className="salon-head">
                <h2>{b.salon?.name || b.stylist?.name}</h2>
                <StatusBadge status={b.status} />
              </div>
              <p className="muted">{b.salon?.name ? `with ${b.stylist?.name}` : 'Stylist appointment'}</p>
              <p><strong>{formatDateTime(b.scheduledAt)}</strong></p>
              <p className="muted">{b.services.map((s) => s.name).join(', ')} · {formatRupees(b.totalAmount)}</p>
              {b.status === 'REJECTED' && b.rejectionReason && <p className="muted">Reason: {b.rejectionReason}</p>}
              {b.status === 'RESCHEDULE_PROPOSED' ? (
                <Link className="btn" to={`/appointments/${b._id}/reschedule`}>Review new time</Link>
              ) : (
                <Link className="btn btn-ghost" to={`/appointments/${b._id}/status`}>View details</Link>
              )}
            </li>
          ))}
          {!data.items.length && !error && (
            <li className="empty">{bucket === 'upcoming' ? 'No upcoming appointments. Book a stylist to get started' : 'No past orders yet'}</li>
          )}
        </ul>
      )}
      {data.hasMore && !loading && (
        <button className="btn btn-block" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Loading…' : 'Show more'}</button>
      )}
    </section>
  );
}
