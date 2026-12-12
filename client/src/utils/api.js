import axios from 'axios';

const API = axios.create({
  baseURL: (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL !== '')
    ? process.env.REACT_APP_API_URL
    : 'https://estudyzone-api.onrender.com',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('esz_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally (except for login/register endpoints)
API.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthRoute = err.config?.url?.includes('/api/auth/login') || err.config?.url?.includes('/api/auth/register');
    if (err.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('esz_token');
      localStorage.removeItem('esz_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default API;
