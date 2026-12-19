// Bir haftanın oturumlarını yedi güne dağıtır; veriyi sayfadan hazır alır.
import { addDays, studioDate } from '../api.js';
import { Occupancy } from './ScheduleTable.jsx';

const dayName = new Intl.DateTimeFormat('tr-TR', { weekday: 'long', timeZone: 'UTC' });
const dayNumber = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export default function WeekCalendar({ start, sessions }) {
  const today = studioDate();
  return (
    <ol className="week">
      {Array.from({ length: 7 }, (_, index) => addDays(start, index)).map((date) => {
        const day = new Date(`${date}T00:00:00Z`);
        const items = sessions.filter((session) => session.date === date);
        return (
          <li key={date} className={date === today ? 'week-day today' : 'week-day'}>
            <h3>{dayName.format(day)}<span>{dayNumber.format(day)}{date === today && ' · Bugün'}</span></h3>
            {items.length === 0 && <p className="week-empty">Ders yok</p>}
            {items.map((session) => (
              <a key={session.id} href={`#sessions/${session.id}`} className="week-session">
                <span className="time-pill">{session.time}</span>
                <strong>{session.lesson}</strong>
                <span>{session.room} · {session.trainer}</span>
                <Occupancy session={session} />
              </a>
            ))}
          </li>
        );
      })}
    </ol>
  );
}
