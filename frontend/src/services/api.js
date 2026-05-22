import axios from 'axios';

/** Extract user-facing message from API error responses */
export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error?.response) {
    if (error?.code === 'ERR_NETWORK' || error?.message?.includes('Network Error')) {
      return 'Cannot reach the server. Start the backend (npm run dev in backend/) on port 5004.';
    }
    return fallback;
  }
  const data = error.response.data;
  if (!data) return fallback;
  if (data.message) return data.message;
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.msg || e.message).filter(Boolean).join('. ');
  }
  return fallback;
};

/** True when register/login response indicates success */
export const isAuthSuccess = (res) =>
  res?.success === true ||
  Boolean(res?.data?.token) ||
  Boolean(res?.token && (res?.user || res?.data));

// Create Axios Instance (Vite proxy in dev; VITE_API_URL in production)
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  maxContentLength: 55 * 1024 * 1024,
  maxBodyLength: 55 * 1024 * 1024,
});

// Request Interceptor: Attach JWT token and handle FormData Content-Type
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // When sending FormData, delete the Content-Type header so the browser
    // sets it to multipart/form-data with the correct boundary automatically.
    // The default 'application/json' header on the Axios instance would
    // otherwise override the multipart boundary and cause multer to fail
    // with "No file received" because it can't parse the body.
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle global errors like token expiration
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and redirect to login if session expires
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // If we aren't already on the login or register page, redirect
      if (
        !window.location.pathname.includes('/login') &&
        !window.location.pathname.includes('/register')
      ) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// --- Authentication APIs ---
export const authAPI = {
  register: async (userData) => {
    const response = await API.post('/auth/register', {
      name: userData.name?.trim(),
      email: userData.email?.trim().toLowerCase(),
      password: userData.password,
    });
    return response.data;
  },
  login: async (credentials) => {
    const response = await API.post('/auth/login', credentials);
    return response.data;
  },
  getMe: async () => {
    const response = await API.get('/auth/me');
    return response.data;
  },
};

// --- Summary APIs ---
export const summaryAPI = {
  createSummary: async (payload) => {
    // FormData: do NOT set Content-Type — axios adds multipart boundary automatically
    const config =
      payload instanceof FormData
        ? {}
        : { headers: { 'Content-Type': 'application/json' } };

    const response = await API.post('/summaries', payload, config);
    return response.data;
  },
  getSummaries: async (search = '', type = '') => {
    const params = {};
    if (search) params.search = search;
    if (type) params.type = type;

    const response = await API.get('/summaries', { params });
    return response.data;
  },
  getSummaryById: async (id) => {
    const response = await API.get(`/summaries/${id}`);
    return response.data;
  },
  changeSummaryType: async (id, summaryType) => {
    const response = await API.put(`/summaries/${id}/type`, { summaryType });
    return response.data;
  },
  deleteSummary: async (id) => {
    const response = await API.delete(`/summaries/${id}`);
    return response.data;
  },
  getAnalytics: async () => {
    const response = await API.get('/summaries/analytics/dashboard');
    return response.data;
  },
};

// --- Chat APIs ---
export const chatAPI = {
  askQuestion: async (summaryId, question) => {
    const response = await API.post('/chats', { summaryId, question });
    return response.data;
  },
  getChatHistory: async (summaryId) => {
    const response = await API.get(`/chats/${summaryId}`);
    return response.data;
  },
};

export default API;
