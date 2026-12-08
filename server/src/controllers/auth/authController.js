import {
  activateUserAccount,
  loginUser,
  resendActivationCodeService,
  signupUser,
  verifyGoogleTokenAndSignIn,
  checkEmailExistsService,
  requestPasswordReset,
  resetPassword,
  logoutUser,
} from '../../services/auth/authService.js';
import AppError from '../../utils/AppError.js';

function calculateMaxAge(expiresIn) {
  // 1. if no ExpiresDate Return 1 Day
  if (!expiresIn) return 24 * 60 * 60 * 1000;
  // Get the last character (unit) from expiresIn string and convert to lowercase
  const unit = expiresIn.slice(-1).toLowerCase();
  // Extract the numeric value by removing the last character and parse to integer
  const value = parseInt(expiresIn.slice(0, -1), 10);
  if (unit === 'd') {
    return value * 24 * 60 * 60 * 1000; //Day In ms
  }
  if (unit === 'h') {
    return value * 60 * 60 * 1000; //Hour In ms
  }
  return 7 * 24 * 60 * 60 * 1000; //Default Expire time  = 7 Day
}

const cookieOptions = {
  httpOnly: true, // Prevents JavaScript access to the cookie
  secure: process.env.NODE_ENV === 'production', //for https
  sameSite: 'strict', // protect from CSRF
  path: '/', //for all path
  maxAge: calculateMaxAge(process.env.JWT_EXPIRES_IN), //max age of cookie
};

/* ************************************************** */
/*              User Register Controller              */
/* ************************************************** */
export async function signupController(req, res, next) {
  // B20: the try/catch used to sit AFTER the await and the response, so it
  // could never catch anything. The whole handler is wrapped now.
  try {
    // S7: signup no longer sets a session cookie — the account must be
    // activated first, then the user logs in.
    const { user } = await signupUser(req.body);
    res.status(201).json({
      status: 'success',
      message:
        'ثبت نام با موفقیت انجام شد. لطفا ایمیل خود را برای فعال سازی بررسی کنید.', // پیام برای فعال سازی
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}
/****************************************************/

/****************************************************/
/*               User Login Controller              */
/****************************************************/
export async function loginController(req, res, next) {
  try {
    // 1. get user data from req.body and verification
    const { user, token } = await loginUser(req.body);
    // 2. set Response Cookie
    res.cookie('authToken', token, cookieOptions);
    res.status(200).json({
      status: 'success',
      message: 'ورود با موفقیت انجام شد',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}
/****************************************************/

/****************************************************/
/*                Logout User Controller            */
/****************************************************/

export async function logoutController(req, res, next) {
  try {
    // Revoke the session server-side (tokenVersion bump) so the token in
    // this cookie cannot be replayed after logout.
    await logoutUser(req.cookies?.authToken);
    // Clear cookie with the same options (except maxAge/expires)
    res.clearCookie('authToken', {
      httpOnly: cookieOptions.httpOnly,
      secure: cookieOptions.secure,
      sameSite: cookieOptions.sameSite,
      path: cookieOptions.path,
    });

    res
      .status(200)
      .json({ status: 'success', message: 'خروج با موفقیت انجام شد.' });
  } catch (error) {
    next(error);
  }
}
/****************************************************/

/****************************************************/
/* Activate User Account Controller        */
/****************************************************/
export async function activateAccountController(req, res, next) {
  try {
    // Assume authentication middleware (which we will build later) has placed the user in req.user
    const { email, code } = req.body;
    // Never log the submitted activation code (S3).

    await activateUserAccount({ email, code });
    res.status(200).json({
      status: 'success',
      message: 'حساب کاربری شما با موفقیت فعال شد.',
    });
  } catch (error) {
    next(error);
  }
}

/****************************************************/
/* get User Data from Cookie Controller       */
/****************************************************/
export async function getMeController(req, res, next) {
  try {
    // req.user is set by protect middleware
    const user = req.user;

    // This extra check is usually not necessary because protect Middleware has already done it,
    // but it can remain for extra safety.
    if (!user) {
      return next(new AppError('خطای غیرمنتظره: اطلاعات کاربر یافت نشد.', 401));
    }

    // Return only necessary and secure user information
    // No need to select again since protect middleware already did it
    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          isActivated: user.isActivated,
          profilePictureUrl: user.profilePictureUrl,
          createdAt: user.createdAt,
          dateOfBirth: user.dateOfBirth,
          gender: user.gender,
          // Avoid sending sensitive fields like isBlocked, blockReason in
          // the response unless necessary
        },
      },
    });
  } catch (error) {
    next(error);
  }
}
/****************************************************/
/*          Resend Activation Controller            */
/****************************************************/
// B7: this controller existed but was never exported or registered in
// authRoutes, so the client's resend request always 404'd.
export async function resendActivationController(req, res, next) {
  try {
    const { email } = req.body;
    const message = await resendActivationCodeService(email);
    res.status(200).json({
      status: 'success',
      message,
    });
  } catch (error) {
    next(error);
  }
}

/****************************************************/
/*       Google Sign-In Controller                  */
/****************************************************/
export async function googleSignInController(req, res, next) {
  try {
    const { idToken } = req.body; // دریافت توکن از کلاینت

    if (!idToken) {
      return next(new AppError('توکن گوگل ارائه نشده است.', 400));
    }

    // فراخوانی سرویس برای اعتبارسنجی توکن و ورود/ثبت‌نام کاربر
    const { user, token } = await verifyGoogleTokenAndSignIn(idToken);

    // تنظیم کوکی http-only برای JWT — از همان cookieOptions مشترک ماژول
    // استفاده می‌شود تا sameSite/secure بین همه مسیرهای صدور کوکی یکی
    // باشد (قبلاً اینجا 'lax' و بقیه جاها 'strict' بود).
    res.cookie('authToken', token, cookieOptions);

    // آماده‌سازی پاسخ - حذف فیلدهای حساس
    const userResponse = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActivated: user.isActivated,
      profilePictureUrl: user.profilePictureUrl,
      createdAt: user.createdAt,
    };

    // ارسال پاسخ موفقیت آمیز
    res.status(200).json({
      status: 'success',
      message: 'ورود با گوگل موفقیت آمیز بود.',
      data: {
        user: userResponse,
      },
    });
  } catch (error) {
    // ارسال خطا به error handler
    next(error);
  }
}

/**
 * کنترلر درخواست بازیابی رمز عبور — پاسخ همیشه عمومی است تا وجود یا
 * عدم وجود حساب فاش نشود.
 */
export async function forgotPasswordController(req, res, next) {
  try {
    const message = await requestPasswordReset(req.body.email);
    res.status(200).json({ status: 'success', message });
  } catch (error) {
    next(error);
  }
}

/**
 * کنترلر بازنشانی رمز عبور با توکن ایمیل‌شده.
 */
export async function resetPasswordController(req, res, next) {
  try {
    await resetPassword(req.params.token, req.body.password);
    res.status(200).json({
      status: 'success',
      message: 'رمز عبور با موفقیت تغییر کرد. لطفاً با رمز جدید وارد شوید.',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * کنترلر برای بررسی وجود ایمیل
 */
export async function checkEmailController(req, res, next) {
  try {
    const { email } = req.body; // ایمیل از بدنه درخواست خوانده می‌شود
    if (!email) {
      // در ولیدیشن هم چک می‌شود، اما اینجا هم یک بررسی اولیه خوب است
      return res
        .status(400)
        .json({ status: 'fail', message: 'ایمیل ارائه نشده است.' });
    }

    const result = await checkEmailExistsService(email);

    res.status(200).json({
      status: 'success',
      message: 'وضعیت ایمیل بررسی شد.',
      data: result, // شامل exists, isActivated, isBlocked, email
    });
  } catch (error) {
    next(error); // ارسال خطا به errorHandler
  }
}

