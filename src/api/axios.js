import axios from 'axios';

export const TOKEN_KEY = 'pantry_token';
export const USER_KEY = 'pantry_user';

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api').replace(/\/+$/, '');

const api = axios.create({
  baseURL,
  // Render's free tier can take ~30-60s to wake up after being idle
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

let onUnauthorized = null;
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Expired / invalid token -> log out (login & register failures are handled by their forms)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    if (status === 401 && !url.startsWith('/auth/') && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export default api;
