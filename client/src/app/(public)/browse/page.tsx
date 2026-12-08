'use client';

// صفحه مرور کاتالوگ: بخش‌های فیلم و سریال از همان thunkهای محتوای عمومی
// تغذیه می‌شوند و هر بخش لینک «مشاهده همه» به لیست کامل خودش دارد.
import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Grid,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store/store';
import {
  fetchPublicMovies,
  fetchPublicSeries,
  selectIsLoadingPublicMovies,
  selectIsLoadingPublicSeries,
  selectPublicContentError,
  selectPublicMovies,
  selectPublicSeries,
} from '@/store/slices/publicContentSlice';
import MediaCard from '@/components/cards/MediaCard';
import { MediaItem, PublicSeriesListItem } from '@/types';

function seriesToMediaItem(series: PublicSeriesListItem): MediaItem {
  return {
    id: series.id,
    title: series.title,
    description: series.description || '',
    posterPath: series.posterPath || '',
    backdropPath: series.posterPath || '',
    genres: series.genres.map((g) => g.name),
    releaseYear: series.firstAirDate
      ? new Date(series.firstAirDate).getFullYear()
      : undefined,
    duration: series.numberOfSeasons
      ? `${series.numberOfSeasons} فصل`
      : undefined,
    type: 'show',
  };
}

export default function BrowsePage() {
  const dispatch = useDispatch<AppDispatch>();
  const movies = useSelector(selectPublicMovies);
  const series = useSelector(selectPublicSeries);
  const isLoadingMovies = useSelector(selectIsLoadingPublicMovies);
  const isLoadingSeries = useSelector(selectIsLoadingPublicSeries);
  const error = useSelector(selectPublicContentError);

  useEffect(() => {
    dispatch(fetchPublicMovies({ page: 1, limit: 12 }));
    dispatch(fetchPublicSeries({ page: 1, limit: 12 }));
  }, [dispatch]);

  const seriesItems = series.map(seriesToMediaItem);

  return (
    <Container maxWidth='xl' sx={{ py: 4 }}>
      <Typography
        variant='h3'
        component='h1'
        gutterBottom
        sx={{ fontWeight: 'bold', textAlign: 'center', mb: 4 }}
      >
        مرور کاتالوگ
      </Typography>

      {error && (
        <Alert severity='error' sx={{ mb: 3 }}>
          {error.message}
        </Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant='h5' sx={{ fontWeight: 'bold' }}>
          فیلم‌ها
        </Typography>
        <Button
          component={Link}
          href='/movies'
          endIcon={<ArrowBackIcon />}
        >
          مشاهده همه فیلم‌ها
        </Button>
      </Box>
      {isLoadingMovies && movies.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      ) : movies.length === 0 ? (
        <Typography sx={{ color: 'grey.400', py: 3 }}>
          فیلمی برای نمایش وجود ندارد.
        </Typography>
      ) : (
        <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 6 }}>
          {movies.slice(0, 12).map((movie) => (
            <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }} key={movie.id}>
              <MediaCard item={movie} />
            </Grid>
          ))}
        </Grid>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant='h5' sx={{ fontWeight: 'bold' }}>
          سریال‌ها
        </Typography>
        <Button
          component={Link}
          href='/series'
          endIcon={<ArrowBackIcon />}
        >
          مشاهده همه سریال‌ها
        </Button>
      </Box>
      {isLoadingSeries && seriesItems.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      ) : seriesItems.length === 0 ? (
        <Typography sx={{ color: 'grey.400', py: 3 }}>
          سریالی برای نمایش وجود ندارد.
        </Typography>
      ) : (
        <Grid container spacing={{ xs: 2, md: 3 }}>
          {seriesItems.slice(0, 12).map((item) => (
            <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }} key={item.id}>
              <MediaCard item={item} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
