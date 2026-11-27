export function errorHandler(err, _req, res, _next) {
  if (res.headersSent) return;
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    const message = field === 'email'
      ? 'That email is already registered.'
      : 'That record already exists. Please try again.';
    return res.status(400).json({ message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'That record could not be found.' });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  const message = status >= 500 ? 'Something went wrong. Please try again.' : err.message;
  res.status(status).json({ message });
}
