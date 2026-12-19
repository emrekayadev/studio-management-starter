// Oturum listesini tablonun satırlarına dönüştürür; kendi başına API isteği göndermez.
import { dateLabel } from '../api.js';

export default function ScheduleTable({ sessions, showDate = false, renderActions }) {
  return (
    <div className="table-scroll" role="region" aria-label="Ders programı tablosu" tabIndex="0">
      <table className="stack-table">
        <thead>
          <tr>
            {showDate && <th>Tarih</th>}
            <th>Saat</th><th>Ders</th><th>Salon</th><th>Eğitmen</th>
            {sessions[0]?.capacity && <th>Doluluk</th>}
            {renderActions && <th><span className="sr-only">İşlemler</span></th>}
          </tr>
        </thead>
        <tbody>
          {sessions.map((session) => (
            <tr key={session.id}>
              {showDate && <td data-label="Tarih">{dateLabel(session.date)}</td>}
              <td data-label="Saat"><span className="time-pill">{session.time}</span></td>
              <td data-label="Ders" className="strong">{session.lesson}</td>
              <td data-label="Salon">{session.room}</td>
              <td data-label="Eğitmen">{session.trainer}</td>
              {session.capacity && <td data-label="Doluluk"><Occupancy session={session} /></td>}
              {renderActions && <td className="actions-cell"><div className="row-actions">{renderActions(session)}</div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Occupancy({ session }) {
  const full = session.registered >= session.capacity;
  return (
    <span className="occupancy">
      {session.registered}/{session.capacity}
      {full && <span className="badge unpaid">{session.waiting ? `Dolu · ${session.waiting} beklemede` : 'Dolu'}</span>}
    </span>
  );
}
