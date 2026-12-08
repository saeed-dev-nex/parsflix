import React from 'react';
import Link from 'next/link';
import { Box, Button, Container, Typography } from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';

export default function NotFound() {
  return (
    <Container maxWidth='sm' sx={{ py: 10, textAlign: 'center' }}>
      <SearchOffIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
      <Typography variant='h4' component='h1' sx={{ fontWeight: 'bold', mb: 2 }}>
        صفحه پیدا نشد
      </Typography>
      <Typography sx={{ color: 'grey.300', lineHeight: 2, mb: 4 }}>
        صفحه‌ای که دنبالش هستید وجود ندارد یا منتقل شده است. از صفحه اصلی
        می‌توانید به تازه‌ترین فیلم‌ها و سریال‌ها برسید.
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
        <Button component={Link} href='/' variant='contained'>
          بازگشت به خانه
        </Button>
        <Button component={Link} href='/movies' variant='outlined'>
          مرور فیلم‌ها
        </Button>
      </Box>
    </Container>
  );
}
