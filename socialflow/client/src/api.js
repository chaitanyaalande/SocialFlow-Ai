import axios from 'axios';

const api = axios.create({
  baseURL: 'https://socialflow-ai-0c5j.onrender.com/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sf_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sf_token');
      localStorage.removeItem('sf_user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// ── Auth Service ───────────────────────────────────────────────────────────────
export const authService = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
};

// ── Workspace Service ─────────────────────────────────────────────────────────
export const workspaceService = {
  getAll: () => api.get('/workspaces'),
  create: (data) => api.post('/workspaces', data),
  get: (id) => api.get(`/workspaces/${id}`),
  update: (id, data) => api.put(`/workspaces/${id}`, data),
  delete: (id) => api.delete(`/workspaces/${id}`),
};

// ── AI Service ────────────────────────────────────────────────────────────────
export const aiService = {
  generate: (data) => api.post('/ai/generate', data),
  regenerate: (data) => api.post('/ai/regenerate', data),
  enhanceImagePrompt: (data) => api.post('/ai/image-prompt', data),
};

// ── Content Service ───────────────────────────────────────────────────────────
export const contentService = {
  getAll: (params) => api.get('/content', { params }),
  save: (data) => api.post('/content', data),
  get: (id) => api.get(`/content/${id}`),
  update: (id, data) => api.put(`/content/${id}`, data),
  delete: (id) => api.delete(`/content/${id}`),
  getStats: () => api.get('/content/stats'),
};

// ── Schedule Service ──────────────────────────────────────────────────────────
export const scheduleService = {
  getAll: (params) => api.get('/schedule', { params }),
  create: (data) => api.post('/schedule', data),
  update: (id, data) => api.put(`/schedule/${id}`, data),
  delete: (id) => api.delete(`/schedule/${id}`),
};

// ── Export Service ────────────────────────────────────────────────────────────
export const exportService = {
  markdown: (params) => api.get('/export/markdown', { params, responseType: 'blob' }),
  json: (params) => api.get('/export/json', { params, responseType: 'blob' }),
  pdf: (params) => api.get('/export/pdf', { params, responseType: 'blob' }),
  zip: (params) => api.get('/export/zip', { params, responseType: 'blob' }),
  
  download: async (type, params = {}) => {
    const ext = { markdown: 'md', json: 'json', pdf: 'html', zip: 'zip' };
    const mimeTypes = {
      markdown: 'text/markdown',
      json: 'application/json',
      pdf: 'text/html',
      zip: 'application/zip',
    };
    const res = await exportService[type](params);
    const url = URL.createObjectURL(new Blob([res.data], { type: mimeTypes[type] }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `socialflow-export-${Date.now()}.${ext[type]}`;
    a.click();
    URL.revokeObjectURL(url);
  },
};

export default api;
