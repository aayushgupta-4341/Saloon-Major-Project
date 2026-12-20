import { http, unwrap } from '../../api/http';

// stylist panel
export const fetchRequests = (params, signal) =>
  http.get('/appointments/stylist/requests', { params, signal }).then(unwrap);
export const acceptRequest = (id) => http.patch(`/appointments/${id}/accept`).then(unwrap);
export const rejectRequest = (id, reason) => http.patch(`/appointments/${id}/reject`, { reason }).then(unwrap);
export const proposeReschedule = (id, body) => http.patch(`/appointments/${id}/reschedule`, body).then(unwrap);
export const completeRequest = (id) => http.patch(`/appointments/${id}/complete`).then(unwrap);

// customer
export const fetchMine = (params, signal) => http.get('/appointments/mine', { params, signal }).then(unwrap);
export const fetchAppointment = (id, signal) => http.get(`/appointments/${id}`, { signal }).then(unwrap);
export const confirmReschedule = (id) => http.patch(`/appointments/${id}/reschedule/confirm`).then(unwrap);
export const declineReschedule = (id) => http.patch(`/appointments/${id}/reschedule/decline`).then(unwrap);
