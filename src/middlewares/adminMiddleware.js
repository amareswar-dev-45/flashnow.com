import { ApiError } from '../utils/apiError.js';

export const requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    return next();
  }
  throw new ApiError(403, 'Forbidden: Admin access privileges required', 'FORBIDDEN');
};
