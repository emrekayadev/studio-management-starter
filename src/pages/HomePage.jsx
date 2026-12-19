// Genel bakış sayılarını, bugünkü programı ve bu ayın tahsilatını ayrı servislerden alır.
import { useCallback } from 'react';
import { useAuth } from '../auth.jsx';
import useResource from '../hooks/useResource.js';
import { dateLabel, money, studioDate } from '../api.js';
import { getDashboardSummary } from '../services/dashboard.service.js';
import { getRevenueReport } from '../services/report.service.js';
import { getSessions } from '../services/session.service.js';
import { Resource } from '../components/Feedback.jsx';
import StatCard from '../components/StatCard.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import Icon from '../components/Icon.jsx';

export default function HomePage() {
  const { user, isManager } = useAuth();
  const today = studioDate();
  const loadToday = useCallback((options) => getSessions({ date: today }, options), [today]);
  const loadReport = useCallback((options) => getRevenueReport({ range: 'month', date: today }, options), [today]);
  const summary = useResource(getDashboardSummary);
  const sessions = useResource(loadToday);
  const report = useResource(isManager ? loadReport : null); // gelir bilgisini yalnızca yönetici görür

  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <div>
        <p className="eyebrow">{dateLabel(today)}</p>
        <h1 id="home-title">Merhaba, {user.name.split(' ')[0]}</h1>
        <p>Bugünün dersleri, üyeler ve aidatlar tek ekranda.</p>
        <div className="heading-actions">
          <a className="button primary" href="#sessions/new"><Icon name="plus" size={18} />Yeni oturum</a>
          <a className="button secondary" href="#members/new"><Icon name="member-add" size={18} />Yeni üye</a>
        </div>
        </div>
        <div className="bubbles" aria-hidden="true">
          <p>Yavrum, görüntülü nasıl arıyordum?</p>
          <p>Kamera resmine bas nine.</p>
          <p>Aa, seni gördüm!</p>
        </div>
      </section>
      <Resource resource={summary}>
        {(data) => (
          <div className="stats-grid">
            <StatCard label="Sınıf" value={data.rooms} icon="rooms" href={isManager ? '#rooms' : undefined} />
            <StatCard label="Üye" value={data.members} icon="members" href="#members" />
            <StatCard label="Eğitmen" value={data.trainers} icon="trainers" href={isManager ? '#trainers' : undefined} />
          </div>
        )}
      </Resource>
      <section className="panel">
        <div className="panel-heading">
          <h2>Bugünkü oturumlar</h2>
          <a className="button secondary" href="#sessions">Tüm program <Icon name="arrow" size={16} /></a>
        </div>
        <Resource resource={sessions} empty="Bugün için planlanmış ders yok. Yeni oturum ekleyebilir veya tüm programı açabilirsiniz.">
          {(data) => <ScheduleTable sessions={data} renderActions={(session) => <a className="text-button" href={`#sessions/${session.id}`}>Katılımcılar</a>} />}
        </Resource>
      </section>
      {isManager && (
      <section className="panel">
        <div className="panel-heading">
          <h2>Bu ayın aidatları</h2>
          <a className="button secondary" href="#reports">Raporu aç <Icon name="arrow" size={16} /></a>
        </div>
        <Resource resource={report}>
          {(data) => (
            <dl className="money-row">
              <div><dt>Tahsilat</dt><dd>{money(data.collected)}</dd></div>
              <div><dt>Bekleyen</dt><dd>{money(data.pending)}</dd></div>
            </dl>
          )}
        </Resource>
      </section>
      )}
    </>
  );
}
