'use client';

// B4: this page was a 0-byte file — /profile/favorites returned 500.
// Honest state: the data model has favorite relations (favoriteMovies /
// favoriteSeries / favoriteActors on User) but the API exposes NO
// endpoints to read or change them, and GET /users/profile does not
// include them — so there is nothing real to list yet. The page says so
// plainly and routes the user to the catalog instead of faking a list.
import React from 'react';
import Link from 'next/link';
import { Box, Button, Paper, Typography } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';

export default function ProfileFavoritesPage() {
  return (
    <Paper
      elevation={2}
      sx={{
        p: { xs: 3, md: 5 },
        bgcolor: 'rgba(30,30,30,0.8)',
        borderRadius: 2,
        textAlign: 'center',
      }}
    >
      <FavoriteIcon sx={{ fontSize: 56, color: 'grey.600', mb: 2 }} />
      <Typography variant='h5' component='h1' sx={{ fontWeight: 'bold', mb: 1.5 }}>
        علاقه‌مندی‌ها
      </Typography>
      <Typography sx={{ color: 'grey.400', maxWidth: 520, mx: 'auto', lineHeight: 2 }}>
        قابلیت علاقه‌مندی‌ها هنوز در دسترس نیست؛ در حال حاضر هیچ فیلمی در
        فهرست علاقه‌مندی‌های شما ثبت نشده است. به‌زودی می‌توانید فیلم‌ها و
        سریال‌های محبوبتان را اینجا نگه دارید.
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
        <Button component={Link} href='/movies' variant='contained'>
          مرور فیلم‌ها
        </Button>
        <Button component={Link} href='/series' variant='outlined'>
          مرور سریال‌ها
        </Button>
      </Box>
    </Paper>
  );
}
