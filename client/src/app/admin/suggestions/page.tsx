'use client';

// B4: this page was a 0-byte file — /admin/suggestions returned 500.
// Honest state: content suggestions have NO backend — the server's
// suggestion controller/service/route files were empty scaffolding
// (removed in the server cleanup) and no suggestion endpoints are
// registered. The page says so instead of faking a suggestion inbox.
import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import LightbulbIcon from '@mui/icons-material/Lightbulb';

export default function AdminSuggestionsPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant='h5' component='h1' sx={{ fontWeight: 'bold', mb: 2 }}>
        پیشنهادهای کاربران
      </Typography>
      <Paper
        elevation={2}
        sx={{ p: { xs: 3, md: 5 }, borderRadius: 2, textAlign: 'center' }}
      >
        <LightbulbIcon sx={{ fontSize: 52, color: 'grey.500', mb: 2 }} />
        <Typography variant='h6' sx={{ mb: 1.5 }}>
          بخش پیشنهادها هنوز فعال نیست
        </Typography>
        <Typography sx={{ color: 'grey.400', maxWidth: 560, mx: 'auto', lineHeight: 2 }}>
          کاربران هنوز راهی برای ثبت پیشنهاد محتوا ندارند و در سرور هم
          APIای برای دریافت یا بررسی پیشنهادها پیاده‌سازی نشده است؛ به
          همین دلیل صندوق پیشنهادها خالی است. پس از پیاده‌سازی این بخش در
          بک‌اند، پیشنهادهای دریافتی اینجا فهرست می‌شوند.
        </Typography>
      </Paper>
    </Box>
  );
}
