'use client';

// صفحه اصلی کاربر واردشده: همه بخش‌های داشبورد خانگی را واکشی و رندر
// می‌کند. انتخاب این کامپوننت در Server Component صفحه اصلی و بر اساس
// وجود کوکی نشست انجام می‌شود.
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store/store';
import LoggedInHomePage from '@/components/features/home/LoggedInHomePage';
import {
  clearHomepageError,
  fetchFeaturedItem,
  fetchHeroSliderItems,
  fetchRecommendedShows,
  fetchTop10Movies,
  fetchTop10Series,
  fetchTrendingMovies,
  fetchUpcomingMovies,
  fetchUpcomingSeries,
  selectFeaturedItem,
  selectHeroSliderItems,
  selectHomepageError,
  selectIsLoadingFeatured,
  selectIsLoadingHero,
  selectIsLoadingRecommendedShows,
  selectIsLoadingTop10Movies,
  selectIsLoadingTop10Series,
  selectIsLoadingTrendingMovies,
  selectIsLoadingUpcomingMovies,
  selectIsLoadingUpcomingSeries,
  selectRecommendedShows,
  selectTop10Movies,
  selectTop10Series,
  selectTrendingMovies,
  selectUpcomingMovies,
  selectUpcomingSeries,
} from '@/store/slices/homepageSlice';

export default function UserHomePage() {
  const dispatch = useDispatch<AppDispatch>();

  const heroItems = useSelector(selectHeroSliderItems);
  const trendingMovies = useSelector(selectTrendingMovies);
  const recommendedShows = useSelector(selectRecommendedShows);
  const featuredItem = useSelector(selectFeaturedItem);
  const top10Movies = useSelector(selectTop10Movies);
  const top10Series = useSelector(selectTop10Series);
  const upcomingMovies = useSelector(selectUpcomingMovies);
  const upcomingSeries = useSelector(selectUpcomingSeries);

  const isLoadingHero = useSelector(selectIsLoadingHero);
  const isLoadingTrending = useSelector(selectIsLoadingTrendingMovies);
  const isLoadingRecommended = useSelector(selectIsLoadingRecommendedShows);
  const isLoadingFeatured = useSelector(selectIsLoadingFeatured);
  const isLoadingTopMovies = useSelector(selectIsLoadingTop10Movies);
  const isLoadingTopSeries = useSelector(selectIsLoadingTop10Series);
  const isLoadingUpcomingMovies = useSelector(selectIsLoadingUpcomingMovies);
  const isLoadingUpcomingSeries = useSelector(selectIsLoadingUpcomingSeries);
  const homepageError = useSelector(selectHomepageError);

  useEffect(() => {
    dispatch(fetchHeroSliderItems());
    dispatch(fetchTrendingMovies());
    dispatch(fetchRecommendedShows());
    dispatch(fetchFeaturedItem());
    dispatch(fetchTop10Movies());
    dispatch(fetchTop10Series());
    dispatch(fetchUpcomingMovies());
    dispatch(fetchUpcomingSeries());

    return () => {
      dispatch(clearHomepageError());
    };
  }, [dispatch]);

  // حتی اگر آیتم ویژه (featured) واکشی نشده باشد، بقیه بخش‌ها رندر
  // می‌شوند؛ قبلاً اینجا `return null` بود و کل صفحه سفید می‌شد.
  return (
    <LoggedInHomePage
      heroItems={heroItems}
      trendingMovies={trendingMovies}
      recommendedShows={recommendedShows}
      featuredItem={featuredItem}
      isLoadingHero={isLoadingHero}
      isLoadingTrendingMovies={isLoadingTrending}
      isLoadingRecommendedShows={isLoadingRecommended}
      isLoadingFeatured={isLoadingFeatured}
      homepageError={homepageError?.message ?? null}
      top10Movies={top10Movies}
      top10Series={top10Series}
      isLoadingTopMovies={isLoadingTopMovies}
      isLoadingTopSeries={isLoadingTopSeries}
      upcomingMovies={upcomingMovies}
      isLoadingUpcomingMovies={isLoadingUpcomingMovies}
      upcomingSeries={upcomingSeries}
      isLoadingUpcomingSeries={isLoadingUpcomingSeries}
    />
  );
}
