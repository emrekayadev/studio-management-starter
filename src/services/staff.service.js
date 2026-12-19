// Yöneticinin çalışan hesapları için kullandığı istekler.
import { request } from '../api.js';

const toBody = ({ name, username, role, isActive = true }) => ({ name: name.trim(), username: username.trim(), role, isActive });

export function getStaff(options) {
  return request('/api/staff/getStaff', options);
}

export function createStaff(values) {
  return request('/api/staff/createStaff', { method: 'POST', body: { ...toBody(values), password: values.password } });
}

export function updateStaff(id, values) {
  return request(`/api/staff/updateStaff/${id}`, { method: 'PUT', body: toBody(values) });
}

export function resetStaffPassword(id, newPassword) {
  return request(`/api/staff/resetStaffPassword/${id}`, { method: 'PUT', body: { newPassword } });
}

export function deleteStaff(id) {
  return request(`/api/staff/deleteStaff/${id}`, { method: 'DELETE' });
}
