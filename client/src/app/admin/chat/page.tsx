'use client';

// B4: this page was a 0-byte file — /admin/chat returned 500.
// Honest state: there is no chat backend at all (no model, no endpoints,
// no realtime layer) — the empty server scaffolding was removed in the
// server cleanup. This page states that plainly instead of rendering a
// fake chat UI.
import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';

export default function AdminChatPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant='h5' component='h1' sx={{ fontWeight: 'bold', mb: 2 }}>
        گفت‌وگوها
      </Typography>
      <Paper
        elevation={2}
        sx={{ p: { xs: 3, md: 5 }, borderRadius: 2, textAlign: 'center' }}
      >
        <ChatIcon sx={{ fontSize: 52, color: 'grey.500', mb: 2 }} />
        <Typography variant='h6' sx={{ mb: 1.5 }}>
          بخش گفت‌وگو هنوز فعال نیست
        </Typography>
        <Typography sx={{ color: 'grey.400', maxWidth: 560, mx: 'auto', lineHeight: 2 }}>
          برای گفت‌وگوی کاربران هیچ زیرساختی در سرور وجود ندارد (نه مدل
          داده، نه API و نه لایه بلادرنگ)؛ بنابراین گفت‌وگویی برای نمایش
          یا پاسخ‌گویی وجود ندارد.
        </Typography>
      </Paper>
    </Box>
  );
}
