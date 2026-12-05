'use client';

// B4: this page was a 0-byte file — /categories/<slug> returned 500.
// Genre has no slug column; the slug is resolved against the genre NAME
// using the public filter-options endpoint (GET /public-movies/
// filter-options — the /genres API requires login, so it cannot power a
// public page). Movies are then listed through the existing public
// movies flow with the genreId filter. An unknown slug renders the genre
// index instead of an error.
import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Container,
  Grid,
  Pagination,
  Typography,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';

import { AppDispatch } from '@/store/store';
import {
  fetchMovieFilterOptions,
  fetchPublicMovies,
  selectMovieFilterOptions,
  selectPublicMovies,
  selectPublicMoviesPagination,
  selectIsLoadingPublicMovies,
  selectIsLoadingMovieFilterOptions,
  selectPublicContentError,
  setPublicMoviesCurrentPage,
} from '@/store/slices/publicContentSlice';
import MediaCard from '@/components/cards/MediaCard';

function slugify(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, '-');
}

export default function CategoryPage() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params?.slug || '');
  const dispatch = useDispatch<AppDispatch>();

  const filterOptions = useSelector(selectMovieFilterOptions);
  const movies = useSelector(selectPublicMovies);
  const pagination = useSelector(selectPublicMoviesPagination);
  const isLoadingMovies = useSelector(selectIsLoadingPublicMovies);
  const isLoadingOptions = useSelector(selectIsLoadingMovieFilterOptions);
  const error = useSelector(selectPublicContentError);

  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!filterOptions) {
      dispatch(fetchMovieFilterOptions());
    }
  }, [dispatch, filterOptions]);

  const genre = useMemo(() => {
    if (!filterOptions) return undefined;
    return filterOptions.genres.find(
      (g) => slugify(g.name) === slugify(slug) || g.name === slug
    );
  }, [filterOptions, slug]);

  useEffect(() => {
    if (genre) {
      dispatch(
        fetchPublicMovies({
          page: currentPage,
          limit: 20,
          genreId: genre.id,
          sortBy: 'popularity',
          sortOrder: 'desc',
        })
      );
    }
  }, [dispatch, genre, currentPage]);

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setCurrentPage(value);
    dispatch(setPublicMoviesCurrentPage(value));
    window.scrollTo(0, 0);
  };

  if (isLoadingOptions && !filterOptions) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  // Unknown slug: show the genre index (all categories) instead of a 500.
  if (filterOptions && !genre) {
    return (
      <Container maxWidth='lg' sx={{ py: 4 }}>
        <Typography
          variant='h4'
          component='h1'
          sx={{ fontWeight: 'bold', textAlign: 'center', mb: 2 }}
        >
          دسته‌بندی‌ها
        </Typography>
        <Typography sx={{ textAlign: 'center', color: 'grey.500', mb: 4 }}>
          ژانر «{slug}» یافت نشد. یک دسته‌بندی از فهرست زیر انتخاب کنید:
        </Typography>
        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          {filterOptions.genres.map((g) => (
            <Chip
              key={g.id}
              label={g.name}
              component={Link}
              href={`/categories/${slugify(g.name)}`}
              clickable
              color='primary'
              variant='outlined'
              sx={{ fontSize: '1rem', py: 2.5, px: 1 }}
            />
          ))}
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth='xl' sx={{ py: 4 }}>
      <Typography
        variant='h3'
        component='h1'
        gutterBottom
        sx={{ fontWeight: 'bold', textAlign: 'center', mb: 3 }}
      >
        {genre ? `فیلم‌های ${genre.name}` : 'دسته‌بندی'}
      </Typography>

      {error && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {error.message}
        </Alert>
      )}
      {isLoadingMovies && movies.length === 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      )}

      <Grid container spacing={{ xs: 2, md: 3 }}>
        {!isLoadingMovies && movies.length === 0 && (
          <Grid size={{ xs: 12 }}>
            <Typography sx={{ textAlign: 'center', color: 'grey.500', py: 5 }}>
              فیلمی در این دسته‌بندی یافت نشد.
            </Typography>
          </Grid>
        )}
        {movies.map((movie) => (
          <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }} key={movie.id}>
            <MediaCard item={movie} />
          </Grid>
        ))}
      </Grid>

      {!isLoadingMovies && pagination.totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
          <Pagination
            count={pagination.totalPages}
            page={currentPage}
            onChange={handlePageChange}
            color='primary'
            sx={{ '& .MuiPaginationItem-root': { color: 'white' } }}
          />
        </Box>
      )}
    </Container>
  );
}
