'use client';

// Series detail page, modeled on movies/[movieId]/page.tsx.
// Data comes from GET /public-series/:idOrTmdbId (accepts the internal
// CUID or the TMDB id) via the fetchPublicSeriesDetails thunk.
import React, { useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Grid,
  Skeleton,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import StarIcon from '@mui/icons-material/Star';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store/store';
import {
  clearSeriesDetails,
  fetchPublicSeriesDetails,
  selectIsLoadingSeriesDetails,
  selectPublicSeriesDetails,
  selectSeriesDetailsError,
} from '@/store/slices/publicContentSlice';
import CommentsSection from '@/components/features/comments/CommentsSection';
import RatingWidget from '@/components/features/comments/RatingWidget';

const STATUS_LABELS: Record<string, string> = {
  PUBLISHED: 'در حال پخش',
  ENDED: 'پایان‌یافته',
  CANCELED: 'لغوشده',
  ARCHIVED: 'بایگانی‌شده',
  UPCOMING: 'به‌زودی',
  PENDING: 'در انتظار انتشار',
};

export default function SeriesDetailsPage() {
  const params = useParams<{ seriesId: string }>();
  const seriesId = params?.seriesId;
  const dispatch = useDispatch<AppDispatch>();

  const series = useSelector(selectPublicSeriesDetails);
  const isLoading = useSelector(selectIsLoadingSeriesDetails);
  const error = useSelector(selectSeriesDetailsError);

  useEffect(() => {
    if (!seriesId) return;
    dispatch(fetchPublicSeriesDetails(seriesId));
    return () => {
      dispatch(clearSeriesDetails());
    };
  }, [dispatch, seriesId]);

  if (isLoading && !series) {
    return (
      <Container maxWidth='xl' sx={{ py: 6 }}>
        <Skeleton
          variant='rectangular'
          height={380}
          sx={{ borderRadius: 2, bgcolor: 'grey.900', mb: 4 }}
        />
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error || !series) {
    const isNotFound = error?.code === 'SERIES_NOT_FOUND';
    return (
      <Container maxWidth='md' sx={{ py: 6 }}>
        <Alert severity='error' sx={{ mb: 3 }}>
          {isNotFound
            ? 'سریالی با این شناسه یافت نشد.'
            : error?.message || 'سریالی یافت نشد.'}
        </Alert>
        <Button
          component={Link}
          href='/series'
          startIcon={<ArrowBackIcon />}
          variant='outlined'
        >
          بازگشت به لیست سریال‌ها
        </Button>
      </Container>
    );
  }

  const firstAirYear = series.firstAirDate
    ? new Date(series.firstAirDate).getFullYear()
    : null;
  const totalEpisodes =
    series.numberOfEpisodes ??
    series.seasons.reduce((sum, s) => sum + (s.episodes?.length ?? 0), 0);
  const directors = series.credits.filter((c) => c.role === 'DIRECTOR');
  const actors = series.credits.filter((c) => c.role === 'ACTOR');
  const statusLabel = STATUS_LABELS[series.status] || series.status;

  return (
    <Box>
      {/* Backdrop header — بک‌دراپ با next/image برای بهینه‌سازی و LCP بهتر */}
      <Box
        sx={{
          position: 'relative',
          minHeight: { xs: 320, md: 440 },
          overflow: 'hidden',
        }}
      >
        {series.backdropPath && (
          <Image
            src={series.backdropPath}
            alt={series.title}
            fill
            priority
            sizes='100vw'
            style={{ objectFit: 'cover', objectPosition: 'center' }}
          />
        )}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to top, rgba(10,10,10,1) 5%, rgba(10,10,10,0.55) 60%, rgba(10,10,10,0.35))',
          }}
        />
        <Container
          maxWidth='xl'
          sx={{ position: 'relative', zIndex: 1, pt: { xs: 10, md: 16 } }}
        >
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, sm: 4, md: 3 }}>
              {series.posterPath && (
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: 260,
                    aspectRatio: '2/3',
                    borderRadius: 2,
                    overflow: 'hidden',
                    boxShadow: 6,
                  }}
                >
                  <Image
                    src={series.posterPath}
                    alt={series.title}
                    fill
                    sizes='(max-width: 600px) 100vw, 260px'
                    style={{ objectFit: 'cover' }}
                  />
                </Box>
              )}
            </Grid>
            <Grid size={{ xs: 12, sm: 8, md: 9 }}>
              <Typography variant='h3' component='h1' sx={{ fontWeight: 'bold' }}>
                {series.title}
              </Typography>
              {series.originalTitle && series.originalTitle !== series.title && (
                <Typography variant='h6' sx={{ color: 'grey.400', mt: 0.5 }}>
                  {series.originalTitle}
                </Typography>
              )}
              {series.tagline && (
                <Typography
                  variant='subtitle1'
                  sx={{ color: 'grey.300', fontStyle: 'italic', mt: 1 }}
                >
                  {series.tagline}
                </Typography>
              )}

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                {firstAirYear && <Chip label={firstAirYear} variant='outlined' />}
                {series.numberOfSeasons != null && (
                  <Chip
                    label={`${series.numberOfSeasons} فصل`}
                    variant='outlined'
                  />
                )}
                {totalEpisodes > 0 && (
                  <Chip label={`${totalEpisodes} قسمت`} variant='outlined' />
                )}
                <Chip label={statusLabel} variant='outlined' />
                {series.imdbRating != null && (
                  <Chip
                    icon={<StarIcon sx={{ color: '#f5c518' }} />}
                    label={`IMDb ${series.imdbRating}`}
                    variant='outlined'
                  />
                )}
                {series.rottenTomatoesScore != null && (
                  <Chip
                    label={`Rotten Tomatoes ${series.rottenTomatoesScore}٪`}
                    variant='outlined'
                  />
                )}
                {series.genres.map((genre) => (
                  <Chip
                    key={genre.id}
                    label={genre.name}
                    color='primary'
                    variant='outlined'
                  />
                ))}
              </Box>

              <RatingWidget targetType='series' targetId={series.id} />
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth='xl' sx={{ py: 4 }}>
        {series.description && (
          <>
            <Typography variant='h5' sx={{ fontWeight: 'bold', mb: 1.5 }}>
              خلاصه داستان
            </Typography>
            <Typography
              variant='body1'
              sx={{ color: 'grey.300', lineHeight: 2, maxWidth: 900 }}
            >
              {series.description}
            </Typography>
          </>
        )}

        {directors.length > 0 && (
          <>
            <Typography variant='h5' sx={{ fontWeight: 'bold', mt: 4, mb: 1.5 }}>
              کارگردان
            </Typography>
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              {directors.map((credit) => (
                <Box
                  key={credit.person.id}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}
                >
                  <Avatar src={credit.person.imageUrl || undefined}>
                    {credit.person.name.charAt(0)}
                  </Avatar>
                  <Typography>{credit.person.name}</Typography>
                </Box>
              ))}
            </Box>
          </>
        )}

        {actors.length > 0 && (
          <>
            <Typography variant='h5' sx={{ fontWeight: 'bold', mt: 4, mb: 1.5 }}>
              بازیگران
            </Typography>
            <Grid container spacing={2}>
              {actors.map((credit) => (
                <Grid key={credit.person.id} size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar
                      src={credit.person.imageUrl || undefined}
                      sx={{ width: 48, height: 48 }}
                    >
                      {credit.person.name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant='body2'>{credit.person.name}</Typography>
                      {credit.characterName && (
                        <Typography variant='caption' sx={{ color: 'grey.500' }}>
                          {credit.characterName}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </>
        )}

        {series.seasons.length > 0 && (
          <>
            <Typography variant='h5' sx={{ fontWeight: 'bold', mt: 5, mb: 2 }}>
              فصل‌ها و قسمت‌ها
            </Typography>
            {series.seasons.map((season) => (
              <Accordion
                key={season.id}
                sx={{
                  bgcolor: '#1c1c1c',
                  color: 'white',
                  mb: 1.5,
                  '&:before': { display: 'none' },
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'grey.300' }} />}>
                  <Typography sx={{ fontWeight: 'bold' }}>
                    {season.name || `فصل ${season.seasonNumber}`}
                  </Typography>
                  <Typography sx={{ color: 'grey.400', ml: 2 }}>
                    {season.episodes.length} قسمت
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {season.overview && (
                    <Typography
                      variant='body2'
                      sx={{ color: 'grey.300', lineHeight: 1.9, mb: 2 }}
                    >
                      {season.overview}
                    </Typography>
                  )}
                  {season.episodes.length === 0 ? (
                    <Typography variant='body2' sx={{ color: 'grey.500' }}>
                      قسمتی برای این فصل ثبت نشده است.
                    </Typography>
                  ) : (
                    season.episodes.map((episode) => (
                      <Box
                        key={episode.id}
                        sx={{
                          display: 'flex',
                          gap: 2,
                          py: 1.5,
                          borderBottom: '1px solid rgba(255,255,255,0.08)',
                          '&:last-of-type': { borderBottom: 'none' },
                        }}
                      >
                        {episode.stillPath && (
                          <Box
                            sx={{
                              position: 'relative',
                              width: 140,
                              height: 79,
                              borderRadius: 1,
                              overflow: 'hidden',
                              flexShrink: 0,
                              display: { xs: 'none', sm: 'block' },
                            }}
                          >
                            <Image
                              src={episode.stillPath}
                              alt={episode.title}
                              fill
                              sizes='140px'
                              style={{ objectFit: 'cover' }}
                            />
                          </Box>
                        )}
                        <Box>
                          <Typography variant='subtitle2' sx={{ fontWeight: 'bold' }}>
                            {episode.episodeNumber}. {episode.title}
                            {episode.runtime != null && (
                              <Typography
                                component='span'
                                variant='caption'
                                sx={{ color: 'grey.500', ml: 1 }}
                              >
                                {episode.runtime} دقیقه
                              </Typography>
                            )}
                          </Typography>
                          {episode.overview && (
                            <Typography
                              variant='body2'
                              sx={{ color: 'grey.400', lineHeight: 1.8, mt: 0.5 }}
                            >
                              {episode.overview}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    ))
                  )}
                </AccordionDetails>
              </Accordion>
            ))}
          </>
        )}

        <CommentsSection targetType='series' targetId={series.id} />

        <Button
          component={Link}
          href='/series'
          startIcon={<ArrowBackIcon />}
          variant='outlined'
          sx={{ mt: 5 }}
        >
          بازگشت به لیست سریال‌ها
        </Button>
      </Container>
    </Box>
  );
}
