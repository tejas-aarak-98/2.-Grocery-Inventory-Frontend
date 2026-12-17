import api from './axios';

const data = (res) => res.data;

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then(data),
  register: (payload) => api.post('/auth/register', payload).then(data),
};

export const itemsApi = {
  list: (params) => api.get('/items', { params }).then(data),
  create: (payload) => api.post('/items', payload).then(data),
  update: (id, payload) => api.put(`/items/${id}`, payload).then(data),
  adjust: (id, delta) => api.patch(`/items/${id}/quantity`, { delta }).then(data),
  remove: (id) => api.delete(`/items/${id}`),
};

export const logsApi = {
  list: () => api.get('/logs').then(data),
};

export const usersApi = {
  list: () => api.get('/users').then(data),
  remove: (id) => api.delete(`/users/${id}`),
  setRole: (id, role) => api.put(`/users/${id}/role`, { role }).then(data),
};
