import axios from 'axios';

const getBaseURL = () => {
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return process.env.REACT_APP_API_URL || 'http://localhost:5000';
  }
  // Relative URL in production: uses Vercel edge reverse proxy (/api/* -> Render API)
  return '';
};

const API = axios.create({
  baseURL: getBaseURL(),
  timeout: 60000, // 60s timeout to handle Render cold starts
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('esz_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 & auto-retry on Render cold starts / network glitches
API.interceptors.response.use(
  (res) => res,
  async (err) => {
    const config = err.config;
    const isAuthRoute = config?.url?.includes('/api/auth/login') || config?.url?.includes('/api/auth/register');

    if (err.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('esz_token');
      localStorage.removeItem('esz_user');
      window.location.href = '/login';
      return Promise.reject(err);
    }

    // Auto-retry up to 2 times for cold-start / network delay
    if (config && (!config.retryCount || config.retryCount < 2)) {
      if (!err.response || err.code === 'ECONNABORTED' || err.message === 'Network Error') {
        config.retryCount = (config.retryCount || 0) + 1;
        await new Promise(resolve => setTimeout(resolve, 2000));
        // Fallback directly to Render endpoint on second retry
        if (config.retryCount === 2) {
          config.baseURL = 'https://estudyzone-api.onrender.com';
        }
        return API(config);
      }
    }

    return Promise.reject(err);
  }
);

export default API;
