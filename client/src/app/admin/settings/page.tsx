'use client';

// B4: this page was a 0-byte file — /admin/settings returned 500.
// Honest state: there is no settings API — the application is configured
// exclusively through server environment variables, so there is nothing
// this page could persist. It documents exactly which variables control
// the deployment (names only, never values) instead of rendering a fake
// settings form whose saves would go nowhere.
import React from 'react';
import {
  Alert,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';

const ENV_ROWS: { name: string; description: string }[] = [
  { name: 'DATABASE_URL', description: 'رشته اتصال دیتابیس (سمت سرور)' },
  { name: 'JWT_SECRET', description: 'کلید امضای توکن‌های نشست' },
  { name: 'JWT_EXPIRES_IN', description: 'مدت اعتبار توکن نشست (پیش‌فرض سرور: ۷ روز)' },
  { name: 'FRONTEND_URL', description: 'آدرس مجاز فرانت‌اند برای CORS' },
  { name: 'TMDB_API_KEY', description: 'کلید API سرویس TMDB برای جستجو و افزودن محتوا' },
  {
    name: 'CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET',
    description: 'اتصال Cloudinary برای آپلود پوستر و بک‌دراپ',
  },
  {
    name: 'GOOGLE_APPLICATION_CREDENTIALS',
    description: 'مسیر فایل اعتبارنامه Firebase برای ورود با گوگل',
  },
  {
    name: 'NEXT_PUBLIC_FIREBASE_*',
    description: 'پیکربندی Firebase در سمت کلاینت (دکمه ورود با گوگل)',
  },
  {
    name: 'NEXT_PUBLIC_API_BASE_URL',
    description: 'آدرس پایه API برای کلاینت (پیش‌فرض: http://localhost:5001/api/v1)',
  },
];

export default function AdminSettingsPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant='h5' component='h1' sx={{ fontWeight: 'bold', mb: 2 }}>
        تنظیمات سایت
      </Typography>

      <Alert severity='info' sx={{ mb: 3 }}>
        در حال حاضر هیچ تنظیماتی از طریق پنل مدیریت قابل تغییر نیست؛
        پیکربندی برنامه فقط از طریق متغیرهای محیطی سرور انجام می‌شود.
        تغییر هر مورد نیازمند ویرایش فایل .env و راه‌اندازی مجدد سرور است.
      </Alert>

      <Paper elevation={2} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <SettingsIcon sx={{ color: 'grey.400' }} />
          <Typography variant='h6'>متغیرهای محیطی مؤثر</Typography>
        </Box>
        <Table size='small'>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>متغیر</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>کاربرد</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ENV_ROWS.map((row) => (
              <TableRow key={row.name}>
                <TableCell sx={{ fontFamily: 'monospace', direction: 'ltr', textAlign: 'left' }}>
                  {row.name}
                </TableCell>
                <TableCell>{row.description}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}
