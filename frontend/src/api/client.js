// In dev, Vite proxies /api to the Express server (see vite.config.js).
// In production, the frontend is served by the same container/host as the
// API (see Step 4 in the plan), so relative /api paths still work.
const BASE_URL = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('miniblog_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  listPosts: () => request('/posts'),
  getPost: (id) => request(`/posts/${id}`),
  createPost: (post) => request('/posts', { method: 'POST', body: JSON.stringify(post) }),
  addComment: (postId, comment) =>
    request(`/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify(comment) }),
  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
};
