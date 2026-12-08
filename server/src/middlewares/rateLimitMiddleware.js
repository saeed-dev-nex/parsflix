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

// Global ceiling for the whole API: previously only /auth had any limit,
// so the public catalog endpoints could be scraped or hammered without
// bound. Generous enough for normal browsing (list + detail + images
// metadata), tight enough to blunt bulk abuse.
export const apiRateLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooManyRequestsBody,
});

// Stricter limiter for the unauthenticated public catalog/search
// endpoints: they run multi-column `contains` scans and were the one
// public surface with no per-IP budget beyond the global limiter.
export const publicSearchRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'تعداد درخواست‌های جستجو بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید.',
  },
});

// Short shared-cache headers for public GET responses so repeat
// homepage/list traffic can be served by browsers/CDNs instead of
// re-running catalog queries for every visitor.
export const publicCacheHeaders = (req, res, next) => {
  if (req.method === 'GET') {
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
  }
  next();
};
