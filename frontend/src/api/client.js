const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  let data = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await res.json();
  } else {
    data = await res.text();
  }

  if (!res.ok) {
    const detail =
      (data && typeof data === 'object' && (data.detail || data.message)) ||
      `Request failed (${res.status})`;
    throw new Error(detail);
  }
  return data;
}

function toFormData(obj) {
  const fd = new FormData();
  Object.entries(obj).forEach(([key, val]) => {
    if (val !== undefined && val !== null) {
      fd.append(key, val);
    }
  });
  return fd;
}

export const api = {
  // Auth
  login: (email, password) =>
    request('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),

  signup: (payload) =>
    request('/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  forgotPassword: (email) =>
    request('/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    }),

  resetPassword: (email, token, new_password) =>
    request('/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, token, new_password }),
    }),

  // Profile & Stats
  getProfile: (email) =>
    request(`/profile?email=${encodeURIComponent(email)}`),

  updateProfile: (payload) =>
    request('/update_profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  getUserStats: (email) =>
    request(`/user_stats?email=${encodeURIComponent(email)}`),

  // Sentiment Inference
  predictSingle: (email, text) =>
    request('/sentiment/predict_single', {
      method: 'POST',
      body: toFormData({ email, text }),
    }),

  predictBatch: (email, file, text_column) => {
    const fd = new FormData();
    fd.append('email', email);
    fd.append('file', file);
    fd.append('text_column', text_column);
    return request('/sentiment/predict_batch', {
      method: 'POST',
      body: fd,
    });
  },

  // Feedback
  saveFeedback: (payload) =>
    request('/feedback/save', {
      method: 'POST',
      body: toFormData(payload),
    }),

  // Active Learning
  getActiveLearning: (email) =>
    request(`/active_learning/get?email=${encodeURIComponent(email)}`),

  saveCorrection: (payload) =>
    request('/active_learning/save', {
      method: 'POST',
      body: toFormData(payload),
    }),

  // Admin
  adminGetUsers: () => request('/admin/users'),
  adminDeleteUser: (email) =>
    request(`/admin/delete_user?email=${encodeURIComponent(email)}`, {
      method: 'DELETE',
    }),
  adminGlobalStats: () => request('/admin/global_stats'),
  adminAllCorrections: () => request('/admin/all_corrections'),
  adminListDatasets: () => request('/admin/list_datasets'),
  getLogsAll: (limit = 200) => request(`/logs/all?limit=${limit}`),
};
