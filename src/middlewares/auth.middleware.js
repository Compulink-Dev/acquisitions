import jwt from 'jsonwebtoken';
import logger from '#config/logger.js';
import { cookies } from '#utils/cookies.js';

const JWT_SECRET = process.env.JWT_SECRET || 'all you need to know anout apis';

/**
 * Middleware to authenticate JWT tokens from cookies
 */
export const authenticateToken = async (req, res, next) => {
  try {
    // Get token from cookies
    const token = cookies.get(req, 'token');

    if (!token) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'No token provided. Please login first.',
      });
    }

    // Verify the token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Add user information to request object
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    logger.debug(`User authenticated: ${decoded.email} (${decoded.role})`);
    next();
  } catch (error) {
    logger.error('Token verification failed:', error.message);

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expired',
        message: 'Your session has expired. Please login again.',
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Invalid token',
        message: 'Invalid authentication token. Please login again.',
      });
    }

    return res.status(500).json({
      error: 'Authentication error',
      message: 'Something went wrong during authentication.',
    });
  }
};

/**
 * Middleware to require specific roles
 * @param {string[]} allowedRoles - Array of allowed roles
 */
export const requireRole = allowedRoles => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'You must be logged in to access this resource.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn(
        `Access denied for user ${req.user.email} (${req.user.role}). Required roles: ${allowedRoles.join(', ')}`
      );
      return res.status(403).json({
        error: 'Access denied',
        message: `This action requires one of the following roles: ${allowedRoles.join(', ')}`,
      });
    }

    logger.debug(
      `Role authorization passed for user ${req.user.email} (${req.user.role})`
    );
    next();
  };
};

/**
 * Middleware to check if user can access their own resources or is admin
 * @param {string} userIdParam - The parameter name containing the user ID (default: 'id')
 */
export const requireSelfOrAdmin = (userIdParam = 'id') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'You must be logged in to access this resource.',
      });
    }

    const targetUserId = parseInt(req.params[userIdParam]);

    // Allow if user is admin or accessing their own resource
    if (req.user.role === 'admin' || req.user.id === targetUserId) {
      logger.debug(
        `Access granted for user ${req.user.email} to access resource for user ID ${targetUserId}`
      );
      next();
    } else {
      logger.warn(
        `Access denied for user ${req.user.email} trying to access resource for user ID ${targetUserId}`
      );
      res.status(403).json({
        error: 'Access denied',
        message:
          'You can only access your own resources or must be an administrator.',
      });
    }
  };
};
