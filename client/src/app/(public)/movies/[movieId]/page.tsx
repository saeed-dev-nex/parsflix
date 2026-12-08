'use client';

// B5: the movie detail route did not exist — the only file was a stray
// 0-byte `movies/[movieId].tsx` next to the folder (not a route), so
// /movies/<id> returned 404 while the backend detail endpoint worked.
// This page consumes GET /public-movies/:idOrTmdbId (accepts the internal
// CUID or the TMDB id), which now returns 200 after the B1 fix.
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Grid,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StarIcon from '@mui/icons-material/Star';
import { apiGet } from '@/lib/apiHelper';
import type { ApiError } from '@/lib/apiHelper';
import CommentsSection from '@/components/features/comments/CommentsSection';
import RatingWidget from '@/components/features/comments/RatingWidget';

interface MovieCredit {
  role: string;
  characterName: string | null;
  person: { id: string; name: string; imageUrl: string | null };
}

interface MovieDetails {
  id: string;
  tmdbId: number;
  title: string;
  originalTitle: string | null;
  tagline: string | null;
  description: string | null;
  releaseDate: string | null;
  runtime: number | null;
  originalLanguage: string | null;
  imdbId: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  trailerUrl: string | null;
  imdbRating: number | null;
  rottenTomatoesScore: number | null;
  genres: { id: string; name: string; imageUrl: string | null }[];
  credits: MovieCredit[];
}

export default function MovieDetailsPage() {
  const params = useParams<{ movieId: string }>();
  const movieId = params?.movieId;

  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!movieId) return;
    let cancelled = false;
    (async () => {
      try {
        const responseData = await apiGet(`/public-movies/${movieId}`);
        if (!cancelled && responseData?.status === 'success') {
          setMovie(responseData.data as unknown as MovieDetails);
        }
      } catch (err) {
        if (!cancelled) {
          const apiError = err as ApiError;
          setError(
            apiError.status === 404
              ? 'فیلمی با این شناسه یافت نشد.'
              : apiError.message || 'خطا در دریافت جزئیات فیلم'
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [movieId]);

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !movie) {
    return (
      <Container maxWidth='md' sx={{ py: 6 }}>
        <Alert severity='error' sx={{ mb: 3 }}>
          {error || 'فیلمی یافت نشد.'}
        </Alert>
        <Button
          component={Link}
          href='/movies'
          startIcon={<ArrowBackIcon />}
          variant='outlined'
        >
          بازگشت به لیست فیلم‌ها
        </Button>
      </Container>
    );
  }

  const releaseYear = movie.releaseDate
    ? new Date(movie.releaseDate).getFullYear()
    : null;
  // trailerUrl comes from admin-entered data: only allow http(s) URLs so a
  // stored value like `javascript:...` can never become a clickable href.
  const safeTrailerUrl =
    movie.trailerUrl &&
    (movie.trailerUrl.startsWith('https://') ||
      movie.trailerUrl.startsWith('http://'))
      ? movie.trailerUrl
      : null;
  const directors = movie.credits.filter((c) => c.role === 'DIRECTOR');
  const actors = movie.credits.filter((c) => c.role === 'ACTOR');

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
        {movie.backdropPath && (
          <Image
            src={movie.backdropPath}
            alt={movie.title}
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
              {movie.posterPath && (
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
                    src={movie.posterPath}
                    alt={movie.title}
                    fill
                    sizes='(max-width: 600px) 100vw, 260px'
                    style={{ objectFit: 'cover' }}
                  />
                </Box>
              )}
            </Grid>
            <Grid size={{ xs: 12, sm: 8, md: 9 }}>
              <Typography variant='h3' component='h1' sx={{ fontWeight: 'bold' }}>
                {movie.title}
              </Typography>
              {movie.originalTitle && movie.originalTitle !== movie.title && (
                <Typography variant='h6' sx={{ color: 'grey.400', mt: 0.5 }}>
                  {movie.originalTitle}
                </Typography>
              )}
              {movie.tagline && (
                <Typography
                  variant='subtitle1'
                  sx={{ color: 'grey.300', fontStyle: 'italic', mt: 1 }}
                >
                  {movie.tagline}
                </Typography>
              )}

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                {releaseYear && <Chip label={releaseYear} variant='outlined' />}
                {movie.runtime && (
                  <Chip label={`${movie.runtime} دقیقه`} variant='outlined' />
                )}
                {movie.imdbRating != null && (
                  <Chip
                    icon={<StarIcon sx={{ color: '#f5c518' }} />}
                    label={`IMDb ${movie.imdbRating}`}
                    variant='outlined'
                  />
                )}
                {movie.rottenTomatoesScore != null && (
                  <Chip
                    label={`Rotten Tomatoes ${movie.rottenTomatoesScore}٪`}
                    variant='outlined'
                  />
                )}
                {movie.genres.map((genre) => (
                  <Chip
                    key={genre.id}
                    label={genre.name}
                    color='primary'
                    variant='outlined'
                  />
                ))}
              </Box>

              {safeTrailerUrl && (
                <Button
                  href={safeTrailerUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  variant='contained'
                  startIcon={<PlayArrowIcon />}
                  sx={{ mt: 3 }}
                >
                  تماشای تریلر
                </Button>
              )}

              <RatingWidget targetType='movie' targetId={movie.id} />
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth='xl' sx={{ py: 4 }}>
        {movie.description && (
          <>
            <Typography variant='h5' sx={{ fontWeight: 'bold', mb: 1.5 }}>
              خلاصه داستان
            </Typography>
            <Typography
              variant='body1'
              sx={{ color: 'grey.300', lineHeight: 2, maxWidth: 900 }}
            >
              {movie.description}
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

        <CommentsSection targetType='movie' targetId={movie.id} />

        <Button
          component={Link}
          href='/movies'
          startIcon={<ArrowBackIcon />}
          variant='outlined'
          sx={{ mt: 5 }}
        >
          بازگشت به لیست فیلم‌ها
        </Button>
      </Container>
    </Box>
  );
}
