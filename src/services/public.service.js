// Giriş yapmamış ziyaretçinin gördüğü ders ve program bilgisini alır.
import { request } from '../api.js';

export function getProgram(options) {
  return request('/api/public/getProgram', options);
}
