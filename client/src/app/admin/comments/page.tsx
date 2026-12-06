'use client';

// B4: this page was a 0-byte file — /admin/comments returned 500.
// Honest state: comment moderation has NO backend — the server's comment
// controller/service/route files were empty scaffolding (removed in the
// server cleanup) and no comment endpoints are registered. There is
// nothing real to moderate yet, so the page says so instead of faking a
// moderation queue.
import React from 'react';
import { Alert, Box, Paper, Typography } from '@mui/material';
import CommentIcon from '@mui/icons-material/Comment';

export default function AdminCommentsPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant='h5' component='h1' sx={{ fontWeight: 'bold', mb: 2 }}>
        مدیریت نظرات
      </Typography>
      <Paper
        elevation={2}
        sx={{ p: { xs: 3, md: 5 }, borderRadius: 2, textAlign: 'center' }}
      >
        <CommentIcon sx={{ fontSize: 52, color: 'grey.500', mb: 2 }} />
        <Typography variant='h6' sx={{ mb: 1.5 }}>
          بخش نظرات هنوز فعال نیست
        </Typography>
        <Typography sx={{ color: 'grey.400', maxWidth: 560, mx: 'auto', lineHeight: 2 }}>
          برای نظرات کاربران هنوز هیچ API یا صف بررسی در سرور پیاده‌سازی
          نشده است؛ به همین دلیل نظری برای مدیریت وجود ندارد. پس از
          پیاده‌سازی بخش نظرات در بک‌اند، صف بررسی و ابزارهای مدیریت
          (تأیید، رد و حذف) اینجا نمایش داده می‌شود.
        </Typography>
      </Paper>
      <Alert severity='info' sx={{ mt: 3 }}>
        مدل Comment در دیتابیس تعریف شده است، اما سرویس و روت‌های آن هنوز
        ساخته نشده‌اند.
      </Alert>
    </Box>
  );
}
