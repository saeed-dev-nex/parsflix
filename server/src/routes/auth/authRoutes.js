// server/src/routes/authRoutes.js
import express from 'express';
// controllers
import {
  signupController,
  loginController,
  logoutController,
  getMeController,
  activateAccountController,
  resendActivationController,
  googleSignInController,
  checkEmailController,
} from '../../controllers/auth/authController.js';
// Middlewares
import { protect } from '../../middlewares/authMiddleware.js';
import {
  authRateLimiter,
  strictAuthRateLimiter,
} from '../../middlewares/rateLimitMiddleware.js';
// Validation
import { validate } from '../../middlewares/validationMiddleware.js';
import {
  signupSchema,
  loginSchema,
  activationSchema,
  resendActivationSchema,
  checkEmailSchema,
} from '../../validations/authValidation.js';

// Routes
const router = express.Router();

// Rate limiting (S2): a general ceiling on all auth routes, plus a
// stricter per-IP limit on the credential/OTP endpoints below.
router.use(authRateLimiter);

// route for signup, login, logout, activate account, google sign in
router.post(
  '/signup',
  strictAuthRateLimiter,
  validate(signupSchema),
  signupController
);
router.post(
  '/login',
  strictAuthRateLimiter,
  validate(loginSchema),
  loginController
);
router.post(
  '/activate',
  strictAuthRateLimiter,
  validate(activationSchema),
  activateAccountController
);

// B7: resend-activation route — the controller and service existed but no
// route was registered, so the client's "resend code" flow always 404'd.
router.post(
  '/resend-activation-code',
  strictAuthRateLimiter,
  validate(resendActivationSchema),
  resendActivationController
);

// No need to validate logoutSchema
router.post('/logout', logoutController);

router.post('/google', strictAuthRateLimiter, googleSignInController);

// route for get current user profile data
router.get('/me', protect, getMeController);
router.post(
  '/check-email',
  strictAuthRateLimiter,
  validate(checkEmailSchema),
  checkEmailController
);

export default router;
