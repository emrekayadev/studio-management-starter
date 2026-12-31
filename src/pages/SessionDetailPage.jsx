// Tek oturumun katılımcılarını yönetir. sessionId adresten gelir: #sessions/7 → App.jsx → bu sayfa.
import { useCallback, useState } from 'react';
import { dateLabel } from '../api.js';
import { getLessonTypes } from '../services/catalog.service.js';
import { getMembers } from '../services/member.service.js';
import { addSessionMember, getSessionById, getSessionMembers, removeSessionMember } from '../services/session.service.js';
import useResource from '../hooks/useResource.js';
import { Notice, PageHeading, Resource } from '../components/Feedback.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EditForm from '../components/EditForm.jsx';

export default function SessionDetailPage({ sessionId }) {
  const loadSession = useCallback((options) => getSessionById(sessionId, options), [sessionId]);
  const loadList = useCallback((options) => getSessionMembers(sessionId, options), [sessionId]);
  const session = useResource(loadSession);
  const list = useResource(loadList);
  const members = useResource(getMembers);
  const lessons = useResource(getLessonTypes);
  const prerequisite = lessons.data?.find((lesson) => lesson.id === session.data?.lessonTypeId)?.prerequisite;
  const [removing, setRemoving] = useState(null);
  const [notice, setNotice] = useState('');

  return (
    <>
      <PageHeading title="Oturum katılımcıları" description="Üyeyi oturuma kaydedin veya yanlış kaydı kaldırın.">
        <a className="button secondary" href="#sessions">Programa dön</a>
      </PageHeading>
      <Resource resource={session}>
        {(data) => (
          <section className="panel session-summary">
            <div><span>Ders</span><strong>{data.lesson}</strong></div>
            <div><span>Zaman</span><strong>{dateLabel(data.date)} · {data.time}</strong></div>
            <div><span>Sınıf</span><strong>{data.room}</strong></div>
            <div><span>Eğitmen</span><strong>{data.trainer}</strong></div>
          </section>
        )}
      </Resource>
      <Notice>{notice}</Notice>
      <Resource resource={list}>
        {(data) => {
          const registered = data.members.filter((member) => !member.isWaiting).length;
          const waiting = data.members.length - registered;
          const isFull = registered >= data.capacity;
          return (
            <>
              <section className="panel form-panel">
                <h2>Üye ekle</h2>
                <p className="muted">{isFull ? 'Kontenjan dolu. Yeni üye bekleme listesine eklenir; yer açılınca sırayla kesin kayda geçer.' : `${data.capacity - registered} boş yer var.`}</p>
                {prerequisite && <p className="rule-note"><strong>Önce {prerequisite}.</strong> Bu derse, {prerequisite} dersini daha önce almış üyeler katılabilir.</p>}
                <Resource resource={members} empty="Önce Üyeler ekranından üye ekleyin.">
                  {(all) => {
                    const available = all.filter((member) => !data.members.some((x) => x.memberId === member.id));
                    return available.length === 0 ? <p>Bütün üyeler bu oturuma kayıtlı.</p> : (
                      <EditForm
                        initial={{ memberId: '' }}
                        fields={[{ name: 'memberId', label: 'Üye', type: 'select', required: true, options: available.map((x) => ({ id: x.id, name: `${x.name} · #${x.id}` })) }]}
                        label={isFull ? 'Bekleme listesine ekle' : 'Oturuma kaydet'}
                        onSave={async ({ memberId }) => {
                          await addSessionMember(sessionId, memberId);
                          setNotice('Üye oturuma eklendi.');
                          list.reload();
                        }}
                      />
                    );
                  }}
                </Resource>
              </section>
              <section className="panel">
                <div className="panel-heading">
                  <h2>Kayıtlı üyeler</h2>
                  <p className="muted">{registered}/{data.capacity} kayıtlı{waiting > 0 && ` · ${waiting} beklemede`}</p>
                </div>
                {data.members.length === 0 ? <div className="feedback empty"><strong>Henüz katılımcı yok</strong><p>Yukarıdaki formdan ilk üyeyi ekleyin.</p></div> : (
                  <ul className="person-list">
                    {data.members.map((member, index) => (
                      <li key={member.memberId}>
                        <span className="order">{index + 1}</span>
                        <strong>{member.name}<small>#{member.memberId}</small></strong>
                        <span className={`badge ${member.isWaiting ? 'unpaid' : 'paid'}`}>{member.isWaiting ? 'Beklemede' : 'Kesin kayıt'}</span>
                        <button className="text-button danger-text" aria-label={`${member.name} kaydını kaldır`} onClick={() => { setRemoving(member); setNotice(''); }}>Kaldır</button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          );
        }}
      </Resource>
      {removing && (
        <ConfirmDialog
          title={`${removing.name} bu oturumdan çıkarılsın mı?`}
          confirmLabel="Kaydı kaldır"
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await removeSessionMember(sessionId, removing.memberId);
            setNotice(`${removing.name} oturumdan çıkarıldı.`);
            list.reload();
          }}
        >
          <p>Yalnızca bu oturumdaki kaydı kalkar. Üye, oturum ve üyenin diğer kayıtları değişmez.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
