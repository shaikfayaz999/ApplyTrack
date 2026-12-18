export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Malformed JSON.' });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
  if (error.name === 'ValidationError') return res.status(400).json({ error: Object.values(error.errors).map(e => e.message).join(' ') });
  if (error.status && error.status >= 400 && error.status < 500) return res.status(error.status).json({ error: error.message });
  console.error('Request failed:', error.name);
  return res.status(500).json({ error: 'Something went wrong. Please try again.' });
}
