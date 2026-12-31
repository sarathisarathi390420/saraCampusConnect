const API_BASE = '/api';

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('cc_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const fallbackMessage =
      res.status >= 500
        ? 'Cannot reach the backend server on port 5000. Start it with: npm --prefix server run dev'
        : 'Request failed';
    const error = new Error(data.message || fallbackMessage);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function apiUpload(path, formData) {
  const token = localStorage.getItem('cc_token');
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers,
    body: formData,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.message || 'Upload failed');
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}
