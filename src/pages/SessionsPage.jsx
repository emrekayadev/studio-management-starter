// Ders programını filtreler ve yeni veya mevcut oturumun formunu açar.
import { useCallback, useState } from 'react';
import { addDays, dateLabel, studioDate, weekStart } from '../api.js';
import { getLessonTypes, getRooms } from '../services/catalog.service.js';
import {
  createSession,
  deleteSession,
  getSessionById,
  getSessions,
  updateSession,
} from '../services/session.service.js';
import { getTrainers } from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { Notice, PageHeading, Resource } from '../components/Feedback.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EditForm from '../components/EditForm.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import WeekCalendar from '../components/WeekCalendar.jsx';
import Icon from '../components/Icon.jsx';

function SessionForm({ session, rooms, onSaved, onCancel }) {
  const lessons = useResource(getLessonTypes);
  const trainers = useResource(getTrainers);
  const initial = {
    date: session.date || studioDate(),
    time: session.time?.replace('.', ':') || '19:00',
    lessonTypeId: session.lessonTypeId || '',
    roomId: session.roomId || '',
    trainerId: session.trainerId || '',
    capacity: session.capacity || 10,
  };
  return (
    <section className="panel form-panel">
      <h2>{session.id ? 'Oturumu düzenle' : 'Yeni oturum'}</h2>
      <Resource resource={lessons} empty="Oturum eklemek için kayıtlı bir ders türü gerekiyor.">
        {(lessonOptions) => (
          <Resource resource={trainers} empty="Oturum eklemek için kayıtlı bir eğitmen gerekiyor.">
            {(trainerOptions) => (
              <EditForm
                initial={initial}
                fields={[
                  {
                    name: 'date',
                    label: 'Tarih',
                    type: 'date',
                    required: true,
                    min: '2000-01-01',
                    max: '2100-12-31',
                  },
                  { name: 'time', label: 'Saat', type: 'time', required: true, step: 60 },
                  {
                    name: 'lessonTypeId',
                    label: 'Ders türü',
                    type: 'select',
                    required: true,
                    options: lessonOptions,
                  },
                  {
                    name: 'roomId',
                    label: 'Salon',
                    type: 'select',
                    required: true,
                    options: rooms,
                  },
                  {
                    name: 'trainerId',
                    label: 'Eğitmen',
                    type: 'select',
                    required: true,
                    options: trainerOptions,
                  },
                  { name: 'capacity', label: 'Kontenjan', type: 'number', required: true, min: 1, max: 200, step: 1, help: 'Aşan kayıtlar bekleme listesine girer' },
                ]}
                label={session.id ? 'Oturumu güncelle' : 'Oturumu ekle'}
                onCancel={onCancel}
                onSave={async (values) => {
                  const saved = await (session.id
                    ? updateSession(session.id, values)
                    : createSession(values));
                  onSaved(saved);
                }}
              />
            )}
          </Resource>
        )}
      </Resource>
    </section>
  );
}
// Düzenlemeden önce seçilen oturumun ayrıntıları alınır.
function ExistingSession({ id, ...props }) {
  const loadSession = useCallback((options) => getSessionById(id, options), [id]);
  const detail = useResource(loadSession);
  return (
    <Resource resource={detail}>{(data) => <SessionForm session={data} {...props} />}</Resource>
  );
}
export default function SessionsPage({ startCreating = false }) {
  const [view, setView] = useState('week');
  const [date, setDate] = useState(studioDate());
  const [roomId, setRoomId] = useState('');
  const [editing, setEditing] = useState(startCreating ? {} : null);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState('');
  const rooms = useResource(getRooms);
  const start = weekStart(date || studioDate());
  // Takvim yalnızca görünen haftayı ister; bütün program indirilmez.
  const loadSessions = useCallback(
    (options) => getSessions(view === 'week' ? { startDate: start, endDate: addDays(start, 6), roomId } : { date, roomId }, options),
    [view, start, date, roomId],
  );
  const sessions = useResource(loadSessions);

  function openForm(session) {
    setEditing(session);
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function onSaved(saved) {
    setDate(saved.date);
    setRoomId('');
    setEditing(null);
    setNotice('Oturum kaydedildi.');
    sessions.reload();
  }
  return (
    <>
      <PageHeading title="Ders Programı" description="Oturumları haftalık takvimde veya listede yönetin.">
        <button className="button primary" onClick={() => openForm({})}><Icon name="plus" size={18} />Yeni oturum</button>
      </PageHeading>
      <Notice>{notice}</Notice>
      <Resource resource={rooms} empty="Oturum oluşturmak için önce Salonlar ekranından salon ekleyin.">
        {(roomOptions) => (
          <>
            {editing && (editing.id
              ? <ExistingSession key={editing.id} id={editing.id} rooms={roomOptions} onSaved={onSaved} onCancel={() => setEditing(null)} />
              : <SessionForm key="new" session={{ date }} rooms={roomOptions} onSaved={onSaved} onCancel={() => setEditing(null)} />)}
            <section className="panel filter-panel">
              <div className="segmented" role="group" aria-label="Görünüm">
                {[['week', 'Takvim'], ['list', 'Liste']].map(([value, label]) => (
                  <button key={value} aria-pressed={view === value} onClick={() => setView(value)}>{label}</button>
                ))}
              </div>
              {view === 'week' ? (
                <div className="stepper">
                  <button className="icon-button" aria-label="Önceki hafta" onClick={() => setDate(addDays(start, -7))}><Icon name="left" /></button>
                  <strong aria-live="polite">{dateLabel(start)} haftası</strong>
                  <button className="icon-button" aria-label="Sonraki hafta" onClick={() => setDate(addDays(start, 7))}><Icon name="right" /></button>
                </div>
              ) : (
                <label className="field">
                  <span>Tarih</span>
                  <input type="date" value={date} min="2000-01-01" max="2100-12-31" onChange={(event) => setDate(event.target.value)} />
                </label>
              )}
              <label className="field">
                <span>Salon</span>
                <select value={roomId} onChange={(event) => setRoomId(event.target.value)}>
                  <option value="">Tüm salonlar</option>
                  {roomOptions.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}
                </select>
              </label>
              {view === 'week'
                ? <button className="button secondary" onClick={() => setDate(studioDate())}>Bu hafta</button>
                : <button className="button secondary" onClick={() => setDate('')}>Tüm tarihler</button>}
            </section>
          </>
        )}
      </Resource>
      {view === 'week' ? (
        // Boş hafta da takvim olarak görünür; yalnızca yükleme ve hata durumu Resource'a bırakılır.
        <Resource resource={{ ...sessions, data: sessions.data && { items: sessions.data } }}>
          {({ items }) => <WeekCalendar start={start} sessions={items} />}
        </Resource>
      ) : (
        <section className="panel">
          <Resource resource={sessions} empty="Seçilen filtrelere uygun ders yok. Başka bir tarih seçebilir veya tüm tarihleri açabilirsiniz.">
            {(data) => (
              <ScheduleTable sessions={data} showDate renderActions={(session) => (
                <>
                  <a className="text-button" href={`#sessions/${session.id}`}>Katılımcılar</a>
                  <button className="text-button" aria-label={`${session.lesson}, ${session.time} oturumunu düzenle`} onClick={() => openForm(session)}>Düzenle</button>
                  <button className="text-button danger-text" aria-label={`${session.lesson}, ${session.time} oturumunu sil`} onClick={() => { setDeleting(session); setNotice(''); }}>Sil</button>
                </>
              )} />
            )}
          </Resource>
        </section>
      )}
      {deleting && (
        <ConfirmDialog
          title="Oturum silinsin mi?"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await deleteSession(deleting.id);
            if (editing?.id === deleting.id) setEditing(null);
            setNotice('Oturum silindi.');
            sessions.reload();
          }}
        >
          <p>{dateLabel(deleting.date)} {deleting.time} · {deleting.lesson}. {deleting.registered + deleting.waiting > 0 && `${deleting.registered + deleting.waiting} üyenin bu oturumdaki kaydı da kalkar; üyeler silinmez.`}</p>
        </ConfirmDialog>
      )}
    </>
  );
}
