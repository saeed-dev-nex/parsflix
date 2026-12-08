import jwt from 'jsonwebtoken';
import 'dotenv/config'; // اطمینان از بارگذاری .env
import logger from './logger.js';

/**
 * یک توکن JWT می سازد
 * @param {object} payload - داده هایی که می خواهیم در توکن قرار دهیم (معمولا userId, role)
 * @returns {string} - توکن امضا شده
 */
export function generateToken(payload) {
  // خواندن مستقیم از process.env در داخل تابع
  const currentSecret = process.env.JWT_SECRET;
  const currentExpiresIn = process.env.JWT_EXPIRES_IN || '7d'; // مقدار پیش‌فرض (S7: از ۳۰ روز به ۷ روز کاهش یافت؛ توکن دزدیده‌شده پنجره سوءاستفاده کوتاه‌تری دارد)

  if (!currentSecret) {
    logger.error(
      'FATAL ERROR inside generateToken: JWT_SECRET is not defined.'
    );
    throw new Error('JWT Secret not configured properly.');
  }

  try {
    // استفاده مستقیم از متغیر محیطی
    const token = jwt.sign(payload, currentSecret, {
      expiresIn: currentExpiresIn,
      // Pin the algorithm so a token can never be verified under a
      // different alg than the one we sign with (alg-confusion defence).
      algorithm: 'HS256',
    });
    return token;
  } catch (error) {
    logger.error('Error generating JWT:', error);
    throw new Error('Could not generate token');
  }
}

/**
 * یک توکن JWT را اعتبارسنجی می کند
 * @param {string} token - توکن برای اعتبارسنجی
 * @returns {object} - payload توکن decode شده
 * @throws {Error | jwt.JsonWebTokenError | jwt.TokenExpiredError} - در صورت نامعتبر بودن توکن یا نبود سکرت
 */
export function verifyToken(token) {
  // خواندن مستقیم از process.env در داخل تابع
  const currentSecret = process.env.JWT_SECRET;

  if (!currentSecret) {
    logger.error('FATAL ERROR inside verifyToken: JWT_SECRET is not defined.');
    // پرتاب خطا به جای null برای مدیریت بهتر در protect
    throw new Error('JWT Secret not configured for verification.');
  }

  try {
    // استفاده مستقیم از متغیر محیطی
    const decoded = jwt.verify(token, currentSecret, {
      algorithms: ['HS256'],
    });
    return decoded; // برگرداندن payload
  } catch (error) {
    logger.error(
      'JWT Verification Error caught in verifyToken:',
      error.message
    );
    // پرتاب مجدد خطا برای مدیریت در protect
    throw error;
  }
}
