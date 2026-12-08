'use client';

// صفحه اصلی مهمان: لندینگ بدون هیچ گیت احراز هویت سمت کلاینت رندر می‌شود
// (تصمیم مهمان/کاربر در Server Component صفحه اصلی و بر اساس کوکی گرفته
// می‌شود)، پس مهمان اسپینر تمام‌صفحه یا مکث بررسی نشست نمی‌بیند.
import type { ApiError } from '@/lib/apiHelper';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store/store';
import { apiPost } from '@/lib/apiHelper';
import { AuthError } from '@/types';
import LandingPage from '@/components/features/landing/LandingPage';
import {
  clearHomepageError,
  fetchHeroSliderItems,
  fetchTop10Movies,
  selectHeroSliderItems,
  selectIsLoadingHero,
  selectIsLoadingTop10Movies,
  selectTop10Movies,
} from '@/store/slices/homepageSlice';
import { logger } from '@/lib/logger';

export default function GuestHomePage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [email, setEmail] = useState('');
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const heroItems = useSelector(selectHeroSliderItems);
  const top10Movies = useSelector(selectTop10Movies);
  const isLoadingHero = useSelector(selectIsLoadingHero);
  const isLoadingTopMovies = useSelector(selectIsLoadingTop10Movies);

  useEffect(() => {
    dispatch(fetchHeroSliderItems());
    dispatch(fetchTop10Movies());
    return () => {
      dispatch(clearHomepageError());
    };
  }, [dispatch]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsCheckingEmail(true);
    setError(null);

    try {
      const responseData = await apiPost('/auth/check-email', { email });

      if (responseData?.status === 'success' && responseData?.data) {
        const {
          exists,
          isBlocked,
          email: checkedEmail,
        } = responseData.data as {
          exists?: boolean;
          isActivated?: boolean;
          isBlocked?: boolean;
          email?: string;
        };

        if (isBlocked) {
          // اگر کاربر مسدود است، یک پیام خطا نمایش بده و هدایت نکن
          setError(
            'حساب کاربری شما مسدود شده است. لطفاً با پشتیبانی تماس بگیرید.'
          );
          setIsCheckingEmail(false);
          return;
        }

        if (exists) {
          router.push(
            `/login?email=${encodeURIComponent(checkedEmail || email)}`
          );
        } else {
          router.push(
            `/signup?email=${encodeURIComponent(checkedEmail || email)}`
          );
        }
      } else {
        throw new Error(
          responseData?.message || 'پاسخ نامعتبر از سرور دریافت شد.'
        );
      }
    } catch (err) {
      const apiError = err as ApiError;
      logger.error('[GuestHomePage] Error checking email:', apiError);
      const apiErr = err as AuthError;
      setError(
        apiErr.message || 'خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.'
      );
      setIsCheckingEmail(false);
    }
  };

  return (
    <Box
      sx={{
        bgcolor: '#141414',
        minHeight: 'calc(100vh - 64px - 72px)',
        color: 'white',
      }}
    >
      <LandingPage
        heroItems={heroItems}
        isLoadingHero={isLoadingHero}
        handleSubmit={handleSubmit}
        email={email}
        setEmail={setEmail}
        isCheckingEmail={isCheckingEmail}
        error={error}
        top10Movies={top10Movies}
        isLoadingTop10Movies={isLoadingTopMovies}
      />
    </Box>
  );
}
