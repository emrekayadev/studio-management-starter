// Aidat takip listesi ve tahsilat işlemlerinin istek adreslerini tanımlar.
// Aidatın ayrı bir numarası yoktur; kayıt, üye numarası + dönem ikilisiyle bulunur.
import { request } from '../api.js';

export function getDues({ period, isPaid } = {}, options) {
  const query = new URLSearchParams();
  if (period) query.set('period', period);
  if (isPaid) query.set('isPaid', isPaid);
  const suffix = query.size ? `?${query}` : '';
  return request(`/api/dues/getDues${suffix}`, options);
}

export function createDue({ memberId, period, amount, isPaid }) {
  return request('/api/dues/createDue', {
    method: 'POST',
    body: { memberId: Number(memberId), period, amount: Number(amount), isPaid },
  });
}

export function updateDueStatus(memberId, period, isPaid) {
  return request(`/api/dues/updateDueStatus/${memberId}/${period}`, { method: 'PUT', body: { isPaid } });
}

export function deleteDue(memberId, period) {
  return request(`/api/dues/deleteDue/${memberId}/${period}`, { method: 'DELETE' });
}
