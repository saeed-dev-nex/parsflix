'use client';

// کارگردان‌ها در این سیستم endpoint مدیریت مستقلی ندارند: رکوردهای
// اشخاص (Person) هنگام ایمپورت فیلم و سریال از TMDB به‌صورت خودکار
// ساخته می‌شوند و فقط داخل جزئیات همان آثار (بخش عوامل) دیده می‌شوند.
// این صفحه به‌جای CRUD ساختگی با endpoint ناموجود، همین واقعیت را
// صادقانه توضیح می‌دهد.
import React from 'react';
import Link from 'next/link';
import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import MovieCreationIcon from '@mui/icons-material/MovieCreation';

export default function AdminDirectorsPage() {
  return (
    <Box>
      <Typography
        variant='h4'
        component='h1'
        sx={{ fontWeight: 'bold', mb: 3, display: 'flex', gap: 1.5, alignItems: 'center' }}
      >
        <MovieCreationIcon />
        مدیریت کارگردان‌ها
      </Typography>

      <Paper sx={{ p: 4, bgcolor: '#1e1e1e', borderRadius: 2 }}>
        <Alert severity='info' sx={{ mb: 3 }}>
          کارگردان‌ها به‌صورت خودکار از TMDB ساخته می‌شوند.
        </Alert>
        <Typography sx={{ color: 'grey.300', lineHeight: 2.2, mb: 3 }}>
          برای اشخاص (کارگردان‌ها و عوامل) در بک‌اند endpoint فهرست یا
          مدیریت مستقلی وجود ندارد. هر بار که یک فیلم یا سریال از TMDB
          ایمپورت می‌شود، رکورد کارگردان و عوامل آن اثر به‌صورت خودکار در
          دیتابیس ساخته یا به‌روزرسانی می‌شود و در صفحه جزئیات همان اثر،
          بخش «بازیگران و عوامل»، نمایش داده می‌شود. برای دیدن یا اصلاح
          عوامل یک اثر، از صفحه ویرایش همان فیلم یا سریال استفاده کنید.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button component={Link} href='/admin/movies' variant='contained'>
            مدیریت فیلم‌ها
          </Button>
          <Button component={Link} href='/admin/series' variant='outlined'>
            مدیریت سریال‌ها
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
