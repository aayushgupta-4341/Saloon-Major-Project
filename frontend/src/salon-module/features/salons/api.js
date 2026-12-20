import { http, unwrap } from '../../api/http';

export const fetchSalons = (params, signal) => http.get('/salons', { params, signal }).then(unwrap);
export const fetchSalon = (id, signal) => http.get(`/salons/${id}`, { signal }).then(unwrap);
