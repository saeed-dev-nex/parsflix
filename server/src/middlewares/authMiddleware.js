import jwt from "jsonwebtoken";
import { verifyToken } from "../utils/jwtHelper.js";
import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import logger from '../utils/logger.js';

export const protect = async (req, res, next) => {
  let token;
  try {
    // 1. Reade token from http-only cookie
    if (req.cookies && req.cookies.authToken) {
      token = req.cookies.authToken;
    }
    // 2. if no Exists Token
    if (!token) {
      return next(
        new AppError("کاربر احراز هویت نشده است لطفا وارد شوید.", 401)
      );
    }
    // 3. Verify Token
    const decodedPayload = verifyToken(token);
    // 4. If token is invalid, return 401 Unauthorized
    if (!decodedPayload || !decodedPayload.userId) {
      // return next(new Error(401,'Invalid token'))
      return next(new AppError("توکن نامعتبر یا منقضی شده است.", 401));
    }
    // 5. find user by id
    const currentUser = await prisma.user.findUnique({
      where: {
        id: decodedPayload.userId,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        profilePictureUrl: true,
        isActivated: true,
        isBlocked: true,
        blockReason: true,
        tokenVersion: true,
        createdAt: true,
        dateOfBirth: true,
        gender: true,
      },
    });
    // 6. if user not fount by this ID Like Remove USER return 401 Unauthorized
    if (!currentUser) {
      // return next(new AppError('کاربری که این توکن به آن تعلق دارد دیگر وجود ندارد.', 401));
      // پاک کردن کوکی نامعتبر در سمت کلاینت (اختیاری ولی خوب)
      res.clearCookie("authToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });
      return next(
        new AppError("کاربری که این توکن به آن تعلق دارد دیگر وجود ندارد.", 401)
      );
    }
    // 6b. Session revocation: the token carries the tokenVersion from
    // issue time. Logout, password reset and admin block bump the row's
    // version, which invalidates every previously issued token here.
    if ((decodedPayload.tokenVersion ?? 0) !== (currentUser.tokenVersion ?? 0)) {
      return next(
        new AppError("نشست شما منقضی شده است. لطفاً دوباره وارد شوید.", 401)
      );
    }
    // 7. if user not found, return 403 Unauthorized
    if (!currentUser.isActivated) {
      return next(new AppError("حساب کاربری شما فعال نشده است.", 403));
    }
    // 8. if user is blocked, return 403 Unauthorized
    if (currentUser.isBlocked) {
      const blockMessage = currentUser.blockReason
        ? `حساب کاربری بلاک شده است. دلیل: ${currentUser.blockReason}`
        : `حساب کاربری بلاک شده است.`;
      return next(new AppError(blockMessage, 403));
    }

    // 9. Attach user to request object
    req.user = currentUser;
    // 10. Proceed to next middleware or route handler
    next();
  } catch (error) {
    logger.error(
      "--- Error caught in protect middleware catch block: ---",
      error.name,
      error.message
    );

    if (error instanceof jwt.JsonWebTokenError) {
      return next(new AppError("توکن ارائه شده معتبر نیست.", 401));
    }
    if (error instanceof jwt.TokenExpiredError) {
      return next(
        new AppError("نشست شما منقضی شده است. لطفاً دوباره وارد شوید.", 401)
      );
    }
    // ارسال به error handler عمومی برای خطاهای دیگر
    // next(new AppError('خطای داخلی در فرآیند احراز هویت.', 500));
    next(error); // ارسال خطای اصلی به error handler
  }
};

// Optional auth: attaches req.user when a valid session cookie exists,
// otherwise continues as a guest (never rejects). Used by endpoints that
// are public but personalize when logged in (e.g. rating summaries).
export const optionalAuth = async (req, res, next) => {
  const token = req.cookies?.authToken;
  if (!token) return next();
  try {
    const decodedPayload = verifyToken(token);
    if (!decodedPayload?.userId) return next();
    const currentUser = await prisma.user.findUnique({
      where: { id: decodedPayload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActivated: true,
        isBlocked: true,
        tokenVersion: true,
      },
    });
    if (
      currentUser &&
      currentUser.isActivated &&
      !currentUser.isBlocked &&
      (decodedPayload.tokenVersion ?? 0) === (currentUser.tokenVersion ?? 0)
    ) {
      req.user = currentUser;
    }
  } catch {
    // Invalid/expired token on a public route: proceed as guest.
  }
  next();
};

// تابع restrictTo بدون تغییر (اگر نیاز دارید)
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError("شما اجازه دسترسی به این عملیات را ندارید.", 403)
      );
    }

    next();
  };
};
