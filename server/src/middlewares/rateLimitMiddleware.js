// server/src/middlewares/rateLimitMiddleware.js
import { rateLimit } from 'express-rate-limit';

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const tooManyRequestsBody = {
  status: 'error',
  message:
    'تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً چند دقیقه دیگر دوباره تلاش کنید.',
};

// Applied to every /auth route: a generous ceiling that only stops abuse.
export const authRateLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooManyRequestsBody,
});

// Stricter limit for the credential/OTP endpoints (signup, login,
// activate, google, check-email): slows down brute-force and credential
// stuffing per IP. The per-account activation lockout in
// activateUserAccount (MAX_ACTIVATION_ATTEMPTS) stays the primary OTP
// defence; this is the second, per-IP layer (S2).
export const strictAuthRateLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooManyRequestsBody,
});
