'use client';

// Categories index (/categories). Genre has no slug column and there is
// no public /genres endpoint, so — exactly like categories/[slug] — the
// list comes from GET /public-movies/filter-options and each card links
// to /categories/<slugified genre name>.
import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Container,
  Grid,
  Typography,
} from '@mui/material';
import MovieFilterIcon from '@mui/icons-material/MovieFilter';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store/store';
import {
  fetchMovieFilterOptions,
  selectIsLoadingMovieFilterOptions,
  selectMovieFilterOptions,
  selectPublicContentError,
} from '@/store/slices/publicContentSlice';

function slugify(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, '-');
}

export default function CategoriesIndexPage() {
  const dispatch = useDispatch<AppDispatch>();
  const filterOptions = useSelector(selectMovieFilterOptions);
  const isLoading = useSelector(selectIsLoadingMovieFilterOptions);
  const error = useSelector(selectPublicContentError);

  useEffect(() => {
    if (!filterOptions) {
      dispatch(fetchMovieFilterOptions());
    }
  }, [dispatch, filterOptions]);

  const genres = filterOptions?.genres ?? [];

  return (
    <Container maxWidth='xl' sx={{ py: 4 }}>
      <Typography
        variant='h3'
        component='h1'
        gutterBottom
        sx={{ fontWeight: 'bold', textAlign: 'center', mb: 4 }}
      >
        دسته‌بندی‌ها
      </Typography>

      {error && (
        <Alert severity='error' sx={{ mb: 3 }}>
          {error.message}
        </Alert>
      )}

      {isLoading && !filterOptions ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : genres.length === 0 ? (
        <Typography sx={{ textAlign: 'center', color: 'grey.500', py: 6 }}>
          در حال حاضر دسته‌بندی‌ای وجود ندارد.
        </Typography>
      ) : (
        <Grid container spacing={{ xs: 2, md: 3 }}>
          {genres.map((genre) => (
            <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }} key={genre.id}>
              <Card
                sx={{
                  bgcolor: '#1c1c1c',
                  borderRadius: 2,
                  transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 10px 24px rgba(0,0,0,0.6)',
                  },
                }}
              >
                <CardActionArea
                  component={Link}
                  href={`/categories/${slugify(genre.name)}`}
                  sx={{ p: 1 }}
                >
                  <CardContent
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 1.5,
                      textAlign: 'center',
                    }}
                  >
                    <MovieFilterIcon
                      sx={{ fontSize: '2.5rem', color: 'primary.main' }}
                    />
                    <Typography variant='h6' sx={{ fontWeight: 'bold' }}>
                      {genre.name}
                    </Typography>
                    <Typography variant='body2' sx={{ color: 'grey.400' }}>
                      مشاهده فیلم‌های این دسته
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
