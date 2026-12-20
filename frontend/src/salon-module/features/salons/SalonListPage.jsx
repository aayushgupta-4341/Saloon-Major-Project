import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchSalons } from './api';
import { apiMessage } from '../../api/http';
import { formatDistance, Loading, Notice } from '../../shared';

const TYPES = [['', 'All'], ['UNISEX', 'Unisex'], ['MEN', 'Men'], ['WOMEN', 'Women']];
const PAGE_SIZE = 10;

export default function SalonListPage() {
  const [type, setType] = useState('');
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [coords, setCoords] = useState(null);
  const [geoNote, setGeoNote] = useState('');
  const [data, setData] = useState({ items: [], page: 1, hasMore: false });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  const buildParams = (page) => {
    const p = { page, limit: PAGE_SIZE };
    if (type) p.type = type;
    if (debounced) p.q = debounced;
    if (coords) Object.assign(p, coords);
    return p;
  };

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    setError('');
    fetchSalons(buildParams(1), ctrl.signal)
      .then(setData)
      .catch((e) => {
        const msg = apiMessage(e);
        if (msg) setError(msg);
      })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, debounced, coords]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const next = await fetchSalons(buildParams(data.page + 1));
      setData((d) => ({ ...next, items: [...d.items, ...next.items] }));
    } catch (e) {
      setError(apiMessage(e) || '');
    } finally {
      setLoadingMore(false);
    }
  };

  const findNearMe = () => {
    setGeoNote('');
    if (!navigator.geolocation) return setGeoNote('Location is not available on this device');
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setGeoNote('Allow location access to sort salons by distance'),
      { timeout: 8000 }
    );
  };

  return (
    <section>
      <h1>Salons</h1>
      <input
        className="input"
        type="search"
        placeholder="Search by salon name"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search salons"
      />
      <div className="chips" role="group" aria-label="Salon type">
        {TYPES.map(([value, label]) => (
          <button key={label} type="button" className={`chip ${type === value ? 'chip-on' : ''}`} aria-pressed={type === value} onClick={() => setType(value)}>
            {label}
          </button>
        ))}
        <button type="button" className={`chip ${coords ? 'chip-on' : ''}`} aria-pressed={Boolean(coords)} onClick={coords ? () => setCoords(null) : findNearMe}>
          {coords ? 'Near me ✕' : 'Near me'}
        </button>
      </div>
      <Notice kind="info">{geoNote}</Notice>
      <Notice>{error}</Notice>

      {loading ? <Loading /> : (
        <ul className="list">
          {data.items.map((s) => (
            <li key={s._id} className="card salon-card">
              <div className="salon-head">
                <h2>{s.name}</h2>
                <span className="rating" aria-label={`Rated ${s.rating.avg} out of 5`}>★ {s.rating.avg.toFixed(1)}</span>
              </div>
              <p className="muted">
                {s.type.charAt(0) + s.type.slice(1).toLowerCase()} salon · {s.address.area}
                {s.distanceMeters != null && ` · ${formatDistance(s.distanceMeters)} away`}
              </p>
              <p className="muted">Open {s.openingTime} to {s.closingTime}</p>
              <Link className="btn btn-ghost" to={`/salons/${s._id}`}>View more</Link>
            </li>
          ))}
          {!data.items.length && !error && <li className="empty">No salons match. Clear a filter or widen your search</li>}
        </ul>
      )}
      {data.hasMore && !loading && (
        <button className="btn btn-block" onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? 'Loading…' : 'Show more salons'}
        </button>
      )}
    </section>
  );
}
