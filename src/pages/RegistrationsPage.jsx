// Seçilen üyenin ders türü seçimlerini ve oturum kayıtlarını gösterir.
// memberId adresten gelir (#registrations/5); yoksa listedeki ilk üye seçilir.
import { useCallback, useState } from 'react';
import { dateLabel } from '../api.js';
import { getLessonTypes } from '../services/catalog.service.js';
import { getMemberLessons, getMembers, getMemberSessions, updateMemberLessons } from '../services/member.service.js';
import { removeSessionMember } from '../services/session.service.js';
import useResource from '../hooks/useResource.js';
import { Notice, PageHeading, Resource } from '../components/Feedback.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EditForm from '../components/EditForm.jsx';
import MemberPicker from '../components/MemberPicker.jsx';

function LessonTypes({ memberId }) {
  const loadLessons = useCallback((options) => getMemberLessons(memberId, options), [memberId]);
  const options = useResource(getLessonTypes);
  const lessons = useResource(loadLessons);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel form-panel">
      <h2>Ders türü seçimleri</h2>
      <p className="muted">Üyenin ilgilendiği dersler. Belirli bir oturuma katılım değildir.</p>
      <Notice>{notice}</Notice>
      <Resource resource={options} empty="Önce Ders Türleri ekranından ders ekleyin.">
        {(items) => (
          <Resource resource={lessons}>
            {(data) => (
              <EditForm
                initial={{ lessonTypeIds: data.lessons.map((lesson) => lesson.id) }}
                fields={[{ name: 'lessonTypeIds', label: 'Dersler', type: 'checks', options: items }]}
                label="Seçimleri kaydet"
                onSave={async (values) => {
                  await updateMemberLessons(memberId, values.lessonTypeIds);
                  setNotice('Ders türü seçimleri güncellendi.');
                  lessons.reload();
                }}
              />
            )}
          </Resource>
        )}
      </Resource>
    </section>
  );
}

function Sessions({ member }) {
  const loadSessions = useCallback((options) => getMemberSessions(member.id, options), [member.id]);
  const sessions = useResource(loadSessions);
  const [removing, setRemoving] = useState(null);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>Oturum kayıtları</h2>
        <a className="button secondary" href="#sessions">Oturum seç</a>
      </div>
      <Notice>{notice}</Notice>
      <Resource resource={sessions} empty="Bu üye henüz bir oturuma kayıtlı değil. Ders Programı’nda bir oturumun Katılımcılar ekranından ekleyebilirsiniz.">
        {(data) => (
          <ul className="person-list">
            {data.map(({ session, isWaiting }) => (
              <li key={session.id}>
                <span className="time-pill">{session.time}</span>
                <strong>{session.lesson}<small>{dateLabel(session.date)} · {session.room}</small></strong>
                <span className={`badge ${isWaiting ? 'unpaid' : 'paid'}`}>{isWaiting ? 'Beklemede' : 'Kesin kayıt'}</span>
                <button className="text-button danger-text" aria-label={`${session.lesson} oturumu kaydını kaldır`} onClick={() => { setRemoving(session); setNotice(''); }}>Kaldır</button>
              </li>
            ))}
          </ul>
        )}
      </Resource>
      {removing && (
        <ConfirmDialog
          title="Oturum kaydı kaldırılsın mı?"
          confirmLabel="Kaydı kaldır"
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await removeSessionMember(removing.id, member.id);
            setNotice('Oturum kaydı kaldırıldı.');
            sessions.reload();
          }}
        >
          <p>{member.name}, {dateLabel(removing.date)} {removing.time} {removing.lesson} oturumundan çıkarılır. Üye ve oturum silinmez.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}

export default function RegistrationsPage({ memberId }) {
  const members = useResource(getMembers);
  return (
    <>
      <PageHeading title="Ders Kayıtları" description="Üyenin ders türlerini ve katıldığı oturumları yönetin." />
      <Resource resource={members} empty="İşlem yapmak için önce Üyeler ekranından üye ekleyin.">
        {(items) => {
          const selected = memberId ? items.find((member) => member.id === Number(memberId)) : items[0];
          return (
            <>
              <MemberPicker members={items} selected={selected} page="registrations" />
              {selected ? (
                <div className="two-columns" key={selected.id}>
                  <Sessions member={selected} />
                  <LessonTypes memberId={selected.id} />
                </div>
              ) : <div className="feedback empty">İstenen üye bulunamadı. Listeden bir üye seçin.</div>}
            </>
          );
        }}
      </Resource>
    </>
  );
}
