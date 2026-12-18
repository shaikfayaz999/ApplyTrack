async function request(path, options = {}) {
  const response = await fetch('/api' + path, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Unable to contact the API. Please retry.');
  return data.data ?? data;
}
export const api = {
  list: () => request('/applications'),
  create: data => request('/applications', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request('/applications/' + id, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: id => request('/applications/' + id, { method: 'DELETE' })
};
