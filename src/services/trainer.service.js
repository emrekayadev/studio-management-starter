// Eğitmen listesini, CRUD işlemlerini ve saatlik ücret güncellemesini API’ye bağlar.
import { request } from '../api.js';

const toBody = ({ name, hourlyFee }) => ({ name: name.trim(), hourlyFee: Number(hourlyFee) });

export function getTrainers(options) {
  return request('/api/trainers/getTrainers', options);
}

export function createTrainer(values) {
  return request('/api/trainers/createTrainer', { method: 'POST', body: toBody(values) });
}

export function updateTrainer(id, values) {
  return request(`/api/trainers/updateTrainer/${id}`, { method: 'PUT', body: toBody(values) });
}

export function deleteTrainer(id) {
  return request(`/api/trainers/deleteTrainer/${id}`, { method: 'DELETE' });
}

export function updateTrainerFee(trainerId, hourlyFee) {
  return request(`/api/trainers/updateTrainerFee/${trainerId}`, {
    method: 'PUT',
    body: { hourlyFee: Number(hourlyFee) },
  });
}
