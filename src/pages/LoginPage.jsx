// Çalışan girişi. Hiç hesap yoksa aynı ekran ilk yöneticiyi oluşturan kuruluma dönüşür.
import { useAuth } from '../auth.jsx';
import { getSetupStatus, login, setup } from '../services/auth.service.js';
import useResource from '../hooks/useResource.js';
import EditForm, { nameField, passwordField, usernameField } from '../components/EditForm.jsx';
import { Resource } from '../components/Feedback.jsx';
import Brand from '../components/Brand.jsx';

export default function LoginPage() {
  const { signIn, expired } = useAuth();
  const status = useResource(getSetupStatus);

  async function finish(request) {
    signIn(await request);
    // Doğrudan bir panel adresiyle gelindiyse o sayfada kalınır.
    if (['', '#login', '#home'].includes(window.location.hash)) window.location.hash = 'panel';
  }

  return (
    <main className="login">
      <aside className="login-art">
        <Brand href="#home" />
        <blockquote>Bugün kaç kişi telefonla torununu aradı?</blockquote>
        <p>Torun Akademi personel paneli. Üyeleri, dersleri ve aidatları buradan yönetirsiniz.</p>
      </aside>
      <section className="login-card">
        <Resource resource={status}>
          {({ needsSetup, needsCode }) => needsSetup ? (
            <>
              <h1>İlk yönetici hesabı</h1>
              <p className="muted">Henüz hesap yok. Burada oluşturduğunuz kişi yönetici olur ve diğer çalışanları ekler.</p>
              <EditForm
                key="setup"
                initial={{ code: '', name: '', username: '', password: '' }}
                fields={[
                  ...(needsCode ? [{ name: 'code', label: 'Kurulum kodu', type: 'password', required: true, autoComplete: 'off', help: 'Siteyi yayınlarken belirlenen kod' }] : []),
                  nameField('Ad soyad'), usernameField, passwordField('password', 'Şifre', 'new-password'),
                ]}
                label="Hesabı oluştur"
                onSave={(values) => finish(setup(values))}
              />
            </>
          ) : (
            <>
              <h1>Personel girişi</h1>
              <p className="muted">{expired ? 'Girişinizin süresi doldu. Devam etmek için yeniden giriş yapın.' : 'Yöneticinizin verdiği kullanıcı adı ve şifreyle girin.'}</p>
              <EditForm
                key="login"
                initial={{ username: '', password: '' }}
                fields={[
                  { name: 'username', label: 'Kullanıcı adı', required: true, maxLength: 30, autoComplete: 'username', autoCapitalize: 'none', autoFocus: true },
                  { name: 'password', label: 'Şifre', type: 'password', required: true, maxLength: 100, autoComplete: 'current-password' },
                ]}
                label="Giriş yap"
                busyLabel="Giriş yapılıyor…"
                onSave={(values) => finish(login(values))}
              />
            </>
          )}
        </Resource>
        <a className="text-button" href="#home">Siteye dön</a>
      </section>
    </main>
  );
}
