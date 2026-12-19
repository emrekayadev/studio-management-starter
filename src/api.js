// Servislerin ortak istek adresini, JSON yanıtını ve hata mesajlarını yönetir.
export const API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:5050').replace(/\/+$/, '');

// Ücretsiz sunucu kullanılmadığında uyur; ilk istekte uyanması bir dakikayı bulabilir.
const TIMEOUT = 90000;

export class ApiError extends Error {
  constructor(message, status = 0, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Giriş anahtarı (token) yalnızca bu sekmede saklanır; sekme kapanınca silinir.
const KEY = 'torun-akademi-token';
let token = '';
try { token = sessionStorage.getItem(KEY) || ''; } catch { /* depolama kapalıysa bellekte tutulur */ }
export function setToken(value) {
  token = value;
  try {
    if (value) sessionStorage.setItem(KEY, value);
    else sessionStorage.removeItem(KEY);
  } catch { /* yalnızca bellekte */ }
}

export async function request(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    // API'nin ana adresini servisten gelen yolla birleştirip isteği göndeririz.
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT)]) : AbortSignal.timeout(TIMEOUT),
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(method === 'GET'
      ? 'API’ye ulaşılamadı. API kapalı olabilir; bağlantıyı ve CORS ayarını kontrol edin.'
      : 'API yanıtı alınamadı. İşlem kaydedilmiş olabilir; yeniden göndermeden önce listeyi yenileyerek kontrol edin.');
  }
  // Girişliyken gelen 401, sürenin dolduğunu gösterir; AuthProvider giriş ekranını açar.
  if (response.status === 401 && token) globalThis.dispatchEvent?.(new Event('login-expired'));
  // Başarılı silme işlemleri 204 döndürür; bu yanıtta okunacak JSON yoktur.
  if (response.status === 204) return null;
  // API'nin JSON yanıtını JavaScript'te kullanabileceğimiz veriye dönüştürürüz.
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const details = data?.errors ? Object.values(data.errors).flat() : [];
    throw new ApiError(data?.detail || data?.title || ({ 404: 'Kayıt veya endpoint bulunamadı.', 503: 'Veritabanına şu anda erişilemiyor.' }[response.status]) || 'API isteği tamamlanamadı.', response.status, details);
  }
  if (data === null) throw new ApiError('API beklenen JSON yanıtını döndürmedi.', response.status);
  return data;
}

// Bugünün tarihi, tarayıcının konumundan bağımsız olarak İstanbul saatine göre hesaplanır.
export function studioDate() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const value = (key) => parts.find((part) => part.type === key).value;
  return `${value('year')}-${value('month')}-${value('day')}`;
}

// Tarih metnine gün ekler. UTC kullanılır ki yaz/kış saati geçişi günü kaydırmasın.
export function addDays(date, days) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

// Verilen günü içeren haftanın Pazartesi günü.
export function weekStart(date) {
  return addDays(date, -((new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7));
}

export const periodLabel = (period) => new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${period}-01T00:00:00Z`));
export const money = (value) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value);
export const dateLabel = (date) => new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeZone: 'Europe/Istanbul' }).format(new Date(`${date}T12:00:00+03:00`));
