// Herkese açık tanıtım sayfası (#home). Dersleri ve haftalık programı API'nin girişsiz ucundan alır.
import { useAuth } from '../auth.jsx';
import { addDays, studioDate } from '../api.js';
import { getProgram } from '../services/public.service.js';
import useResource from '../hooks/useResource.js';
import Icon from '../components/Icon.jsx';
import TextSizeButton from '../components/TextSizeButton.jsx';
import { Resource } from '../components/Feedback.jsx';

// Veritabanında yalnızca ders adı var; burada açıklaması olmayan yeni ders adıyla gösterilir.
const descriptions = {
  'Temel Telefon': 'Açma kapama, ses ayarı, rehbere kişi ekleme, arama yapma. Hiç bilmeyenler buradan başlar.',
  WhatsApp: 'Mesaj yazma, sesli mesaj bırakma, gelen fotoğrafı açma.',
  'Görüntülü Arama': 'Uzaktaki çocuğunuzu, torununuzu görerek konuşma.',
  'e-Devlet': 'Giriş yapma, belge alma, randevu ve borç sorgulama.',
  'İnternette Güvenlik': 'Sahte mesajı, “savcıyım” diyen telefonu ve dolandırıcı linkini tanıma.',
  'Fotoğraf Çekme': 'Net fotoğraf çekme, albümde bulma, sevdiklerinize gönderme.',
};
const weekday = new Intl.DateTimeFormat('tr-TR', { weekday: 'long', timeZone: 'UTC' });
const dayMonth = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' });

function scrollToId(event, id) {
  // Adresin # bölümü sayfa seçimi için kullanıldığından bölüm bağlantıları kaydırmayla çalışır.
  event.preventDefault();
  const target = document.getElementById(id);
  target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  target.focus({ preventScroll: true });
}

function Lessons({ lessons }) {
  const open = lessons.filter((lesson) => !lesson.prerequisite);
  const later = lessons.filter((lesson) => lesson.prerequisite);
  return (
    <>
      <ul className="lesson-grid first">
        {open.map((lesson) => <li key={lesson.name}><h3>{lesson.name}</h3><p>{descriptions[lesson.name]}</p><span className="badge paid">Herkes katılabilir</span></li>)}
      </ul>
      {later.length > 0 && (
        <>
          <p className="lesson-step"><Icon name="check" size={22} /> Temel dersi alınca bunlar açılır</p>
          <ul className="lesson-grid">
            {later.map((lesson) => <li key={lesson.name}><h3>{lesson.name}</h3><p>{descriptions[lesson.name]}</p><span className="badge unrecorded">Önce {lesson.prerequisite}</span></li>)}
          </ul>
        </>
      )}
    </>
  );
}

function Schedule({ sessions }) {
  const today = studioDate();
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index))
    .map((date) => ({ date, items: sessions.filter((session) => session.date === date) }))
    .filter((day) => day.items.length > 0);
  if (days.length === 0) return <p className="landing-empty">Önümüzdeki yedi gün için ders planlanmadı. Yeni program burada yayınlanır.</p>;
  return (
    <div className="schedule-days">
      {days.map(({ date, items }) => {
        const day = new Date(`${date}T00:00:00Z`);
        return (
          <section key={date} className="schedule-day">
            <h3>{date === today ? 'Bugün' : weekday.format(day)}<span>{dayMonth.format(day)}</span></h3>
            <ul>
              {items.map((session) => (
                <li key={`${session.time}-${session.room}`}>
                  <strong className="number">{session.time}</strong>
                  <span><b>{session.lesson}</b>{session.room}</span>
                  <span className={`badge ${session.hasSpace ? 'paid' : 'unpaid'}`}>{session.hasSpace ? 'Yer var' : 'Dolu'}</span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export default function LandingPage() {
  const { user } = useAuth();
  const program = useResource(getProgram);
  const panelLink = user ? { href: '#panel', label: 'Panele dön' } : { href: '#login', label: 'Personel girişi' };
  return (
    <div className="landing">
      <header className="landing-bar">
        <a className="brand" href="#home"><span className="brand-mark"><Icon name="chat" size={25} /></span><span>Torun <span className="brand-caption inline">Akademi</span></span></a>
        <nav aria-label="Sayfa bölümleri">
          <a href="#home" onClick={(event) => scrollToId(event, 'dersler')}>Dersler</a>
          <a href="#home" onClick={(event) => scrollToId(event, 'program')}>Program</a>
        </nav>
        <div className="landing-actions"><TextSizeButton /><a className="button secondary" href={panelLink.href}>{panelLink.label}</a></div>
      </header>
      <main>
        <section className="landing-hero">
          <div>
            <h1>Telefon zor değil. Yeter ki biri sabırla göstersin.</h1>
            <p>Torun Akademi’de büyüklerimiz aramayı, mesajlaşmayı, e‑Devlet’i ve dolandırıcıdan korunmayı küçük sınıflarda, acele etmeden öğreniyor.</p>
            <div className="heading-actions">
              <a className="button primary large" href="#home" onClick={(event) => scrollToId(event, 'program')}>Bu haftanın dersleri</a>
              <a className="button plain large" href="#home" onClick={(event) => scrollToId(event, 'dersler')}>Ne öğretiyoruz?</a>
            </div>
          </div>
          <div className="phone" aria-hidden="true">
            <div className="phone-head"><span className="avatar">E</span> Ece · eğitmen</div>
            <div className="bubbles">
              <p>Kızım bu yeşil tuş ne işe yarıyor?</p>
              <p>O arama tuşu. Basın bakalım Hatice Teyze.</p>
              <p>Aa! Torunum çıktı!</p>
              <p>İşte bu kadar.</p>
            </div>
          </div>
        </section>
        <section id="dersler" tabIndex={-1} className="landing-section">
          <h2>Dersler</h2>
          <p className="lead">Herkes aynı yerden başlamaz, ama kimse telefonu açmayı bilmeden e-Devlet’e geçmez.</p>
          {/* API'ye ulaşılamazsa ziyaretçi hata yerine bilinen dersleri görür. */}
          {program.error
            ? <ul className="lesson-grid">{Object.entries(descriptions).map(([name, text]) => <li key={name}><h3>{name}</h3><p>{text}</p></li>)}</ul>
            : <Resource resource={program}>{(data) => <Lessons lessons={data.lessons} />}</Resource>}
        </section>
        <section id="program" tabIndex={-1} className="landing-section tinted">
          <h2>Önümüzdeki yedi gün</h2>
          <p className="lead">Sınıflar küçük tutulur. “Dolu” yazan derste bekleme listesi vardır.</p>
          {program.error
            ? <div className="landing-empty"><p>Program şu anda gösterilemiyor.</p><button type="button" className="button secondary" onClick={program.reload}>Tekrar dene</button></div>
            : <Resource resource={program}>{(data) => <Schedule sessions={data.sessions} />}</Resource>}
        </section>
      </main>
      <footer className="landing-footer">
        <span>Torun Akademi · Emre Kaya’nın İZTÜ Studio Management ders projesi. Kişiler ve program kurgusaldır.</span>
        <a href={panelLink.href}>{panelLink.label}</a>
      </footer>
    </div>
  );
}
