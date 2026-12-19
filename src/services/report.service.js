// Haftalık/aylık gelir raporunu API’den alır; toplamlar API'de hesaplanmış gelir.
import { request } from '../api.js';

export function getRevenueReport({ range, date }, options) {
  return request(`/api/reports/getRevenueReport?${new URLSearchParams({ range, date })}`, options);
}
