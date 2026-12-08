'use client';

// صفحه علاقه‌مندی‌های واقعی کاربر: داده از GET /users/favorites خوانده
// می‌شود (فیلم‌ها و سریال‌ها با MediaCard و بازیگران در یک ردیف جدا).
import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  Grid,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store/store';
import {
  fetchFavorites,
  removeFavorite,
  selectFavorites,
  selectIsLoadingFavorites,
} from '@/store/slices/profileSlice';
import { selectIsLoggedIn } from '@/store/slices/authSlice';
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

export default function ProfileFavoritesPage() {
  const dispatch = useDispatch<AppDispatch>();
  const favorites = useSelector(selectFavorites);
  const isLoading = useSelector(selectIsLoadingFavorites);
  const isLoggedIn = useSelector(selectIsLoggedIn);

  useEffect(() => {
    if (isLoggedIn) {
      dispatch(fetchFavorites());
    }
  }, [dispatch, isLoggedIn]);

  const seriesItems = favorites.series.map(seriesToMediaItem);
  const isEmpty =
    favorites.movies.length === 0 &&
    favorites.series.length === 0 &&
    favorites.actors.length === 0;

  return (
    <Paper
      elevation={2}
      sx={{
        p: { xs: 3, md: 4 },
        bgcolor: 'rgba(30,30,30,0.8)',
        borderRadius: 2,
      }}
    >
      <Typography
        variant='h5'
        component='h1'
        sx={{ fontWeight: 'bold', mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}
      >
        <FavoriteIcon sx={{ color: 'primary.main' }} />
        علاقه‌مندی‌ها
      </Typography>

      {isLoading && isEmpty ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : isEmpty ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography sx={{ color: 'grey.300', lineHeight: 2, mb: 3 }}>
            هنوز چیزی به علاقه‌مندی‌های شما اضافه نشده است. با دکمه قلب روی
            هر فیلم، سریال یا بازیگر، آن را اینجا نگه دارید.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button component={Link} href='/movies' variant='contained'>
              مرور فیلم‌ها
            </Button>
            <Button component={Link} href='/series' variant='outlined'>
              مرور سریال‌ها
            </Button>
          </Box>
        </Box>
      ) : (
        <>
          {favorites.movies.length > 0 && (
            <>
              <Typography variant='h6' sx={{ fontWeight: 'bold', mb: 2 }}>
                فیلم‌ها
              </Typography>
              <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 5 }}>
                {favorites.movies.map((movie) => (
                  <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }} key={movie.id}>
                    <MediaCard item={movie} />
                  </Grid>
                ))}
              </Grid>
            </>
          )}

          {seriesItems.length > 0 && (
            <>
              <Typography variant='h6' sx={{ fontWeight: 'bold', mb: 2 }}>
                سریال‌ها
              </Typography>
              <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 5 }}>
                {seriesItems.map((item) => (
                  <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }} key={item.id}>
                    <MediaCard item={item} />
                  </Grid>
                ))}
              </Grid>
            </>
          )}

          {favorites.actors.length > 0 && (
            <>
              <Typography variant='h6' sx={{ fontWeight: 'bold', mb: 2 }}>
                بازیگران
              </Typography>
              <Grid container spacing={2}>
                {favorites.actors.map((actor) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={actor.id}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: 'rgba(255,255,255,0.04)',
                      }}
                    >
                      <Avatar src={actor.imageUrl || undefined}>
                        {actor.name.charAt(0)}
                      </Avatar>
                      <Typography sx={{ flex: 1 }}>{actor.name}</Typography>
                      <Tooltip title='حذف از علاقه‌مندی‌ها'>
                        <IconButton
                          size='small'
                          aria-label={`حذف ${actor.name} از علاقه‌مندی‌ها`}
                          onClick={() =>
                            dispatch(
                              removeFavorite({ type: 'actor', id: actor.id })
                            )
                          }
                          sx={{ color: 'grey.300' }}
                        >
                          <DeleteOutlineIcon fontSize='small' />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </>
          )}
        </>
      )}
    </Paper>
  );
}
