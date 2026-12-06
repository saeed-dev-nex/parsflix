'use client';

// B4: this page was a 0-byte file — /profile/watchlist returned 500.
// Honest state: unlike favorites, a watchlist does not exist anywhere in
// the backend — there is no Watchlist model or endpoint in the API — so
// this page cannot list anything real yet. It says so plainly and routes
// the user to the catalog instead of faking a list.
import React from 'react';
import Link from 'next/link';
import { Box, Button, Paper, Typography } from '@mui/material';
import BookmarkIcon from '@mui/icons-material/Bookmark';

export default function ProfileWatchlistPage() {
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
      <BookmarkIcon sx={{ fontSize: 56, color: 'grey.600', mb: 2 }} />
      <Typography variant='h5' component='h1' sx={{ fontWeight: 'bold', mb: 1.5 }}>
        لیست تماشا
      </Typography>
      <Typography sx={{ color: 'grey.400', maxWidth: 520, mx: 'auto', lineHeight: 2 }}>
        لیست تماشا هنوز در دسترس نیست؛ در حال حاضر عنوانی در لیست تماشای
        شما وجود ندارد. به‌زودی می‌توانید فیلم‌ها و سریال‌هایی را که
        می‌خواهید بعداً ببینید اینجا ذخیره کنید.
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
