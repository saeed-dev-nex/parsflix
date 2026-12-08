'use client';

import React from 'react';
import { Alert, Box, Container, Typography } from '@mui/material';

import HeroSlider from '../../pageContent/HeroSlider';
import ContentCarousel from '@/components/pageContent/ContentCarousel';
import FeaturedContentSection from '@/components/pageContent/FeaturedContentSection';
import { MediaItem } from '@/types';
// import ContentCarousel from '@/components/pageContent/ContentCarousel'; // برای مراحل بعدی

interface LoggedInHomePageProps {
  heroItems: MediaItem[];
  trendingMovies: MediaItem[];
  recommendedShows: MediaItem[];
  featuredItem: MediaItem | null;
  isLoadingHero: boolean;
  top10Movies: MediaItem[];
  top10Series: MediaItem[];
  isLoadingTopMovies: boolean;
  isLoadingTopSeries: boolean;
  isLoadingTrendingMovies?: boolean;
  isLoadingRecommendedShows?: boolean;
  isLoadingFeatured?: boolean;
  upcomingMovies: MediaItem[];
  isLoadingUpcomingMovies: boolean;
  upcomingSeries: MediaItem[];
  isLoadingUpcomingSeries: boolean;
  homepageError?: string | null;
}

export default function LoggedInHomePage({
  heroItems,
  trendingMovies,
  recommendedShows,
  featuredItem,
  isLoadingHero,
  top10Movies,
  top10Series,
  isLoadingTopMovies,
  isLoadingTopSeries,
  upcomingMovies,
  upcomingSeries,
  homepageError,
}: LoggedInHomePageProps) {
  const heroFailed = !isLoadingHero && heroItems.length === 0;
  return (
    <Box sx={{ bgcolor: '#141414', minHeight: '100vh', width: '100%' }}>
      {heroFailed ? (
        // هیرو داده‌ای ندارد (مثلاً واکشی ناموفق بوده): به‌جای صفحه خالی،
        // یک وضعیت خطا/خالی لطیف نشان بده و بقیه بخش‌ها را رندر کن.
        <Container maxWidth='xl' sx={{ pt: 4 }}>
          {homepageError ? (
            <Alert severity='error'>{homepageError}</Alert>
          ) : (
            <Typography sx={{ color: 'grey.400', textAlign: 'center', py: 4 }}>
              در حال حاضر محتوای ویژه‌ای برای نمایش وجود ندارد.
            </Typography>
          )}
        </Container>
      ) : (
        <HeroSlider
          items={heroItems}
          isLoading={isLoadingHero}
        />
      )}

      <Container
        maxWidth='xl'
        sx={{ py: 2, px: { xs: 1, sm: 2, md: 4 } }}
      >
        {/* --- اضافه کردن کاروسل Top 10 --- */}
        <ContentCarousel
          title='Top 10 فیلم امروز'
          items={top10Movies}
          isLoading={isLoadingTopMovies}
          idSuffix='top10Movies'
          // پراپ جدید برای ارسال به MediaCard جهت نمایش رتبه
          itemProps={{ displayRank: true }}
        />
        {/* ------------------------------ */} {/* پدینگ بهتر */}
        <ContentCarousel
          title='فیلم‌های پرطرفدار'
          items={trendingMovies}
          idSuffix='trending'
        />
        {featuredItem && <FeaturedContentSection item={featuredItem} />}
        <ContentCarousel
          title='سریال‌های پیشنهادی'
          items={recommendedShows}
          idSuffix='recommended'
        />
        {/* --- اضافه کردن کاروسل Top 10 --- */}
        <ContentCarousel
          title='Top 10 سریال امروز'
          items={top10Series}
          isLoading={isLoadingTopSeries}
          idSuffix='top10Series'
          // پراپ جدید برای ارسال به MediaCard جهت نمایش رتبه
          itemProps={{ displayRank: true }}
        />
        <ContentCarousel
          title='فیلم های آینده'
          items={upcomingMovies}
          idSuffix='upcoming'
        />
        <ContentCarousel
          title='سریال های آینده'
          items={upcomingSeries}
          idSuffix='upcoming'
        />
        {/* می‌توانید ردیف‌های دیگری اضافه کنید */}
      </Container>
    </Box>
  );
}
