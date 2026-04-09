import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:4000/api' });

function logAndReject(err, label) {
  console.error(`[API] ${label}`, err?.response?.status, err?.message || err);
  return Promise.reject(err);
}

export const getDevices = () =>
  api.get('/devices').then((r) => r.data).catch((err) => logAndReject(err, 'GET /devices'));

export const getAlerts = (params) =>
  api.get('/alerts', { params }).then((r) => r.data).catch((err) => logAndReject(err, 'GET /alerts'));

export const acknowledgeAlert = (id) =>
  api
    .patch(`/alerts/${id}/status`, { status: 'ACKNOWLEDGED' })
    .then((r) => r.data)
    .catch((err) => logAndReject(err, `PATCH /alerts/${id}/status`));

export const getDeviceMetrics = (deviceId, limit = 20) =>
  api
    .get(`/devices/${encodeURIComponent(deviceId)}/metrics`, { params: { limit } })
    .then((r) => r.data)
    .catch((err) => logAndReject(err, `GET /devices/${deviceId}/metrics`));
