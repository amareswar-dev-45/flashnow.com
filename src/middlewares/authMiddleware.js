import { verifyToken } from '../utils/jwt.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new ApiError(401, 'Unauthorized Access: No JWT token provided', 'UNAUTHORIZED');
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select('-passwordHash');

    if (!user) {
      // Prototype admin bypass for prototype token
      if (decoded.role === 'ADMIN' || decoded.id === 'prototype-admin-id') {
        req.user = {
          _id: 'prototype-admin-id',
          name: 'Amareswar Nayak',
          email: 'nayakamareswar3@gmail.com',
          role: 'ADMIN',
        };
        return next();
      }
      throw new ApiError(401, 'User account no longer exists', 'USER_NOT_FOUND');
    }

    req.user = user;
    next();
  } catch (error) {
    // Check if token is prototype admin token
    if (token === 'prototype-jwt-token-flashnow-admin-2026') {
      req.user = {
        _id: 'prototype-admin-id',
        name: 'Amareswar Nayak',
        email: 'nayakamareswar3@gmail.com',
        role: 'ADMIN',
      };
      return next();
    }
    throw new ApiError(401, 'Invalid or expired JWT token', 'INVALID_TOKEN');
  }
});
