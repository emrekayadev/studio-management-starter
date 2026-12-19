// Sınıf ve ders türü isteklerinin adreslerini ve gönderilen veriyi tanımlar.
import { request } from '../api.js';

export function getRooms(options) {
  return request('/api/rooms/getRooms', options);
}

export function createRoom({ name }) {
  return request('/api/rooms/createRoom', { method: 'POST', body: { name: name.trim() } });
}

export function updateRoom(id, { name }) {
  return request(`/api/rooms/updateRoom/${id}`, { method: 'PUT', body: { name: name.trim() } });
}

export function deleteRoom(id) {
  return request(`/api/rooms/deleteRoom/${id}`, { method: 'DELETE' });
}

// Ön koşul seçilmediyse API'ye boş metin değil null gönderilir.
const toLessonTypeBody = ({ name, prerequisiteId }) => ({ name: name.trim(), prerequisiteId: prerequisiteId ? Number(prerequisiteId) : null });

export function getLessonTypes(options) {
  return request('/api/lesson-types/getLessonTypes', options);
}

export function createLessonType(values) {
  return request('/api/lesson-types/createLessonType', { method: 'POST', body: toLessonTypeBody(values) });
}

export function updateLessonType(id, values) {
  return request(`/api/lesson-types/updateLessonType/${id}`, { method: 'PUT', body: toLessonTypeBody(values) });
}

export function deleteLessonType(id) {
  return request(`/api/lesson-types/deleteLessonType/${id}`, { method: 'DELETE' });
}
