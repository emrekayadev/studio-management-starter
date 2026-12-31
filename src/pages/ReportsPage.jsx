// Haftalık veya aylık raporu gösterir. Toplamlar API'den gelir; bu sayfa yalnızca sunar ve dışa aktarır.
import { useCallback, useState } from 'react';
import { addDays, dateLabel, money, periodLabel, studioDate, weekStart } from '../api.js';
import { getRevenueReport } from '../services/report.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import CollectionChart from '../components/CollectionChart.jsx';
import StatCard from '../components/StatCard.jsx';
import Icon from '../components/Icon.jsx';

// Excel'in Türkçe sürümü sütunları ; ile ayırır. Baştaki BOM Türkçe karakterleri korur.
function downloadCsv(report) {
  const number = (value) => String(value).replace('.', ',');
  // =, +, -, @ ile başlayan ad Excel'de formül gibi çalışmasın diye başına ' konur.
  const text = (value) => `"${(/^[=+\-@]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;
  const rows = [
    ['Başlangıç', report.startDate], ['Bitiş', report.endDate],
    ['Tahsilat (TL)', number(report.collected)], ['Bekleyen (TL)', number(report.pending)],
    ['Tahmini eğitmen ücreti (TL)', number(report.trainerCost)], [],
    ['Gün', 'Tahsilat (TL)'], ...report.daily.map((day) => [day.date, number(day.amount)]), [],
    ['Eğitmen', 'Oturum', 'Saatlik ücret (TL)', 'Toplam (TL)'],
    ...report.trainers.map((x) => [text(x.name), x.sessions, number(x.hourlyFee), number(x.total)]),
  ];
  const url = URL.createObjectURL(new Blob([`\uFEFF${rows.map((row) => row.join(';')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `rapor-${report.startDate}-${report.endDate}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function moveDate(range, date, direction) {
  if (range === 'week') return addDays(date, 7 * direction);
  const first = `${date.slice(0, 7)}-01`;
  return direction < 0 ? `${addDays(first, -1).slice(0, 7)}-01` : `${addDays(first, 31).slice(0, 7)}-01`;
}

export default function ReportsPage() {
  const [range, setRange] = useState('month');
  const [date, setDate] = useState(studioDate());
  const loadReport = useCallback((options) => getRevenueReport({ range, date }, options), [range, date]);
  const report = useResource(loadReport);
  const start = weekStart(date);
  const title = range === 'week' ? `${dateLabel(start)} – ${dateLabel(addDays(start, 6))}` : periodLabel(date.slice(0, 7));

  return (
    <>
      <PageHeading title="Raporlar" description="Tahsil edilen ve bekleyen tutarlar ayrı gösterilir.">
        <button className="button secondary" disabled={!report.data} onClick={() => downloadCsv(report.data)}><Icon name="download" size={17} />Excel (CSV)</button>
        <button className="button secondary" disabled={!report.data} onClick={() => window.print()}><Icon name="print" size={17} />PDF / Yazdır</button>
      </PageHeading>
      <section className="panel report-bar">
        <div className="segmented" role="group" aria-label="Rapor aralığı">
          {[['week', 'Haftalık'], ['month', 'Aylık']].map(([value, label]) => (
            <button key={value} aria-pressed={range === value} onClick={() => setRange(value)}>{label}</button>
          ))}
        </div>
        <div className="stepper">
          <button className="icon-button" aria-label="Önceki dönem" onClick={() => setDate(moveDate(range, date, -1))}><Icon name="left" /></button>
          <strong aria-live="polite">{title}</strong>
          <button className="icon-button" aria-label="Sonraki dönem" onClick={() => setDate(moveDate(range, date, 1))}><Icon name="right" /></button>
        </div>
        <button className="button secondary" onClick={() => setDate(studioDate())}>Bugün</button>
      </section>
      <Resource resource={report}>
        {(data) => (
          <>
            <div className="stats-grid">
              <StatCard label="Tahsilat" value={money(data.collected)} caption={`${data.collectedCount} ödenmiş aidat`} tone="positive" />
              <StatCard label="Bekleyen" value={money(data.pending)} caption={`${data.pendingCount} aidat · ${periodLabel(data.endDate.slice(0, 7))} sonuna kadar`} tone="attention" />
              <StatCard label="Tahmini eğitmen ücreti" value={money(data.trainerCost)} caption="Programdaki oturum × saatlik ücret" />
            </div>
            <section className="panel">
              <div className="panel-heading"><h2>Günlere göre tahsilat</h2></div>
              <CollectionChart daily={data.daily} />
            </section>
            <section className="panel">
              <div className="panel-heading"><h2>Eğitmen ücretleri</h2></div>
              {data.trainers.length === 0 ? <div className="feedback empty">Kayıtlı eğitmen yok.</div> : (
                <div className="table-scroll" role="region" aria-label="Eğitmen ücretleri" tabIndex="0">
                  <table className="stack-table">
                    <thead><tr><th>Eğitmen</th><th>Oturum</th><th>Saatlik ücret</th><th>Toplam</th></tr></thead>
                    <tbody>{data.trainers.map((trainer) => (
                      <tr key={trainer.trainerId}>
                        <td data-label="Eğitmen" className="strong">{trainer.name}</td>
                        <td data-label="Oturum" className="number">{trainer.sessions}</td>
                        <td data-label="Saatlik ücret" className="number">{money(trainer.hourlyFee)}</td>
                        <td data-label="Toplam" className="number">{money(trainer.total)}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </Resource>
    </>
  );
}
