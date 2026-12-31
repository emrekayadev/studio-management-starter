// Giriş, çıkış, ilk kurulum ve kendi şifresini değiştirme istekleri.
import { request } from '../api.js';

export function getSetupStatus(options) {
  return request('/api/auth/getSetupStatus', options);
}

export function login({ username, password }) {
  return request('/api/auth/login', { method: 'POST', body: { username: username.trim(), password } });
}

export function setup({ code, name, username, password }) {
  return request('/api/auth/setup', { method: 'POST', body: { code: code || null, name: name.trim(), username: username.trim(), password } });
}

export function logout() {
  return request('/api/auth/logout', { method: 'POST' });
}

export function changePassword({ currentPassword, newPassword }) {
  return request('/api/auth/changePassword', { method: 'PUT', body: { currentPassword, newPassword } });
}
