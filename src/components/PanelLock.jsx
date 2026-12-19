// API 401 döndürürse paneli gizler ve parola ister. Bilgisayarda parola ayarlanmadığı için hiç görünmez.
import { useEffect, useState } from 'react';
import { setPanelKey } from '../api.js';
import { getRooms } from '../services/catalog.service.js';
import Icon from './Icon.jsx';
import { ErrorMessage } from './Feedback.jsx';

export default function PanelLock({ children }) {
  const [locked, setLocked] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const lock = () => setLocked(true);
    window.addEventListener('panel-locked', lock);
    return () => window.removeEventListener('panel-locked', lock);
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setPanelKey(password.trim());
    try {
      // Parolayı arayüz değil API denetler; küçük bir liste isteği bunun için yeterlidir.
      await getRooms();
      setPassword('');
      setLocked(false);
    } catch (failure) {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  if (!locked) return children;
  return (
    <main className="lock">
      <form className="panel form-panel" onSubmit={submit}>
        <span className="brand-mark"><Icon name="chat" size={25} /></span>
        <h1>Torun Akademi</h1>
        <p className="muted">Yönetim paneline girmek için parolayı yazın.</p>
        <label className="field">
          <span>Panel parolası</span>
          <input type="password" autoComplete="current-password" required autoFocus value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <ErrorMessage error={error} />
        <button className="button primary" type="submit" disabled={busy}>{busy ? 'Kontrol ediliyor…' : 'Giriş yap'}</button>
      </form>
    </main>
  );
}
