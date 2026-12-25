const ApiError = require('../utils/ApiError');

// validate({ params, query, body }) -> parsed values land on req.valid.{params,query,body}
module.exports = (shape) => (req, res, next) => {
  const out = {};
  for (const part of ['params', 'query', 'body']) {
    if (!shape[part]) continue;
    const result = shape[part].safeParse(req[part]);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
      return next(new ApiError(400, details[0].message, 'VALIDATION', details));
    }
    out[part] = result.data;
  }
  req.valid = out;
  return next();
};
