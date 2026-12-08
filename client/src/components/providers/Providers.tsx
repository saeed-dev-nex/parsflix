"use client";
import { Provider } from "react-redux";
import { store } from "@/store/store";
import ThemeRegistry from "../ThemeRegistry/ThemeRegistry";
import AuthInitializer from "../AuthInitializer";
import RootLayoutClientWrapper from "../RootLayoutClientWrapper";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFnsJalali } from "@mui/x-date-pickers/AdapterDateFnsJalali";

export default function Providers({ children }: { children: React.ReactNode }) {
  // بررسی وضعیت ورود فقط یک بار و فقط در AuthInitializer انجام می‌شود
  // (قبلاً اینجا هم dispatch می‌شد و checkAuthStatus دوبار اجرا می‌شد).
  // کش Emotion هم فقط یک نمونه دارد و در ThemeRegistry ساخته می‌شود؛
  // قبلاً اینجا یک CacheProvider دوم با کش جدا وجود داشت و پلاگین RTL
  // دوبار اعمال می‌شد.

  return (
    <LocalizationProvider
      dateAdapter={AdapterDateFnsJalali}
      // adapterLocale={faIR} // تنظیم زبان فارسی
    >
      <Provider store={store}>
        <AuthInitializer>
          <ThemeRegistry>
            <RootLayoutClientWrapper>{children}</RootLayoutClientWrapper>
          </ThemeRegistry>
        </AuthInitializer>
      </Provider>
    </LocalizationProvider>
  );
}
