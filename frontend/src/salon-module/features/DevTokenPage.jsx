import { useState } from 'react';
import { TOKEN_KEY } from '../api/http';
import { Notice } from '../shared';

/** DEV ONLY. Paste a token printed by `npm run seed`. Remove once Aayush's login is merged. */
export default function DevTokenPage() {
  const [value, setValue] = useState('');
  const [saved, setSaved] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const save = (e) => {
    e.preventDefault();
    localStorage.setItem(TOKEN_KEY, value.trim());
    setValue('');
    setSaved(true);
  };
  const clear = () => { localStorage.removeItem(TOKEN_KEY); setSaved(false); };

  return (
    <form className="form" onSubmit={save}>
      <h1>Dev login</h1>
      <Notice kind="info">{saved ? 'A token is stored. Paste another to switch role' : 'No token stored'}</Notice>
      <textarea className="input" rows={4} value={value} onChange={(e) => setValue(e.target.value)} placeholder="Paste a customer or stylist token" />
      <div className="actions">
        <button className="btn" disabled={!value.trim()}>Save token</button>
        <button type="button" className="btn btn-ghost" onClick={clear}>Clear</button>
      </div>
    </form>
  );
}
