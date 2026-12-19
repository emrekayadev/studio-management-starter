// Bütün paneli büyük yazıya geçirir. Boyutlar rem olduğu için yalnızca kök yazı boyutu değişir.
import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

const KEY = 'buyuk-yazi';

// Tarayıcı depolamayı kapatmış olabilir; o durumda tercih yalnızca sayfa açıkken geçerlidir.
function readPreference() {
  try { return localStorage.getItem(KEY) === 'true'; } catch { return false; }
}

export default function TextSizeButton() {
  const [large, setLarge] = useState(readPreference);
  useEffect(() => {
    document.documentElement.classList.toggle('large-text', large);
    try { localStorage.setItem(KEY, large); } catch { /* tercih saklanamadı */ }
  }, [large]);
  return (
    <button type="button" className="toolbar-button" aria-pressed={large} onClick={() => setLarge((value) => !value)}>
      <Icon name="text" size={20} /> Büyük yazı
    </button>
  );
}
