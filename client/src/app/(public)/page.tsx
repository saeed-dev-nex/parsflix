// صفحه اصلی — Server Component:
// مهمان و کاربر واردشده روی سرور و بر اساس وجود کوکی نشست از هم جدا
// می‌شوند. مهمان لندینگ را بدون اسپینر/گیت کلاینتیِ بررسی نشست دریافت
// می‌کند و کاربر واردشده داشبورد خانگی را می‌بیند. (اعتبار واقعی نشست
// همچنان سمت API بررسی می‌شود؛ این فقط تصمیم نمایشی است.)
import { cookies } from 'next/headers';
import GuestHomePage from '@/components/features/home/GuestHomePage';
import UserHomePage from '@/components/features/home/UserHomePage';

export default async function HomePage() {
  const cookieStore = await cookies();
  const hasSessionCookie = Boolean(cookieStore.get('authToken')?.value);

  return hasSessionCookie ? <UserHomePage /> : <GuestHomePage />;
}
