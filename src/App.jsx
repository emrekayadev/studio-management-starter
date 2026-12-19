// Adresin # işaretinden sonraki kısmına göre görüntülenecek sayfayı seçer.
// Biçim: #sayfa/parametre. Örneğin #dues/5 → Aidatlar sayfası, 5 numaralı üye.
import { useEffect, useState } from 'react';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import { navigation } from './components/Sidebar.jsx';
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

function renderPage(page, parameter) {
  switch (page) {
    case 'home': return <HomePage />;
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
    default: return <section className="panel form-panel"><h1>Sayfa bulunamadı</h1><a href="#home" className="button primary">Genel Bakış’a dön</a></section>;
  }
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const navigate = () => { setRoute(readRoute()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  const [page, parameter] = route.split('/');
  useEffect(() => {
    document.title = `${navigation.find(([id]) => id === page)?.[1] || 'Sayfa bulunamadı'} · Şampiyon Boks Salonu`;
  }, [page]);
  return <DashboardLayout page={page}>{renderPage(page, parameter)}</DashboardLayout>;
}
