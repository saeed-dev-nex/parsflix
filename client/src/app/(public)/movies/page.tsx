'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Container, Typography, Box, Grid, CircularProgress, LinearProgress, Alert, Pagination, Paper, Select, MenuItem, FormControl, InputLabel, Button, ButtonGroup, SelectChangeEvent, Avatar } from '@mui/material';
import ViewListIcon from '@mui/icons-material/ViewList';
import ViewModuleIcon from '@mui/icons-material/ViewModule';

import { AppDispatch } from '@/store/store';
import { fetchPublicMovies, fetchMovieFilterOptions, fetchNewestMoviesSlider, selectPublicMovies, selectNewestMoviesSlider, selectMovieFilterOptions, selectPublicMoviesPagination, selectIsLoadingPublicMovies, selectIsLoadingMovieFilterOptions, selectIsLoadingNewestSlider, selectPublicContentError, setPublicMoviesCurrentPage } from '@/store/slices/publicContentSlice'; // <-- از publicContentSlice
import MediaCard from '@/components/cards/MediaCard'; // برای نمای گرید
// import MovieListItemCard from '@/components/cards/MovieListItemCard'; // برای نمای لیست (بعدا ایجاد می‌شود)
import HeroSlider from '@/components/pageContent/HeroSlider'; // یا یک کامپوننت اسلایدر ساده‌تر
import { FetchPublicMoviesParams } from '@/types';
import Link from 'next/link';

interface Filters {
  genreId: string;
  year: string; // یا number
  minImdbRating: number; // 0-10
  country: string;
  sortBy: string; // 'popularity', 'releaseDate', 'imdbRating'
  sortOrder: 'asc' | 'desc';
  search: string;
}

const initialFilters: Filters = {
  genreId: '',
  year: '',
  minImdbRating: 0,
  country: '',
  sortBy: 'popularity',
  sortOrder: 'desc',
  search: '',
};

const sortOptions = [
  { value: 'popularity.desc', label: 'محبوب‌ترین' },
  { value: 'releaseDate.desc', label: 'جدیدترین' },
  { value: 'imdbRating.desc', label: 'بالاترین امتیاز IMDb' },
  { value: 'title.asc', label: 'عنوان (صعودی)' },
  { value: 'title.desc', label: 'عنوان (نزولی)' },
];

export default function PublicMoviesPage() {
  // useSearchParams نیازمند مرز Suspense در Next است
  return (
    <Suspense
      fallback={
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      }
    >
      <PublicMoviesPageContent />
    </Suspense>
  );
}

function PublicMoviesPageContent() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const movies = useSelector(selectPublicMovies);
  const newestMovies = useSelector(selectNewestMoviesSlider);
  const filterOptions = useSelector(selectMovieFilterOptions);
  const pagination = useSelector(selectPublicMoviesPagination);
  const isLoadingMovies = useSelector(selectIsLoadingPublicMovies);
  const isLoadingOptions = useSelector(selectIsLoadingMovieFilterOptions);
  const isLoadingSlider = useSelector(selectIsLoadingNewestSlider);
  const error = useSelector(selectPublicContentError);

  // وضعیت اولیه از URL خوانده می‌شود تا لینک صفحه فیلترشده قابل اشتراک
  // باشد و دکمه Back/رفرش وضعیت را حفظ کند.
  const [activeFilters, setActiveFilters] = useState<Filters>(() => {
    const sortParam = searchParams.get('sort') || 'popularity.desc';
    const [sortBy, sortOrder] = sortParam.split('.');
    return {
      ...initialFilters,
      genreId: searchParams.get('genre') || '',
      sortBy: sortBy || 'popularity',
      sortOrder: (sortOrder as 'asc' | 'desc') || 'desc',
    };
  });
  const [currentPage, setCurrentPage] = useState(() => {
    const pageParam = parseInt(searchParams.get('page') || '1', 10);
    return Number.isNaN(pageParam) || pageParam < 1 ? 1 : pageParam;
  }); // 1-based
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // همگام‌سازی ژانر/مرتب‌سازی/صفحه با URL (بدون اسکرول و بدون رکورد history اضافه)
  const syncUrl = (next: {
    genreId?: string;
    sort?: string;
    page?: number;
  }) => {
    const params = new URLSearchParams(searchParams.toString());
    const genreId = next.genreId ?? activeFilters.genreId;
    const sort =
      next.sort ?? `${activeFilters.sortBy}.${activeFilters.sortOrder}`;
    const page = next.page ?? currentPage;
    if (genreId) params.set('genre', genreId);
    else params.delete('genre');
    if (sort && sort !== 'popularity.desc') params.set('sort', sort);
    else params.delete('sort');
    if (page > 1) params.set('page', String(page));
    else params.delete('page');
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // واکشی اولیه
  useEffect(() => {
    dispatch(fetchMovieFilterOptions());
    dispatch(fetchNewestMoviesSlider(5)); // واکشی ۵ فیلم برای اسلایدر
  }, [dispatch]);

  // واکشی فیلم‌ها بر اساس فیلتر و صفحه‌بندی
  useEffect(() => {
    const params: FetchPublicMoviesParams = {
      page: currentPage,
      limit: pagination.itemsPerPage || 20,
      sortBy: activeFilters.sortBy.split('.')[0],
      sortOrder: activeFilters.sortBy.split('.')[1] as 'asc' | 'desc',
      genreId: activeFilters.genreId || null,
      year: activeFilters.year ? parseInt(activeFilters.year, 10) : null,
      minImdbRating:
        activeFilters.minImdbRating > 0 ? activeFilters.minImdbRating : null,
      country: activeFilters.country || null,
      search: activeFilters.search.trim() || null,
    };
    dispatch(fetchPublicMovies(params));
  }, [dispatch, currentPage, activeFilters, pagination.itemsPerPage]);

  const handleFilterChange = (
    event:
      | SelectChangeEvent<string | number>
      | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    filterName: keyof Filters
  ) => {
    const value = event.target.value;
    setActiveFilters((prev) => ({ ...prev, [filterName]: value }));
    setCurrentPage(1); // ریست صفحه هنگام تغییر فیلتر
    dispatch(setPublicMoviesCurrentPage(1)); // ریست صفحه در Redux هم
    if (filterName === 'genreId') {
      syncUrl({ genreId: String(value), page: 1 });
    }
  };

  const handleSortChange = (event: SelectChangeEvent<string>) => {
    const [sortBy, sortOrder] = event.target.value.split('.');
    setActiveFilters((prev) => ({
      ...prev,
      sortBy,
      sortOrder: sortOrder as 'asc' | 'desc',
    }));
    setCurrentPage(1);
    dispatch(setPublicMoviesCurrentPage(1));
    syncUrl({ sort: event.target.value, page: 1 });
  };

  const handlePageChange = (
    event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setCurrentPage(value);
    dispatch(setPublicMoviesCurrentPage(value));
    syncUrl({ page: value });
    window.scrollTo(0, 0); // اسکرول به بالای صفحه
  };

  const handleResetFilters = () => {
    setActiveFilters(initialFilters);
    setCurrentPage(1);
    dispatch(setPublicMoviesCurrentPage(1));
    syncUrl({ genreId: '', sort: 'popularity.desc', page: 1 });
  };

  return (
    <Container
      maxWidth='xl'
      sx={{ py: 4 }}
    >
      <Typography
        variant='h3'
        component='h1'
        gutterBottom
        sx={{ fontWeight: 'bold', textAlign: 'center', mb: 3 }}
      >
        همه فیلم‌ها
      </Typography>

      {/* اسلایدر فیلم‌های جدید */}
      {isLoadingSlider && newestMovies.length === 0 && (
        <CircularProgress sx={{ display: 'block', margin: '20px auto' }} />
      )}
      {!isLoadingSlider && newestMovies.length > 0 && (
        <Box mb={5}>
          <HeroSlider
            items={newestMovies}
            isLoading={isLoadingSlider}
          />
        </Box>
      )}

      {/* بخش فیلترها */}
      <Paper
        elevation={2}
        sx={{
          p: { xs: 1.5, sm: 2, md: 3 },
          mb: 4,
          bgcolor: 'rgba(30,30,30,0.8)',
          borderRadius: 2,
        }}
      >
        <Grid
          container
          spacing={2}
          alignItems='center'
        >
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <FormControl
              fullWidth
              size='small'
              disabled={isLoadingOptions}
            >
              <InputLabel sx={{ color: 'grey.400' }}>ژانر</InputLabel>
              <Select
                name='genreId'
                value={activeFilters.genreId}
                onChange={(e) => handleFilterChange(e, 'genreId')}
                label='ژانر'
                sx={{
                  color: 'white',
                  '& .MuiSvgIcon-root': { color: 'grey.400' },
                }}
              >
                <MenuItem value=''>
                  <em>همه ژانرها</em>
                </MenuItem>
                {filterOptions?.genres.map((genre) => (
                  <MenuItem
                    key={genre.id}
                    value={genre.id}
                  >
                    {genre.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <FormControl
              fullWidth
              size='small'
              disabled={isLoadingOptions}
            >
              <InputLabel sx={{ color: 'grey.400' }}>سال انتشار</InputLabel>
              <Select
                name='year'
                value={activeFilters.year}
                onChange={(e) => handleFilterChange(e, 'year')}
                label='سال انتشار'
                sx={{
                  color: 'white',
                  '& .MuiSvgIcon-root': { color: 'grey.400' },
                }}
              >
                <MenuItem value=''>
                  <em>همه سال‌ها</em>
                </MenuItem>
                {filterOptions?.years.map((year) => (
                  <MenuItem
                    key={year}
                    value={year.toString()}
                  >
                    {year}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          {/* TODO: Add IMDb Rating Slider/Select */}
          {/* TODO: Add Country Select */}
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <FormControl
              fullWidth
              size='small'
              disabled={isLoadingOptions}
            >
              <InputLabel sx={{ color: 'grey.400' }}>مرتب‌سازی</InputLabel>
              <Select
                value={`${activeFilters.sortBy}.${activeFilters.sortOrder}`}
                onChange={handleSortChange}
                label='مرتب‌سازی'
                sx={{
                  color: 'white',
                  '& .MuiSvgIcon-root': { color: 'grey.400' },
                }}
              >
                {sortOptions.map((opt) => (
                  <MenuItem
                    key={opt.value}
                    value={opt.value}
                  >
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <Button
              onClick={handleResetFilters}
              variant='outlined'
              fullWidth
              sx={{ color: 'grey.400', borderColor: 'grey.600' }}
            >
              پاک کردن فیلتر
            </Button>
          </Grid>
          <Grid
            size={{ xs: 12, md: 2 }}
            sx={{ textAlign: { xs: 'center', md: 'right' } }}
          >
            <ButtonGroup
              variant='outlined'
              size='small'
              sx={{ borderColor: 'grey.600' }}
            >
              <Button
                onClick={() => setViewMode('grid')}
                disabled={viewMode === 'grid'}
                sx={{
                  color: viewMode === 'grid' ? 'primary.main' : 'grey.400',
                }}
              >
                <ViewModuleIcon />
              </Button>
              <Button
                onClick={() => setViewMode('list')}
                disabled={viewMode === 'list'}
                sx={{
                  color: viewMode === 'list' ? 'primary.main' : 'grey.400',
                }}
              >
                <ViewListIcon />
              </Button>
            </ButtonGroup>
          </Grid>
        </Grid>
      </Paper>

      {/* نمایش خطا یا لودر */}
      {error && (
        <Alert
          severity='error'
          sx={{ mb: 2 }}
        >
          {error.message}
        </Alert>
      )}
      {isLoadingMovies && movies.length === 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      )}
      {/* هنگام refetch با لیست غیرخالی: نوار پیشرفت + کم‌رنگ‌شدن لیست تا
          کاربر داده کهنه را بدون نشانه نبیند */}
      {isLoadingMovies && movies.length > 0 && (
        <LinearProgress sx={{ mb: 2 }} aria-label='در حال بارگذاری فیلم‌ها' />
      )}

      <Box
        sx={{
          opacity: isLoadingMovies && movies.length > 0 ? 0.45 : 1,
          transition: 'opacity 0.2s ease',
        }}
      >
      {/* لیست فیلم‌ها */}
      {viewMode === 'grid' ? (
        <Grid
          container
          spacing={{ xs: 2, md: 3 }}
        >
          {!isLoadingMovies && movies.length === 0 && (
            <Grid size={{ xs: 12 }}>
              <Typography
                sx={{ textAlign: 'center', color: 'grey.500', py: 5 }}
              >
                فیلمی مطابق با فیلترهای شما یافت نشد.
              </Typography>
            </Grid>
          )}
          {movies.map((movie) => (
            <Grid
              size={{ xs: 12, sm: 6, md: 3, lg: 2 }}
              key={movie.id}
            >
              {' '}
              {/* 5 کارت در lg */}
              <MediaCard item={movie} />
              {/* فرض MediaItem شامل فیلدهای لازم است */}
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box>
          {/* TODO: پیاده‌سازی MovieListItemCard و نمایش لیست */}
          {!isLoadingMovies && movies.length === 0 && (
            <Typography sx={{ textAlign: 'center', color: 'grey.500', py: 5 }}>
              فیلمی مطابق با فیلترهای شما یافت نشد.
            </Typography>
          )}
          {movies.map((movie) => (
            <Paper
              key={movie.id}
              sx={{
                p: 2,
                mb: 2,
                display: 'flex',
                gap: 2,
                bgcolor: 'rgba(30,30,30,0.7)',
              }}
            >
              <Avatar
                src={movie.posterPath || undefined}
                variant='rounded'
                sx={{ width: 80, height: 120 }}
              />
              <Box>
                <Typography
                  variant='h6'
                  component={Link}
                  href={`/movies/${movie.id}`}
                  sx={{
                    textDecoration: 'none',
                    color: 'white',
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  {movie.title}
                </Typography>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  display='block'
                >
                  سال: {movie.releaseYear || '-'}
                </Typography>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  
                  display='block'
                >
                  امتیاز: {movie.imdbRating || '-'}
                </Typography>
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{ mt: 1, maxHeight: '3.6em', overflow: 'hidden' }}
                >
                  {movie.description}
                </Typography>
              </Box>
            </Paper>
          ))}
        </Box>
      )}
      </Box>

      {/* صفحه‌بندی */}
      {!isLoadingMovies && pagination.totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
          <Pagination
            count={pagination.totalPages}
            page={currentPage} // page state محلی
            onChange={handlePageChange}
            color='primary'
            sx={{ '& .MuiPaginationItem-root': { color: 'white' } }}
          />
        </Box>
      )}
    </Container>
  );
}
