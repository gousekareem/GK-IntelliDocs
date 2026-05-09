import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',
  timeout: 120000,
})

// Add auth token from storage on init
const token = localStorage.getItem('token')
if (token) {
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`
}

// Response interceptor for auth errors
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ─────────────────────────────────────────────────────────────────────────────
// Auth
// ─────────────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

// ─────────────────────────────────────────────────────────────────────────────
// Documents
// ─────────────────────────────────────────────────────────────────────────────
export const documentsApi = {
  upload: (formData, onProgress) => api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => onProgress && onProgress(Math.round((e.loaded * 100) / e.total))
  }),
  list: (workspaceId) => api.get('/documents/', { params: workspaceId ? { workspace_id: workspaceId } : {} }),
  get: (id) => api.get(`/documents/${id}`),
  status: (id) => api.get(`/documents/${id}/status`),
  delete: (id) => api.delete(`/documents/${id}`),
  knowledgeGraph: (id) => api.get(`/documents/${id}/knowledge-graph`),
}

// ─────────────────────────────────────────────────────────────────────────────
// Query
// ─────────────────────────────────────────────────────────────────────────────
export const queryApi = {
  ask: (data) => api.post('/query/ask', data),
  feedback: (queryId, feedback) => api.post('/query/feedback', { query_id: queryId, feedback }),
  history: (docId) => api.get(`/query/history/${docId}`),
  llms: () => api.get('/query/llms'),
  clearSession: (sessionId) => api.delete(`/query/session/${sessionId}`),
}

// ─────────────────────────────────────────────────────────────────────────────
// Workspaces
// ─────────────────────────────────────────────────────────────────────────────
export const workspacesApi = {
  create: (data) => api.post('/workspaces/', data),
  list: () => api.get('/workspaces/'),
  get: (id) => api.get(`/workspaces/${id}`),
  update: (id, data) => api.put(`/workspaces/${id}`, data),
  delete: (id) => api.delete(`/workspaces/${id}`),
}

// ─────────────────────────────────────────────────────────────────────────────
// Analytics
// ─────────────────────────────────────────────────────────────────────────────
export const analyticsApi = {
  dashboard: () => api.get('/analytics/dashboard'),
}
