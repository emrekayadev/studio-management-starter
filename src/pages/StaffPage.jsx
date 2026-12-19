// Yöneticinin çalışan hesaplarını eklediği, düzenlediği, şifresini yenilediği ve sildiği sayfa.
import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { createStaff, deleteStaff, getStaff, resetStaffPassword, updateStaff } from '../services/staff.service.js';
import useResource from '../hooks/useResource.js';
import { Notice, PageHeading, Resource } from '../components/Feedback.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EditForm, { nameField, passwordField, usernameField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';

export const roleNames = { yonetici: 'Yönetici', personel: 'Personel' };
const roleField = {
  name: 'role', label: 'Yetki', type: 'select', required: true,
  options: Object.entries(roleNames).map(([id, name]) => ({ id, name })),
  help: 'Personel üyeleri, programı ve aidatları yönetir. Raporları, ücretleri ve çalışanları yalnızca yönetici görür.',
};

export default function StaffPage() {
  const { user } = useAuth();
  const staff = useResource(getStaff);
  const [form, setForm] = useState(null); // { mode: 'create' | 'edit' | 'password', person }
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState('');

  function open(mode, person) {
    setForm({ mode, person });
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function done(message) {
    setForm(null);
    setNotice(message);
    staff.reload();
  }

  return (
    <>
      <PageHeading title="Personel" description="Panele kimlerin girebileceğini ve ne yapabileceğini belirleyin.">
        <button className="button primary" onClick={() => open('create')}><Icon name="member-add" size={18} />Yeni çalışan</button>
      </PageHeading>
      <Notice>{notice}</Notice>
      {form && (
        <section className="panel form-panel">
          <h2>{{ create: 'Yeni çalışan', edit: `${form.person?.name} hesabını düzenle`, password: `${form.person?.name} için yeni şifre` }[form.mode]}</h2>
          {form.mode === 'create' && (
            <EditForm
              key="create"
              initial={{ name: '', username: '', role: 'personel', password: '' }}
              fields={[nameField('Ad soyad'), usernameField, roleField, passwordField('password', 'Geçici şifre', 'new-password')]}
              label="Çalışanı ekle"
              onCancel={() => setForm(null)}
              onSave={async (values) => {
                const saved = await createStaff(values);
                done(`${saved.name} eklendi. Kullanıcı adı: ${saved.username}. Geçici şifreyi kendisine iletin; Hesabım sayfasından değiştirebilir.`);
              }}
            />
          )}
          {form.mode === 'edit' && (
            <EditForm
              key={`edit-${form.person.id}`}
              initial={form.person}
              fields={[nameField('Ad soyad'), usernameField, roleField, { name: 'isActive', label: 'Giriş yapabilir', type: 'checkbox' }]}
              label="Güncelle"
              onCancel={() => setForm(null)}
              onSave={async (values) => {
                const saved = await updateStaff(form.person.id, values);
                done(`${saved.name} güncellendi.`);
              }}
            />
          )}
          {form.mode === 'password' && (
            <EditForm
              key={`password-${form.person.id}`}
              initial={{ password: '' }}
              fields={[passwordField('password', 'Yeni şifre', 'new-password')]}
              label="Şifreyi yenile"
              onCancel={() => setForm(null)}
              onSave={async ({ password }) => {
                await resetStaffPassword(form.person.id, password);
                done(`${form.person.name} için şifre yenilendi ve açık girişleri kapatıldı.`);
              }}
            />
          )}
        </section>
      )}
      <section className="panel">
        <Resource resource={staff}>
          {(people) => (
            <div className="table-scroll" role="region" aria-label="Çalışan listesi" tabIndex="0">
              <table className="stack-table">
                <thead><tr><th>Ad soyad</th><th>Kullanıcı adı</th><th>Yetki</th><th>Durum</th><th><span className="sr-only">İşlemler</span></th></tr></thead>
                <tbody>
                  {people.map((person) => (
                    <tr key={person.id}>
                      <td data-label="Ad soyad" className="strong"><span>{person.name}{person.id === user.id && <small> (siz)</small>}</span></td>
                      <td data-label="Kullanıcı adı">{person.username}</td>
                      <td data-label="Yetki">{roleNames[person.role]}</td>
                      <td data-label="Durum"><span className={`badge ${person.isActive ? 'paid' : 'unrecorded'}`}>{person.isActive ? 'Giriş yapabilir' : 'Kapalı'}</span></td>
                      <td className="actions-cell">
                        <div className="row-actions">
                          <button className="text-button" aria-label={`${person.name} hesabını düzenle`} onClick={() => open('edit', person)}>Düzenle</button>
                          {person.id !== user.id && <button className="text-button" aria-label={`${person.name} için şifre yenile`} onClick={() => open('password', person)}>Şifre yenile</button>}
                          {person.id !== user.id && <button className="text-button danger-text" aria-label={`${person.name} hesabını sil`} onClick={() => { setDeleting(person); setNotice(''); }}>Sil</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Resource>
      </section>
      {deleting && (
        <ConfirmDialog
          title={`${deleting.name} hesabı silinsin mi?`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await deleteStaff(deleting.id);
            if (form?.person?.id === deleting.id) setForm(null);
            setNotice(`${deleting.name} hesabı silindi.`);
            staff.reload();
          }}
        >
          <p>Bir daha giriş yapamaz. Yaptığı kayıtlar silinmez. Geçici olarak kapatmak için Düzenle’den “Giriş yapabilir” işaretini kaldırın.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
