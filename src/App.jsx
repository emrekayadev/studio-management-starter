// Adresin # işaretinden sonraki kısmına göre görüntülenecek sayfayı seçer.
// Biçim: #sayfa/parametre. Örneğin #dues/5 → Aidatlar sayfası, 5 numaralı üye.
import { useEffect, useState } from 'react';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import { navigation } from './components/Sidebar.jsx';
import { useAuth } from './auth.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import StaffPage from './pages/StaffPage.jsx';
import AccountPage from './pages/AccountPage.jsx';
import HomePage from './pages/HomePage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import SessionsPage from './pages/SessionsPage.jsx';
import SessionDetailPage from './pages/SessionDetailPage.jsx';
import MembersPage from './pages/MembersPage.jsx';
import RegistrationsPage from './pages/RegistrationsPage.jsx';
import DuesPage from './pages/DuesPage.jsx';
import MemberDuesPage from './pages/MemberDuesPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';

const readRoute = () => window.location.hash.slice(1) || 'home';
// Bu sayfaların API uçları da yalnızca yöneticiye açıktır; burada boş yere 403 gösterilmez.
const managerPages = ['staff', 'reports', 'rooms', 'trainers', 'lessons'];
const titles = { home: 'Ana sayfa', login: 'Personel girişi' };

function renderPage(page, parameter) {
  switch (page) {
    case 'panel': return <HomePage />;
    case 'rooms':
    case 'trainers':
    case 'lessons': return <CatalogPage key={page} kind={page} />;
    // #sessions → program, #sessions/new → boş form, #sessions/7 → 7 numaralı oturumun katılımcıları
    case 'sessions': return parameter && parameter !== 'new'
      ? <SessionDetailPage key={parameter} sessionId={parameter} />
      : <SessionsPage key={parameter} startCreating={parameter === 'new'} />;
    case 'members': return <MembersPage key={parameter} startCreating={parameter === 'new'} />;
    case 'registrations': return <RegistrationsPage memberId={parameter} />;
    case 'dues': return parameter ? <MemberDuesPage key={parameter} memberId={parameter} /> : <DuesPage />;
    case 'reports': return <ReportsPage />;
    case 'staff': return <StaffPage />;
    case 'account': return <AccountPage />;
    default: return <section className="panel form-panel"><h1>Sayfa bulunamadı</h1><a href="#panel" className="button primary">Genel Bakış’a dön</a></section>;
  }
}

export default function App() {
  const { user, isManager } = useAuth();
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const navigate = () => { setRoute(readRoute()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  const [page, parameter] = route.split('/');
  useEffect(() => {
    document.title = `${titles[page] || navigation.find(([id]) => id === page)?.[1] || 'Sayfa bulunamadı'} · Torun Akademi`;
  }, [page]);
  if (page === 'home') return <LandingPage />;
  // Panel adresleri giriş ister; giriş yapılınca aynı adres açılır.
  if (!user) return <LoginPage />;
  return (
    <DashboardLayout page={page === 'login' ? 'panel' : page}>
      {managerPages.includes(page) && !isManager
        ? <section className="panel form-panel"><h1>Bu sayfa yöneticiye özel</h1><p className="muted">Erişim gerekiyorsa yöneticinize başvurun.</p></section>
        : renderPage(page === 'login' ? 'panel' : page, parameter)}
    </DashboardLayout>
  );
}
