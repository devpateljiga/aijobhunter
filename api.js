const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

function getToken() {
  return localStorage.getItem('careerAssistantToken');
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : {};

  if (!response.ok) {
    throw new Error(data.message || 'Request failed.');
  }

  return data;
}

export const authApi = {
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => apiRequest('/auth/me')
};

export const cvApi = {
  analyse: (formData) => apiRequest('/cv/analyse', { method: 'POST', body: formData }),
  history: () => apiRequest('/cv/history'),
  latest: () => apiRequest('/cv/latest')
};

export const jobsApi = {
  list: () => apiRequest('/jobs'),
  create: (payload) => apiRequest('/jobs', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) => apiRequest(`/jobs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => apiRequest(`/jobs/${id}`, { method: 'DELETE' })
};

export const recommendationsApi = {
  generate: () => apiRequest('/recommendations/generate', { method: 'POST', body: JSON.stringify({}) }),
  latest: () => apiRequest('/recommendations/latest')
};

export const coverLetterApi = {
  generate: (payload) => apiRequest('/cover-letter/generate', { method: 'POST', body: JSON.stringify(payload) })
};

export const interviewApi = {
  getGuide: (jobId) => apiRequest(`/interview/${jobId}`)
};

export const applicationsApi = {
  list: () => apiRequest('/applications'),
  create: (payload) => apiRequest('/applications', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) => apiRequest(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => apiRequest(`/applications/${id}`, { method: 'DELETE' })
};

export const feedbackApi = {
  create: (payload) => apiRequest('/feedback', { method: 'POST', body: JSON.stringify(payload) }),
  mine: () => apiRequest('/feedback/my')
};

export const adminApi = {
  users: () => apiRequest('/admin/users'),
  cvs: () => apiRequest('/admin/cvs'),
  feedback: () => apiRequest('/admin/feedback'),
  metrics: () => apiRequest('/admin/metrics')
};
