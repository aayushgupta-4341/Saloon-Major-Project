const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

/**
 * Accepts the team's existing login without changing it:
 *  - Customer token (feature/auth):  { mobileNumber }  -> looked up in the Customer collection
 *  - Stylist token (no stylist login exists yet): { role: 'stylist', stylistId }
 *    created with scripts/mintStylistToken.js
 * Both are signed with JWT_SECRET, the same variable the auth module uses.
 */
async function protect(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return next(new ApiError(401, 'Log in to continue', 'NO_TOKEN'));
  if (!process.env.JWT_SECRET) return next(new ApiError(500, 'Server is missing JWT_SECRET', 'NO_SECRET'));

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
    if (payload.mobileNumber) {
      const Customer = mongoose.models.Customer;
      if (!Customer) {
        return next(new ApiError(503, 'Customer login is not available on this server yet', 'NO_CUSTOMER_MODEL'));
      }
      const customer = await Customer.findOne({ mobileNumber: payload.mobileNumber }).select('_id').lean();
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
