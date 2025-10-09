import { z } from 'zod';

/**
 * Schema for validating user ID parameter
 * Ensures the ID is a valid positive number
 */
export const userIdSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, 'ID must be a valid number')
    .transform(Number)
    .refine(val => val > 0, 'ID must be a positive number'),
});

/**
 * Schema for validating user update requests
 * Allows partial updates of user information
 */
export const updateUserSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Name must be at least 2 characters long')
      .max(255, 'Name cannot exceed 255 characters')
      .trim()
      .optional(),
    email: z
      .string()
      .email('Must be a valid email address')
      .max(255, 'Email cannot exceed 255 characters')
      .toLowerCase()
      .trim()
      .optional(),
    role: z
      .enum(['user', 'admin'], {
        errorMap: () => ({ message: 'Role must be either "user" or "admin"' }),
      })
      .optional(),
  })
  .refine(
    data => {
      // Ensure at least one field is provided for update
      return Object.keys(data).length > 0;
    },
    {
      message: 'At least one field must be provided for update',
    }
  );

/**
 * Schema for validating user creation (useful for admin endpoints)
 */
export const createUserSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters long')
    .max(255, 'Name cannot exceed 255 characters')
    .trim(),
  email: z
    .string()
    .email('Must be a valid email address')
    .max(255, 'Email cannot exceed 255 characters')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters long')
    .max(128, 'Password cannot exceed 128 characters'),
  role: z
    .enum(['user', 'admin'], {
      errorMap: () => ({ message: 'Role must be either "user" or "admin"' }),
    })
    .default('user'),
});

/**
 * Schema for query parameters in user listing
 */
export const userQuerySchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, 'Page must be a valid number')
    .transform(Number)
    .refine(val => val > 0, 'Page must be a positive number')
    .default('1'),
  limit: z
    .string()
    .regex(/^\d+$/, 'Limit must be a valid number')
    .transform(Number)
    .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100')
    .default('10'),
  role: z
    .enum(['user', 'admin'])
    .optional(),
  search: z
    .string()
    .max(255, 'Search term cannot exceed 255 characters')
    .trim()
    .optional(),
});