'use client';

// بازیگران در این سیستم endpoint مدیریت مستقلی ندارند: رکوردهای اشخاص
// (Person) هنگام ایمپورت فیلم و سریال از TMDB به‌صورت خودکار ساخته
// می‌شوند و فقط داخل جزئیات همان آثار (بخش عوامل) دیده می‌شوند. به همین
// دلیل این صفحه صادقانه توضیح می‌دهد که مدیریت مستقیم بازیگر وجود
// ندارد، به‌جای اینکه یک CRUD ساختگی با endpoint ناموجود بسازد.
import React from 'react';
import Link from 'next/link';
import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';

export default function AdminActorsPage() {
  return (
    <Box>
      <Typography
        variant='h4'
        component='h1'
        sx={{ fontWeight: 'bold', mb: 3, display: 'flex', gap: 1.5, alignItems: 'center' }}
      >
        <PeopleIcon />
        مدیریت بازیگران
      </Typography>

      <Paper sx={{ p: 4, bgcolor: '#1e1e1e', borderRadius: 2 }}>
        <Alert severity='info' sx={{ mb: 3 }}>
          بازیگران به‌صورت خودکار از TMDB ساخته می‌شوند.
        </Alert>
        <Typography sx={{ color: 'grey.300', lineHeight: 2.2, mb: 3 }}>
          برای اشخاص (بازیگران و عوامل) در بک‌اند endpoint فهرست یا مدیریت
          مستقلی وجود ندارد. هر بار که یک فیلم یا سریال از TMDB ایمپورت
          می‌شود، رکورد بازیگران و عوامل آن اثر به‌صورت خودکار در دیتابیس
          ساخته یا به‌روزرسانی می‌شود و در صفحه جزئیات همان اثر، بخش
          «بازیگران و عوامل»، نمایش داده می‌شود. برای دیدن یا اصلاح عوامل
          یک اثر، از صفحه ویرایش همان فیلم یا سریال استفاده کنید.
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
