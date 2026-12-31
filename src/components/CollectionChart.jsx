// Günlük tahsilatı tek renkli sütunlarla gösterir. Değerler API'den gelir; burada toplama yapılmaz.
import { money } from '../api.js';

const dayFormat = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC' });
const weekdayFormat = new Intl.DateTimeFormat('tr-TR', { weekday: 'short', timeZone: 'UTC' });
const axisFormat = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });

// Ekseni 1, 2 veya 5'in katı olan ilk yuvarlak sayıda bitirir.
function niceMax(value) {
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 5, 10].map((step) => step * power).find((step) => step >= value);
}

export default function CollectionChart({ daily }) {
  const peak = Math.max(...daily.map((day) => day.amount));
  if (peak === 0) return <div className="feedback empty"><strong>Bu aralıkta tahsilat yok</strong><p>Bir aidat “ödendi” yapıldığında bugünün sütununda görünür.</p></div>;
  const max = niceMax(peak);
  const isWeek = daily.length === 7;
  return (
    <div className="chart" role="group" aria-label="Günlere göre tahsilat grafiği">
      <div className="chart-axis" aria-hidden="true">
        {[max, max / 2, 0].map((tick) => <span key={tick}>{axisFormat.format(tick)} ₺</span>)}
      </div>
      <div className="chart-plot">
        {daily.map((day, index) => {
          const date = new Date(`${day.date}T00:00:00Z`);
          const number = date.getUTCDate();
          const label = `${dayFormat.format(date)}: ${money(day.amount)}`;
          return (
            <div key={day.date} className="chart-column" tabIndex={day.amount ? 0 : -1} role="img" aria-label={label}>
              <div className="chart-track"><div className="chart-bar" style={{ height: `${(day.amount / max) * 100}%` }} /></div>
              <span className="chart-label" aria-hidden="true">{isWeek ? `${weekdayFormat.format(date)} ${number}` : number === 1 || number % 5 === 0 ? number : ''}</span>
              <span className={`chart-tip ${index > daily.length / 2 ? 'left' : ''}`} aria-hidden="true">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
