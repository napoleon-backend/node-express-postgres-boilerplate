import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { validate } from '../../../middleware/validate.js';
import * as userValidation from '../validators/user.validator.js';
import { protect } from '../../authentication/auth.middleware.js';
import { authLimiter } from '../../../middleware/rateLimiter.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  new ApiResponse(200, { timestamp: new Date().toISOString() }, 'Service is healthy').send(res);
});

// Auth routes
router.post(
  '/register',
  authLimiter,
  validate(userValidation.registerSchema),
  userController.register,
);
router.post(
  '/login',
  authLimiter,
  validate(userValidation.loginSchema),
  userController.login,
);
router.post(
  '/reactivate',
  authLimiter,
  validate(userValidation.reactivateSchema),
  userController.reactivateAccount,
);
router.post('/logout', userController.logout);

// User profile routes (Note: Protect these with auth middleware in real app)
router.get('/me', protect, userController.getProfile);
router.patch(
  '/update-me',
  protect,
  validate(userValidation.updateProfileSchema),
  userController.updateProfile,
);
router.delete('/deactivate-me', protect, userController.deactivateMe);

export default router;
