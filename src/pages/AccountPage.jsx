// Giriş yapan çalışanın kendi bilgileri ve şifre değiştirme formu.
import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { changePassword } from '../services/auth.service.js';
import { Notice, PageHeading } from '../components/Feedback.jsx';
import EditForm, { passwordField } from '../components/EditForm.jsx';
import { roleNames } from './StaffPage.jsx';

export default function AccountPage() {
  const { user, signIn } = useAuth();
  const [changes, setChanges] = useState(0);
  return (
    <>
      <PageHeading title="Hesabım" description={`${user.name} · ${user.username} · ${roleNames[user.role]}`} />
      <section className="panel form-panel narrow">
        <h2>Şifre değiştir</h2>
        <p className="muted">Şifreniz değişince başka cihazlardaki girişleriniz kapanır.</p>
        {changes > 0 && <Notice>Şifreniz değiştirildi.</Notice>}
        <EditForm
          key={changes}
          initial={{ currentPassword: '', newPassword: '' }}
          fields={[
            { name: 'currentPassword', label: 'Mevcut şifre', type: 'password', required: true, maxLength: 100, autoComplete: 'current-password' },
            passwordField('newPassword', 'Yeni şifre', 'new-password'),
          ]}
          label="Şifreyi değiştir"
          onSave={async (values) => {
            signIn(await changePassword(values));
            setChanges((count) => count + 1);
          }}
        />
      </section>
    </>
  );
}
