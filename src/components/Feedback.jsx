// Yükleme, hata, boş liste ve veri hazır durumlarını ekranda ayırır.
import { useEffect, useState } from 'react';
export function ErrorMessage({ error, retry }) {
  if (!error) return null;
  return <div className="feedback error" role="alert"><strong>{error.status === 400 ? 'Form bilgilerini kontrol edin' : error.status === 409 ? 'Bu işlem yapılamadı' : error.status === 401 ? 'Giriş yapılamadı' : error.status === 403 ? 'Yetkiniz yok' : error.status ? `İstek tamamlanamadı (${error.status})` : 'Bağlantı sorunu'}</strong><p>{error.message}</p>{error.details?.length > 0 && <ul>{error.details.map((text, i) => <li key={i}>{text}</li>)}</ul>}{retry && <button className="button secondary" onClick={retry}>Tekrar dene</button>}</div>;
}
// Yanıt gecikirse nedenini açıklar; kullanıcı sitenin bozulduğunu sanmaz.
function Loading() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, []);
  return <div className="feedback loading" role="status"><span className="spinner" /> {slow ? 'Sunucu uyanıyor, ilk açılış bir dakikayı bulabilir…' : 'Veriler yükleniyor…'}</div>;
}
export function Resource({ resource, children, empty = 'Henüz kayıt bulunmuyor.' }) {
  if (resource.loading) return <Loading />;
  if (resource.error) return <ErrorMessage error={resource.error} retry={resource.reload} />;
  if (Array.isArray(resource.data) && resource.data.length === 0) return <div className="feedback empty" role="status"><strong>Kayıt bulunamadı</strong><p>{empty}</p></div>;
  return resource.data !== null ? children(resource.data) : null;
}
export function Notice({ children }) {
  return children ? <p className="success" role="status">{children}</p> : null;
}
export function PageHeading({ title, description, children }) {
  return <div className="page-heading"><div><p className="eyebrow">AKADEMİ YÖNETİMİ</p><h1>{title}</h1><p className="muted">{description}</p></div><div className="heading-actions">{children}</div></div>;
}
