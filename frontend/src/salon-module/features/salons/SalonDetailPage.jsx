import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchSalon } from './api';
import { apiMessage } from '../../api/http';
import { Loading, Notice } from '../../shared';

export default function SalonDetailPage() {
  const { id } = useParams();
  const [salon, setSalon] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const ctrl = new AbortController();
    setSalon(null);
    setError('');
    fetchSalon(id, ctrl.signal).then(setSalon).catch((e) => setError(apiMessage(e) || ''));
    return () => ctrl.abort();
  }, [id]);

  if (error) return <><Notice>{error}</Notice><Link to="/salons">Back to salons</Link></>;
  if (!salon) return <Loading />;

  const { address } = salon;
  return (
    <article>
      <Link to="/salons" className="back">‹ Salons</Link>
      <h1>{salon.name}</h1>
      <p className="muted">
        {salon.type.charAt(0) + salon.type.slice(1).toLowerCase()} salon · ★ {salon.rating.avg.toFixed(1)} ({salon.rating.count} reviews)
      </p>

      {salon.photos.length > 0 ? (
        <div className="photos">
          {salon.photos.slice(0, 4).map((src) => <img key={src} src={src} alt={`${salon.name} interior`} loading="lazy" />)}
        </div>
      ) : null}

      {salon.about && <p>{salon.about}</p>}

      <dl className="facts card">
        <dt>Address</dt>
        <dd>{[address.line1, address.area, address.city, address.pincode].filter(Boolean).join(', ')}</dd>
        <dt>Hours</dt>
        <dd>{salon.openingTime} to {salon.closingTime}</dd>
        <dt>Contact</dt>
        <dd><a href={`tel:+91${salon.phone}`}>{salon.phone}</a></dd>
      </dl>

      {/* Hand-off to Saranya's stylist list. Change the path if her route differs. */}
      <Link className="btn btn-block" to={`/stylists?salon=${salon._id}`}>Choose a stylist</Link>
    </article>
  );
}
