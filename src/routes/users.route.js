import express from 'express';
import {
  fetchAllUsers,
  fetchUserById,
  updateUserById,
  deleteUserById,
} from '#controllers/users.controller.js';
import { 
  authenticateToken, 
  requireRole,
  requireSelfOrAdmin 
} from '../middlewares/auth.middleware.js';

const router = express.Router();

/**
 * @route   GET /api/users
 * @desc    Get all users
 * @access  Admin only
 */
router.get('/', 
  authenticateToken, 
  requireRole(['admin']), 
  fetchAllUsers
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Authenticated users (own profile) or Admin (any profile)
 */
router.get('/:id', 
  authenticateToken, 
  requireSelfOrAdmin(), 
  fetchUserById
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user by ID
 * @access  Authenticated users (own profile) or Admin (any profile)
 * @note    Only admin can change roles
 */
router.put('/:id', 
  authenticateToken, 
  updateUserById
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user by ID
 * @access  Admin only
 * @note    Cannot delete own account
 */
router.delete('/:id', 
  authenticateToken, 
  requireRole(['admin']), 
  deleteUserById
);

export default router;