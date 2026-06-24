import jwt from 'jsonwebtoken';
import { findUserById } from '../users/services/user.service.js';
import asyncHandler from '../../utils/asyncHandler.js';

/**
 * Middleware to protect routes and ensure the user is authenticated
 */
export const protect = asyncHandler(async (req, res, next) => {
  // 1) Extract token from Authorization header
  let token;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ').at(1);
  }

  if (!token) {
    const error = new Error(
      'You are not logged in! Please log in to get access.',
    );
    error.statusCode = 401;
    throw error;
  }

  // 2) Verify the token
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // 3) Check if user still exists and is active
  const currentUser = await findUserById(decoded.id);

  if (!currentUser || !currentUser.isActive) {
    const error = new Error(
      'The user belonging to this token no longer exists or is inactive.',
    );
    error.statusCode = 401;
    throw error;
  }

  // Grant access and attach user to request object
  req.user = currentUser;
  next();
});
