// Sol menü bağlantılarını gruplar ve açık sayfayı işaretler.
import { useAuth } from '../auth.jsx';
import Icon from './Icon.jsx';

const groups = [
  { label: 'Günlük işler', links: [
    ['panel', 'Genel Bakış', 'home'], ['sessions', 'Ders Programı', 'calendar'],
    ['members', 'Üyeler', 'members'], ['registrations', 'Ders Kayıtları', 'check'], ['dues', 'Aidatlar', 'dues'],
  ] },
  { label: 'Yönetim', managerOnly: true, links: [
    ['reports', 'Raporlar', 'report'], ['staff', 'Personel', 'member-add'],
    ['rooms', 'Sınıflar', 'rooms'], ['trainers', 'Eğitmenler', 'trainers'], ['lessons', 'Ders Türleri', 'lessons'],
  ] },
];

export const navigation = [...groups.flatMap((group) => group.links), ['account', 'Hesabım', 'trainers']];

export default function Sidebar({ page, onNavigate, open }) {
  const { user, isManager, signOut } = useAuth();
  return <aside id="main-navigation" className={`sidebar ${open ? 'is-open' : ''}`}>
    <a className="brand" href="#panel" onClick={onNavigate}>
      <span className="brand-mark"><Icon name="chat" size={25} /></span>
      <span>Torun<span className="brand-caption">Akademi</span></span>
    </a>
    <nav aria-label="Ana menü">
      {groups.filter((group) => !group.managerOnly || isManager).map(({ label, links }) => <div className="nav-group" key={label}>
        <p className="nav-label">{label}</p>
        {links.map(([id, linkLabel, icon]) => <a key={id} href={`#${id}`} onClick={onNavigate} aria-current={page === id ? 'page' : undefined} className={page === id ? 'active' : ''}>
          <Icon name={icon} />{linkLabel}
        </a>)}
      </div>)}
    </nav>
    <div className="sidebar-bottom">
      <a href="#account" onClick={onNavigate} aria-current={page === 'account' ? 'page' : undefined} className="user-chip">
        <span className="avatar" aria-hidden="true">{user.name[0]}</span>
        <span><strong>{user.name}</strong>{isManager ? 'Yönetici' : 'Personel'} · Hesabım</span>
      </a>
      <button type="button" className="button secondary" onClick={signOut}>Çıkış yap</button>
    </div>
  </aside>;
}
