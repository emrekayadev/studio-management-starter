// Giriş yapan çalışanı bütün sayfalara duyurur. Yetkiyi asıl denetleyen API'dir; arayüz yalnızca uygun ekranları gösterir.
import { createContext, useContext, useEffect, useState } from 'react';
import { setToken } from './api.js';
import { logout as logoutRequest } from './services/auth.service.js';

const KEY = 'torun-akademi-calisan';
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

function readUser() {
  try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const [expired, setExpired] = useState(false);

  // login, setup ve changePassword aynı yanıtı döndürür: token + çalışan bilgisi.
  function signIn({ token, staff }) {
    setToken(token);
    try { sessionStorage.setItem(KEY, JSON.stringify(staff)); } catch { /* yalnızca bellekte */ }
    setUser(staff);
    setExpired(false);
  }
  function forget() {
    setToken('');
    try { sessionStorage.removeItem(KEY); } catch { /* zaten yok */ }
    setUser(null);
  }
  async function signOut() {
    // Sunucuya ulaşılamasa da bu bilgisayardaki giriş kapanır.
    await logoutRequest().catch(() => {});
    forget();
    window.location.hash = 'home';
  }

  useEffect(() => {
    // api.js, giriş süresi dolduğunda (401) bu olayı gönderir.
    const onExpired = () => { forget(); setExpired(true); };
    window.addEventListener('login-expired', onExpired);
    return () => window.removeEventListener('login-expired', onExpired);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isManager: user?.role === 'yonetici', expired, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
