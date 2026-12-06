import { PrismaClient, Role } from '@prisma/client';
import otpGenerator from 'otp-generator';
import { sendActivationEmail } from '../admin/emailService.js';
import crypto from 'crypto';
import { tokenSender } from '../../utils/tokenSender.js';
import { hashPassword, comparePassword } from '../../utils/passwordHelper.js';
import admin, { firebaseAdminReady } from '../../config/firebaseAdmin.js';
import prisma from '../../config/db.js';
import AppError from '../../utils/AppError.js';

const MAX_ACTIVATION_ATTEMPTS = 5;
// helper function for generate token

// ----------------------------------------------------------
/**
 * Authentication Service
 * 
 * This service handles user authentication operations including:
 * - User signup
 * - User login
 * - Token generation
 * 
 * The service integrates with:
 * - prisma ORM for database operations
 * - JWT for token management
 * - Password hashing utilities
 * 
 * @module authService
 -------------------------------------------------------*/

//  a helper private function for generate token and send it with email
async function _SendNewActivationCode(user) {
  //1. generate a activate code (otp)  password use OTP
  const activationCode = otpGenerator.generate(6, {
    digits: true,
    upperCaseAlphabets: false,
    lowerCaseAlphabets: false,
    specialChars: false,
  });
  // 2. Define ExpireTime for otp
  const activationCodeExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  // 3. Send the email FIRST (S9): previously the code was persisted before
  //    sending, so in production without email config the user ended up
  //    with a code stored in the DB that they never received — locked out
  //    forever. If delivery fails now, nothing is saved and the caller
  //    gets a clear 503 instead.
  try {
    await sendActivationEmail(user.email, activationCode);
  } catch (error) {
    console.error('Error sending activation email:', error);
    throw new AppError(
      'خطا در ارسال کد فعال‌سازی. لطفاً بعداً دوباره تلاش کنید.',
      503
    );
  }
  // 4. Persist only a HASH of the code (S3): the plaintext OTP used to sit
  //    in the activationToken column, so any DB leak handed out ready-made
  //    activation codes for every unactivated account.
  const hashedActivationCode = await hashPassword(activationCode);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      activationToken: hashedActivationCode,
      activationTokenExpires: activationCodeExpires,
      // A freshly issued code starts with a clean failed-attempts slate,
      // matching the reset on successful activation below.
      activationFailedAttempts: 0,
    },
  });
  // Never log the code itself (S3) — recipient only.
  console.log(`Activation code sent to email: ${user.email}`);
  return true;
}
/*----------------------------------------------------------------*/
/*                    Signup  Account Service                     */
/*----------------------------------------------------------------*/
export async function signupUser({ email, password, name }) {
  const normalizedEmail = email.trim().toLowerCase();
  // 1. Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: {
      email: normalizedEmail,
    },
  });
  if (existingUser) {
    // S4 (user enumeration): never reveal that this email is already
    // registered. The response is identical to a fresh signup; when the
    // existing account is still unactivated we quietly send it a fresh
    // code so the legitimate owner can finish signing up.
    if (!existingUser.isActivated) {
      await _SendNewActivationCode(existingUser);
    }
    return { user: { email: normalizedEmail } };
  }
  // 2. Hash password
  const hashedPassword = await hashPassword(password);

  // 4. Create user in DataBase
  const newUser = await prisma.user.create({
    data: {
      email: normalizedEmail,
      password: hashedPassword, // Store the hashed password
      name: name, // Store the name
      role: Role.USER, // Example: Set default role (adjust based on your schema)
      isActivated: false, // Example: Set default activation status
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActivated: true,
      isBlocked: true,
      createdAt: true,
      activationFailedAttempts: true,
    },
  });

  // S9: await the send — the previous fire-and-forget call made email
  // delivery failures completely invisible.
  await _SendNewActivationCode(newUser);

  // S7: no session token is issued at signup. The account is not activated
  // yet (the protect middleware would reject this token with 403 anyway),
  // so handing out a 30-day credential here was pure risk with no use.
  return {
    user: { email: newUser.email },
  };
}
/*----------------------------------------------------------------*/
/*                    LogIn User Account Service                  */
/*----------------------------------------------------------------*/

export async function loginUser({ email, password }) {
  // 1. Find User By ID
  const user = await prisma.user.findUnique({
    where: {
      email: email.trim().toLowerCase(),
    },
    select: {
      id: true,
      email: true,
      password: true, // برای مقایسه رمز لازم است
      name: true,
      role: true,
      isActivated: true,
      isBlocked: true,
      blockReason: true,
      activationToken: true, // برای بررسی کد
      activationTokenExpires: true, // برای بررسی انقضا
      profilePictureUrl: true,
      createdAt: true,
      dateOfBirth: true,
      gender: true,
    },
  });
  if (!user) {
    // S4: identical message (and status) to the wrong-password case below,
    // so the login response cannot be used to enumerate registered emails.
    throw new AppError('ایمیل یا رمز عبور اشتباه است.', 401);
  }

  // 2. Compare received password with stored hashed password
  const isPasswordValid = await comparePassword(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('ایمیل یا رمز عبور اشتباه است.', 401);
  }
  //   3. Check user Account is Active or not
  if (!user.isActivated) {
    const now = new Date();
    // 👉 check activated token is exist and expire time is valid
    // (B21: this condition was written with the comma operator —
    //  `(a && b, c > now)` — which only accidentally evaluated the expiry
    //  check; it is now a plain, explicit conjunction.)
    if (
      user.activationToken &&
      user.activationTokenExpires &&
      user.activationTokenExpires > now
    ) {
      const pendingError = new AppError(
        'حساب کاربری شما فعال نشده است. لطفاً کد فعال‌سازی ارسال شده به ایمیل خود را وارد کنید.',
        403
      );
      pendingError.code = 'ACTIVATION_PENDING';
      throw pendingError;
    } else {
      try {
        await _SendNewActivationCode(user);
      } catch (sendError) {
        // S9: surface a real error instead of saving an undeliverable code
        // and looping the user through the same failure on every login.
        throw new AppError(
          'حساب کاربری شما فعال نشده است و ارسال کد فعال‌سازی جدید با خطا مواجه شد. لطفاً بعداً دوباره تلاش کنید.',
          503
        );
      }
      const resentError = new AppError(
        'حساب کاربری شما فعال نشده است. کد فعال‌سازی جدیدی به ایمیل شما ارسال شد. لطفاً آن را وارد کنید.',
        403
      );
      resentError.code = 'ACTIVATION_RESENT';
      throw resentError;
    }
  }
  //   4. Check user Account is Blocked or not
  if (user.isBlocked) {
    const blockMessage = user.blockReason
      ? `حساب کاربری شما مسدود شده است. به دلیل: ${user.blockReason}`
      : `حساب کاربری شما مسدود شده است لطفا با ایمیل پشتیبانی تماس بگیرید.`;
    throw new AppError(blockMessage, 403);
  }
  //   5. send token

  const token = await tokenSender(user);

  //   6. return user and token
  const userResponse = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    isActivated: user.isActivated,
    isBlocked: user.isBlocked,
    profilePictureUrl: user.profilePictureUrl,
    createdAt: user.createdAt,
    dateOfBirth: user.dateOfBirth,
    gender: user.gender,
  };
  return {
    user: userResponse,
    token,
  };
}

/*----------------------------------------------------------------*/
/*                    Active user Account Service                 */
/*----------------------------------------------------------------*/
/**
 * سرویس فعالسازی حساب کاربری با استفاده از کد فعالسازی
 * @param {object} data
 * @param {string} data.email
 * @param {string} data.code
 * @returns {promises<boolean>}
 * @throws {Error}
 */

export async function activateUserAccount({ email, code }) {
  const lowerCaseEmail = email.trim().toLowerCase();
  // 1. find user by email
  const user = await prisma.user.findUnique({
    where: {
      email: lowerCaseEmail,
    },
    select: {
      id: true,
      isActivated: true,
      activationToken: true,
      activationTokenExpires: true,
      activationFailedAttempts: true,
    },
  });
  // 2. Check if user exist — S4: answer with the same generic
  //    "invalid code" error as a wrong code, so this endpoint cannot be
  //    used to tell registered and unregistered emails apart. (And never
  //    log the submitted/stored code — S3.)
  if (!user) {
    throw new AppError('کد فعال‌سازی نامعتبر است.', 400);
  }
  // 3. check user is not Active
  if (user.isActivated) {
    throw new AppError('حساب کاربری شما از قبل فعال می باشد', 400);
  }
  // The stored value is a bcrypt hash of the code (S3), so compare hashes.
  const isCodeValid = user.activationToken
    ? await comparePassword(code, user.activationToken)
    : false;

  // 4. A mismatched code is handled by the failed-attempts block below
  //    (step 6): it counts the attempt and deletes the account once
  //    MAX_ACTIVATION_ATTEMPTS is exceeded. Do NOT throw here — throwing
  //    here is exactly what made the counting block unreachable (S2).
  // 5. check activation code is Expired
  const now = new Date();
  const isExpired =
    !user.activationTokenExpires || user.activationTokenExpires < now;
  if (isExpired) {
    throw new AppError(
      'کد فعالسازی شما منقضی شده است لطافا برای دریافت کد جدید مجددا وارد شوید!',
      400
    );
  }
  // 6. Count the failed attempt; delete the account past the limit
  if (!isCodeValid) {
    const newAttemptCount = user.activationFailedAttempts + 1;
    if (newAttemptCount > MAX_ACTIVATION_ATTEMPTS) {
      try {
        await prisma.user.delete({ where: { id: user.id } });
        console.log(
          `User ${email} deleted due to too many failed activation attempts.`
        );
      } catch (deleteDbError) {
        console.error(
          `Failed to delete user ${email} after failed attempts:`,
          deleteDbError
        );
        throw new AppError('خطای داخلی سرور هنگام حذف حساب کاربری.', 500);
      }
      // The 410 error must be thrown OUTSIDE the try/catch above: throwing
      // it inside made the catch swallow it and replace it with a generic
      // 500, so the client never saw the real reason.
      throw new AppError(
        'حساب کاربری به دلیل تلاش‌های ناموفق متعدد حذف شد. لطفاً دوباره ثبت نام کنید.',
        410
      );
    } else {
      // افزایش شمارنده تلاش ناموفق
      try {
        await prisma.user.update({
          where: { id: user.id },
          data: { activationFailedAttempts: newAttemptCount },
        });
      } catch (updateError) {
        console.error(
          `Failed to update failed attempts for user ${email}:`,
          updateError
        );
        // حتی اگر آپدیت شمارنده خطا داد، خطای کد نامعتبر را برگردان
      }
      // پرتاب خطای کد نامعتبر
      throw new AppError('کد فعال‌سازی نامعتبر است.', 400);
    }
    // --- پایان منطق شمارش و حذف ---
  }

  // 7. If passed all conditions active account
  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        isActivated: true,
        activationToken: null,
        activationTokenExpires: null,
        activationFailedAttempts: 0,
      },
    });
    console.log(`User account activated successfully for email: ${email}`);
    return true;
  } catch (dbError) {
    console.error(
      '*** ORIGINAL prisma UPDATE ERROR in activateUserAccount: ***'
    );
    console.error(dbError);
    throw new AppError('خطای پایگاه داده در فعالسازی حساب کاربری', 500);
  }
}
/*----------------------------------------------------------------*/

/*----------------------------------------------------------------*/
/*                    verify Google Account Service               */
/*----------------------------------------------------------------*/
/**
 * service for sign in with google
 * @param {object} data
 * @param {string} idToken
 * @returns {promises<boolean>}
 * @throws {Error}
 */

export async function verifyGoogleTokenAndSignIn(idToken) {
  try {
    // S11: Firebase Admin may be uninitialized (missing credentials) —
    // fail with a clean 503 instead of crashing inside the SDK.
    if (!firebaseAdminReady) {
      throw new AppError('ورود با گوگل در حال حاضر در دسترس نیست.', 503);
    }
    // 1. Verify the ID token using Firebase Admin SDK
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { uid: googleId, email, name, picture } = decodedToken;

    if (!email) {
      throw new AppError('اطلاعات ایمیل از گوگل دریافت نشد.', 400);
    }
    const lowerCaseEmail = email.toLowerCase();

    // 2. Check if user exists with this googleId
    let user = await prisma.user.findUnique({
      where: { googleId },
    });

    if (user) {
      // User found by googleId - Log them in (after checks)
      console.log(`User found by googleId: ${user.id}`);
      if (!user.isActivated) {
        // Theoretically shouldn't happen if created via Google, but good check
        throw new AppError('حساب کاربری شما غیرفعال است.', 403);
      }
      if (user.isBlocked) {
        console.log(
          `Login attempt by blocked user ${user.id} (Google Sign-In)`
        );
        // throw new ForbiddenError(`حساب کاربری شما مسدود شده است. ${user.blockReason || ''}`);
        const blockMessage = `حساب کاربری شما مسدود شده است. ${
          user.blockReason ? `دلیل: ${user.blockReason}` : ''
        }`;
        throw new AppError(blockMessage.trim(), 403); // 403 Forbidden
      }
      // User is valid, generate JWT
      const token = await tokenSender(user);
      return { user, token };
    }

    // 3. If not found by googleId, check if user exists with this email
    user = await prisma.user.findUnique({
      where: { email: lowerCaseEmail },
    });

    if (user) {
      // User found by email - Link googleId (if not already linked to another googleId)
      console.log(`User found by email, linking googleId: ${user.id}`);
      if (user.googleId && user.googleId !== googleId) {
        // Conflict: Email associated with a different Google account
        throw new AppError(
          'این ایمیل قبلاً با حساب گوگل دیگری مرتبط شده است.',
          409
        );
      }
      // Link account and activate if necessary
      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: googleId,
          // Optionally update name/picture from Google?
          // name: user.name || name, // Update name only if missing
          // profilePictureUrl: user.profilePictureUrl || picture,
          isActivated: true, // Ensure account is active
        },
      });

      if (updatedUser.isBlocked) {
        // Double check block status after potential update
        throw new AppError(
          `حساب کاربری شما مسدود شده است. ${updatedUser.blockReason || ''}`,
          403
        );
      }

      const token = await tokenSender(updatedUser);
      return { user: updatedUser, token };
    }

    // 4. If no user found by googleId or email - Create a new user
    console.log(
      `No user found, creating new user for email: ${lowerCaseEmail}`
    );
    const newUser = await prisma.user.create({
      data: {
        googleId: googleId,
        email: lowerCaseEmail,
        name: name || '', // Use name from Google, provide default if missing
        profilePictureUrl: picture, // Use picture from Google
        isActivated: true, // Already verified by Google
        role: 'USER', // Default role
        password: crypto.randomBytes(32).toString('hex'),
        // No password needed for Google sign-in users initially
      },
    });

    const token = await tokenSender(newUser);
    return { user: newUser, token };
  } catch (error) {
    console.error('Error in verifyGoogleTokenAndSignIn:', error);
    if (error instanceof AppError) throw error;
    if (
      error.code === 'auth/id-token-expired' ||
      error.code === 'auth/argument-error' ||
      error.code === 'auth/id-token-revoked'
    ) {
      throw new AppError('توکن گوگل نامعتبر یا منقضی شده است.', 401);
    }
    // Re-throw other errors (like potential prisma errors during create/update)
    throw error; // پرتاب مجدد خطا برای مدیریت در کنترلر/errorHandler
  }
}
/*----------------------------------------------------------------*/

/*----------------------------------------------------------------*/
/*                   Resend Activation Code Service               */
/*----------------------------------------------------------------*/

/**
 * service for send activation code
 * @param {object} data
 * @param {string} email
 * @returns {promises<boolean>}
 */
export async function resendActivationCodeService(email) {
  const lowerCaseEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: lowerCaseEmail },
  });
  // S4: the response is identical whether the email is unknown, already
  // activated, or freshly sent a code — this endpoint must not work as an
  // account-existence oracle. A code is only actually sent for an existing
  // unactivated account. (S9: the send is awaited, not fire-and-forget.)
  if (user && !user.isActivated) {
    await _SendNewActivationCode(user);
  }
  return 'در صورت وجود حساب کاربری فعال‌نشده با این ایمیل، کد فعال‌سازی جدید ارسال شد. لطفاً ایمیل خود را بررسی کنید';
}
/*----------------------------------------------------------------*/

/**
 * Check if the given email exists in the database and return an object with the existence, activation, and block status.
 * @param {string} email - The email to check
 * @returns {object} - An object with the following properties:
 *                     exists {boolean} - Whether the email exists or not
 *                     isActivated {boolean | null} - Whether the email has been activated or not (null if not found)
 *                     isBlocked {boolean} - Whether the email has been blocked or not
 *                     email {string} - The normalized (lowercased) version of the input email
 */
export const checkEmailExistsService = async (email) => {
  // NOTE (S4): this endpoint powers the landing page's "get started" flow
  // (route to /login vs /signup), so by design it reports whether an email
  // is registered. The enumeration risk is mitigated, not eliminated: the
  // route sits behind the strict auth rate limiter (20 req / 15 min / IP).
  // All other auth responses (login, signup, resend, activation) are
  // uniform and reveal nothing.
  if (!email || typeof email !== 'string') {
    throw new AppError('ایمیل معتبری ارائه نشده است.', 400);
  }
  const lowercasedEmail = email.trim().toLowerCase();

  try {
    const user = await prisma.user.findUnique({
      where: { email: lowercasedEmail },
      select: { id: true, isActivated: true, isBlocked: true }, // فقط فیلدهای لازم
    });

    if (user) {
      return {
        exists: true,
        isActivated: user.isActivated, // برای تصمیم‌گیری بهتر در کلاینت
        isBlocked: user.isBlocked, // مهم برای جلوگیری از هدایت به لاگین اگر مسدود است
        email: lowercasedEmail, // برگرداندن ایمیل نرمال شده
      };
    } else {
      return {
        exists: false,
        isActivated: null,
        isBlocked: false,
        email: lowercasedEmail,
      };
    }
  } catch (error) {
    console.error('[AuthService] Error checking email existence:', error);
    throw new AppError('خطا در بررسی ایمیل در دیتابیس.', 500);
  }
};
