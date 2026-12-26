import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach token from localStorage if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('smokerx_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Attach guest identification if present
    const guestSession = localStorage.getItem('smokerx_guest');
    if (guestSession) {
      try {
        const guest = JSON.parse(guestSession);
        if (guest.id) config.headers['x-guest-id'] = guest.id;
        if (guest.name) config.headers['x-guest-name'] = encodeURIComponent(guest.name);
        if (guest.avatar) config.headers['x-guest-avatar'] = guest.avatar;
      } catch {}
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token is invalid/expired - clear local storage
      const currentPath = window.location.pathname;
      if (
        !currentPath.includes('/login') &&
        !currentPath.includes('/register') &&
        !currentPath.includes('/join')
      ) {
        localStorage.removeItem('smokerx_token');
        localStorage.removeItem('smokerx_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
