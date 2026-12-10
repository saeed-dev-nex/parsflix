import logger from '../utils/logger.js';
// server/src/middlewares/errorMiddleware.js
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Operational client errors (401 guest check, 404, validation...) are
  // expected traffic, not failures — one warn line, no stack flood.
  if (err.isOperational && err.statusCode < 500) {
    logger.warn(
      `${req.method} ${req.originalUrl} -> ${err.statusCode} ${err.message}`
    );
  } else {
    logger.error('ERROR caught by errorHandler:', err);
  }

  // B25: framework-level errors get clean, API-shaped responses — the raw
  // body-parser 413 used to leak its internals (expected/limit/type).
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      status: 'fail',
      message: 'حجم داده ارسالی بیش از حد مجاز است.',
    });
  }
  if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({
      status: 'fail',
      message: 'داده ارسالی معتبر نیست.',
    });
  }
  // Multer errors (e.g. LIMIT_FILE_SIZE from the S5 upload cap) are client
  // errors, not 500s.
  if (err.name === 'MulterError') {
    const statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(statusCode).json({
      status: 'fail',
      message:
        err.code === 'LIMIT_FILE_SIZE'
          ? 'حجم فایل بیش از حد مجاز (۵ مگابایت) است.'
          : 'خطا در آپلود فایل.',
    });
  }

  // Prisma unique-constraint races (two parallel creates of the same
  // genre/person/tag) used to surface as unhandled 500s. They are client
  // conflicts; a missing record on update/delete is a 404.
  if (err.code === 'P2002') {
    return res.status(409).json({
      status: 'fail',
      message: 'رکوردی با این مشخصات از قبل وجود دارد.',
    });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({
      status: 'fail',
      message: 'رکورد مورد نظر یافت نشد.',
    });
  }

  // S12: even in development the response no longer embeds the raw error
  // object or stack trace — message + code only. (The full error is still
  // logged server-side above.)
  if (process.env.NODE_ENV === 'development') {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      code: err.code,
    });
  }

  // بررسی کدهای خطای عملیاتی شناخته شده (قبل از isOperational یا به جای آن)
  const knownOperationalCodes = [
    'ACTIVATION_PENDING',
    'ACTIVATION_RESENT' /*, کدهای دیگر...*/,
  ];
  if (knownOperationalCodes.includes(err.code)) {
    // برای این کدها، کد وضعیت مناسب (مثلاً 401 یا 403) و جزئیات را بفرست
    return res.status(err.statusCode || 401).json({
      // کد وضعیت را 401 یا 403 بگذارید
      status: 'fail', // یا status مناسب دیگر
      message: err.message,
      code: err.code,
    });
  }

  // اگر از کلاس خطای سفارشی استفاده می‌کنید، این شرط را نگه دارید
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      code: err.code,
    });
  }

  // در غیر این صورت، خطای برنامه‌نویسی یا ناشناخته است
  logger.error('PROGRAMMING OR UNKNOWN ERROR 💥', err);
  return res.status(500).json({
    status: 'error',
    message: 'مشکلی در سرور رخ داده است!',
  });
};
export default errorHandler;
