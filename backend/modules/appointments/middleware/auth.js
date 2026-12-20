const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

/**
 * Works with the team's existing login without changing it:
 *  - Customer token (Aayush's auth):   { mobileNumber }              -> looked up in the Customer collection
 *  - Stylist token (no stylist login exists yet): { role: 'stylist', stylistId }  -> created by the seed script
 *  - Admin token (dev only):           { role: 'admin' }
 * Uses the same JWT_SECRET env var as the auth module.
 */
async function protect(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return next(new ApiError(401, 'Log in to continue', 'NO_TOKEN'));

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(new ApiError(401, 'Your session has expired. Log in again', 'BAD_TOKEN'));
  }

  try {
    if (payload.role === 'stylist' && payload.stylistId) {
      req.user = { id: String(payload.stylistId), role: 'stylist', stylistId: String(payload.stylistId) };
      return next();
    }
    if (payload.role === 'admin') {
      req.user = { id: 'admin', role: 'admin' };
      return next();
    }
    if (payload.mobileNumber) {
      const customer = await mongoose.model('Customer').findOne({ mobileNumber: payload.mobileNumber }).select('_id').lean();
      if (!customer) return next(new ApiError(401, 'Account not found. Sign up first', 'NO_ACCOUNT'));
      req.user = { id: String(customer._id), role: 'customer' };
      return next();
    }
    return next(new ApiError(401, 'Unsupported login token', 'BAD_TOKEN'));
  } catch (err) {
    return next(err);
  }
}

const allow = (...roles) => (req, res, next) =>
  roles.includes(req.user && req.user.role)
    ? next()
    : next(new ApiError(403, 'You are not allowed to do this', 'FORBIDDEN'));

module.exports = { protect, allow };
