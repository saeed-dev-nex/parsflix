'use client';

// B4: this page was a 0-byte file — /series returned 500. It mirrors the
// movies page's structure, backed by GET /public-series through the
// fetchPublicSeries thunk. The endpoint supports pagination + sorting
// (no search/genre filters exist server-side yet, so none are offered).
import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  ButtonGroup,
  CircularProgress,
  Container,
  FormControl,
  Grid,
  InputLabel,
  LinearProgress,
  MenuItem,
  Pagination,
  Paper,
  Select,
  SelectChangeEvent,
  Typography,
} from '@mui/material';
import ViewListIcon from '@mui/icons-material/ViewList';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import { useDispatch, useSelector } from 'react-redux';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { AppDispatch } from '@/store/store';
import {
  fetchPublicSeries,
  selectPublicSeries,
  selectPublicSeriesPagination,
  selectIsLoadingPublicSeries,
  selectPublicContentError,
  setPublicSeriesCurrentPage,
} from '@/store/slices/publicContentSlice';
import MediaCard from '@/components/cards/MediaCard';
import { MediaItem, PublicSeriesListItem } from '@/types';

const sortOptions = [
  { value: 'popularity.desc', label: 'محبوب‌ترین' },
  { value: 'firstAirDate.desc', label: 'جدیدترین' },
  { value: 'imdbRating.desc', label: 'بالاترین امتیاز IMDb' },
  { value: 'title.asc', label: 'عنوان (صعودی)' },
  { value: 'title.desc', label: 'عنوان (نزولی)' },
];

function toMediaItem(series: PublicSeriesListItem): MediaItem {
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

export default function PublicSeriesPage() {
  // useSearchParams نیازمند مرز Suspense در Next است
  return (
    <Suspense
      fallback={
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      }
    >
      <PublicSeriesPageContent />
    </Suspense>
  );
}

function PublicSeriesPageContent() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const series = useSelector(selectPublicSeries);
  const pagination = useSelector(selectPublicSeriesPagination);
  const isLoading = useSelector(selectIsLoadingPublicSeries);
  const error = useSelector(selectPublicContentError);

  // وضعیت اولیه از URL خوانده می‌شود (لینک قابل اشتراک + حفظ وضعیت با Back/رفرش)
  const [sort, setSort] = useState(
    () => searchParams.get('sort') || 'popularity.desc'
  );
  const [currentPage, setCurrentPage] = useState(() => {
    const pageParam = parseInt(searchParams.get('page') || '1', 10);
    return Number.isNaN(pageParam) || pageParam < 1 ? 1 : pageParam;
  });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const syncUrl = (next: { sort?: string; page?: number }) => {
    const params = new URLSearchParams(searchParams.toString());
    const sortValue = next.sort ?? sort;
    const pageValue = next.page ?? currentPage;
    if (sortValue && sortValue !== 'popularity.desc')
      params.set('sort', sortValue);
    else params.delete('sort');
    if (pageValue > 1) params.set('page', String(pageValue));
    else params.delete('page');
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  useEffect(() => {
    const [sortBy, sortOrder] = sort.split('.');
    dispatch(
      fetchPublicSeries({
        page: currentPage,
        limit: pagination.itemsPerPage || 20,
        sortBy,
        sortOrder: sortOrder as 'asc' | 'desc',
      })
    );
  }, [dispatch, currentPage, sort, pagination.itemsPerPage]);

  const items = useMemo(() => series.map(toMediaItem), [series]);

  const handleSortChange = (event: SelectChangeEvent<string>) => {
    setSort(event.target.value);
    setCurrentPage(1);
    dispatch(setPublicSeriesCurrentPage(1));
    syncUrl({ sort: event.target.value, page: 1 });
  };

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setCurrentPage(value);
    dispatch(setPublicSeriesCurrentPage(value));
    syncUrl({ page: value });
    window.scrollTo(0, 0);
  };

  return (
    <Container maxWidth='xl' sx={{ py: 4 }}>
      <Typography
        variant='h3'
        component='h1'
        gutterBottom
        sx={{ fontWeight: 'bold', textAlign: 'center', mb: 3 }}
      >
        همه سریال‌ها
      </Typography>

      <Paper
        elevation={2}
        sx={{
          p: { xs: 1.5, sm: 2, md: 3 },
          mb: 4,
          bgcolor: 'rgba(30,30,30,0.8)',
          borderRadius: 2,
        }}
      >
        <Grid container spacing={2} alignItems='center'>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <FormControl fullWidth size='small'>
              <InputLabel sx={{ color: 'grey.400' }}>مرتب‌سازی</InputLabel>
              <Select
                value={sort}
                onChange={handleSortChange}
                label='مرتب‌سازی'
                sx={{
                  color: 'white',
                  '& .MuiSvgIcon-root': { color: 'grey.400' },
                }}
              >
                {sortOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid
            size={{ xs: 12, md: 9 }}
            sx={{ textAlign: { xs: 'center', md: 'left' } }}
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

      {error && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {error.message}
        </Alert>
      )}
      {isLoading && items.length === 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      )}
      {/* هنگام refetch با لیست غیرخالی: نوار پیشرفت + کم‌رنگ‌شدن لیست */}
      {isLoading && items.length > 0 && (
        <LinearProgress sx={{ mb: 2 }} aria-label='در حال بارگذاری سریال‌ها' />
      )}

      <Box
        sx={{
          opacity: isLoading && items.length > 0 ? 0.45 : 1,
          transition: 'opacity 0.2s ease',
        }}
      >
      {viewMode === 'grid' ? (
        <Grid container spacing={{ xs: 2, md: 3 }}>
          {!isLoading && items.length === 0 && (
            <Grid size={{ xs: 12 }}>
              <Typography sx={{ textAlign: 'center', color: 'grey.500', py: 5 }}>
                سریالی برای نمایش وجود ندارد.
              </Typography>
            </Grid>
          )}
          {items.map((item) => (
            <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }} key={item.id}>
              <MediaCard item={item} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box>
          {!isLoading && series.length === 0 && (
            <Typography sx={{ textAlign: 'center', color: 'grey.500', py: 5 }}>
              سریالی برای نمایش وجود ندارد.
            </Typography>
          )}
          {series.map((show) => (
            <Paper
              key={show.id}
              sx={{
                p: 2,
                mb: 2,
                display: 'flex',
                gap: 2,
                bgcolor: 'rgba(30,30,30,0.7)',
              }}
            >
              <Avatar
                src={show.posterPath || undefined}
                variant='rounded'
                sx={{ width: 80, height: 120 }}
              />
              <Box>
                <Typography variant='h6' sx={{ color: 'white' }}>
                  {show.title}
                </Typography>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  display='block'
                >
                  {show.numberOfSeasons
                    ? `${show.numberOfSeasons} فصل`
                    : ''}{' '}
                  {show.firstAirDate
                    ? `• ${new Date(show.firstAirDate).getFullYear()}`
                    : ''}
                </Typography>
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{ mt: 1, maxHeight: '3.6em', overflow: 'hidden' }}
                >
                  {show.description}
                </Typography>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  display='block'
                  sx={{ mt: 0.5 }}
                >
                  {show.genres.map((g) => g.name).join('، ')}
                </Typography>
              </Box>
            </Paper>
          ))}
        </Box>
      )}
      </Box>

      {!isLoading && pagination.totalPages > 1 && (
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
