const API_BASE_URL = (() => {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') {
    // Fail loudly instead of silently calling the visitor's own localhost.
    throw new Error(
      'NEXT_PUBLIC_API_BASE_URL is not set. The API base URL must be configured in production.'
    );
  }
  return 'http://localhost:5001/api/v1';
})();

/**
 * رابط پایه برای آپشن‌های apiGet که شامل پارامترهای کوئری می‌شود
 */
interface ApiGetOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>;
}

/**
 * شکل استاندارد پاسخ‌های API این پروژه (موفق و خطا).
 * T پیش‌فرض یک آبجکت با کلیدهای ناشناخته است؛ thunkها هنگام مصرف، data را
 * به تایپ دقیق خودشان cast می‌کنند.
 */
export interface ApiResponse<T = { [key: string]: unknown }> {
  status: string;
  message?: string;
  data?: T;
  code?: string;
}

/**
 * رابط پایه برای خطاهای API شامل جزئیات بیشتر
 */
export interface ApiError extends Error {
  status?: number; // کد وضعیت HTTP
  data?: unknown; // داده‌های اضافی از پاسخ خطا (مثل {status, message, code})
  code?: string; // کد خطای سفارشی (مثل ACTIVATION_PENDING)
}

interface ApiErrorBody {
  message?: string;
  code?: string;
}

function toErrorBody(parsed: unknown): ApiErrorBody {
  if (parsed && typeof parsed === 'object') {
    const body = parsed as { message?: unknown; code?: unknown };
    return {
      message: typeof body.message === 'string' ? body.message : undefined,
      code: typeof body.code === 'string' ? body.code : undefined,
    };
  }
  return {};
}

function buildApiError(
  status: number,
  body: ApiErrorBody,
  fallbackMessage: string
): ApiError {
  const error: ApiError = new Error(body.message || fallbackMessage);
  error.status = status;
  error.data = body;
  error.code = body.code;
  return error;
}

/**
 * تابع کمکی عمومی و پایه برای ارسال درخواست های fetch
 *
 * S13: این فایل قبلاً بدنه کامل همه پاسخ‌ها (از جمله داده کاربر و توکن‌ها)
 * را در کنسول مرورگر لاگ می‌کرد — در نسخه production هم. همه لاگ‌های
 * بدنه حذف شدند؛ خطاها فقط به صورت آبجکت تایپ‌شده به لایه بالاتر پرتاب
 * می‌شوند و آن لایه تصمیم می‌گیرد چه چیزی نمایش دهد.
 */
async function apiFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse> {
  const url = `${API_BASE_URL}${endpoint}`;

  // `options` may carry an AbortSignal (e.g. thunkAPI.signal from Redux
  // Toolkit thunks) — it is forwarded to fetch untouched so superseded
  // requests can be cancelled instead of resolving out of order.
  const response = await fetch(url, {
    credentials: 'include', // همیشه کوکی‌ها را بفرست
    ...options,
  });

  // بررسی پاسخ - اگر موفق نبود
  if (!response.ok) {
    let errorBody: ApiErrorBody = {};
    try {
      errorBody = toErrorBody(await response.json());
    } catch {
      errorBody = {
        message: response.statusText || `HTTP error! Status: ${response.status}`,
      };
    }
    throw buildApiError(
      response.status,
      errorBody,
      `خطای ناشناخته با کد وضعیت ${response.status}`
    );
  }

  // اگر پاسخ موفق بود اما محتوایی نداشت (مثل 204 No Content)
  if (response.status === 204) {
    return { status: 'success' };
  }

  // خواندن بدنه پاسخ موفق به صورت JSON
  return (await response.json()) as ApiResponse;
}

// --- توابع کمکی برای متدهای رایج ---

/**
 * ارسال درخواست GET (با پشتیبانی از query params)
 * @param endpoint مسیر API
 * @param options شامل آپشن‌های fetch و آپشن params برای کوئری استرینگ
 */
export const apiGet = (endpoint: string, options: ApiGetOptions = {}) => {
  let url = endpoint;
  if (options.params) {
    // حذف پارامترهای با مقدار null یا undefined
    const cleanedParams = Object.entries(options.params)
      .filter(([, value]) => value !== undefined && value !== null)
      .reduce(
        (acc, [key, value]) => {
          acc[key] = String(value);
          return acc;
        },
        {} as Record<string, string>
      );

    const searchParams = new URLSearchParams(cleanedParams);
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
    // حذف params از options تا به fetch پاس داده نشود
    delete options.params;
  }
  // apiFetch را با URL نهایی و آپشن‌های باقی‌مانده صدا بزن
  return apiFetch(url, { ...options, method: 'GET' });
};

/**
 * ارسال درخواست POST با بدنه JSON
 */
export const apiPost = (
  endpoint: string,
  body: unknown,
  options: RequestInit = {}
) => {
  return apiFetch(endpoint, {
    ...options,
    method: 'POST',
    headers: {
      // تعیین هدر مناسب برای JSON
      'Content-Type': 'application/json',
      ...options.headers,
    },
    body: JSON.stringify(body), // تبدیل بدنه به JSON
  });
};

/**
 * ارسال درخواست PUT با بدنه JSON
 */
export const apiPut = (
  endpoint: string,
  body: unknown,
  options: RequestInit = {}
) => {
  return apiFetch(endpoint, {
    ...options,
    method: 'PUT',
    headers: {
      // تعیین هدر مناسب برای JSON
      'Content-Type': 'application/json',
      ...options.headers,
    },
    body: JSON.stringify(body),
  });
};

/**
 * ارسال درخواست DELETE (معمولا بدنه ندارد)
 */
export const apiDelete = (endpoint: string, options: RequestInit = {}) => {
  return apiFetch(endpoint, { ...options, method: 'DELETE' });
};

/**
 * ارسال درخواست PUT با بدنه FormData (برای آپلود فایل)
 */
export async function apiPutFormData(
  endpoint: string,
  formData: FormData,
  options: RequestInit = {}
): Promise<ApiResponse> {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    credentials: 'include',
    ...options,
    method: 'PUT',
    headers: {
      // Content-Type را **ست نکنید**، مرورگر خودش با boundary صحیح ست می‌کند
      Accept: 'application/json', // انتظار پاسخ JSON
      ...options.headers,
    },
    body: formData, // ارسال آبجکت FormData
  });

  // مدیریت خطا (مشابه apiFetch)
  if (!response.ok) {
    let errorBody: ApiErrorBody = {};
    try {
      errorBody = toErrorBody(await response.json());
    } catch {
      errorBody = { message: response.statusText };
    }
    throw buildApiError(
      response.status,
      errorBody,
      `HTTP error! status: ${response.status}`
    );
  }
  if (response.status === 204) return { status: 'success' };
  return (await response.json()) as ApiResponse;
}
