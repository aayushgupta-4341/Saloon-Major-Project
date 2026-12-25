
const ApiError = require('../utils/ApiError');

const notFound = (req, res, next) => next(new ApiError(404, 'Route not found', 'NOT_FOUND'));

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let status = err.status || 500;
  let code = err.code && typeof err.code === 'string' ? err.code : 'INTERNAL';
  let message = err.message;
  let details = err.details;

  if (err.name === 'CastError') {
    status = 400; code = 'BAD_ID'; message = 'Invalid id';
  } else if (err.name === 'ValidationError' && err.errors) {
    status = 400; code = 'VALIDATION'; message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.code === 11000) {
    // unique partial index on (stylist, scheduledAt) -> two bookings racing for one slot
    status = 409; code = 'SLOT_TAKEN'; message = 'That time slot was just taken';
  } else if (status >= 500) {
    if (!(err instanceof ApiError) || status === 500) console.error(err); // expected 503s stay quiet
    if (process.env.NODE_ENV === 'production') message = 'Something went wrong. Try again';
  }

  res.status(status).json({ success: false, error: { code, message, details } });
};

module.exports = { notFound, errorHandler };
