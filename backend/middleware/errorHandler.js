// Registered LAST. Maps DB errors to clean JSON. Never exposes stack traces.
module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  let status = err.status || 500;
  let message = status === 500 ? 'Internal server error' : err.message;

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'value';
    message = `Duplicate ${field}: already exists`;
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for ${err.path}`;
  }

  if (status === 500) console.error('[ERROR]', err.message);
  res.status(status).json({ success: false, message });
};
