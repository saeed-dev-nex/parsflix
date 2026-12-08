'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { Box, Button, Container, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { logger } from '@/lib/logger';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error('App error boundary:', error);
  }, [error]);

  return (
    <Container maxWidth='sm' sx={{ py: 10, textAlign: 'center' }}>
      <ErrorOutlineIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
      <Typography variant='h4' component='h1' sx={{ fontWeight: 'bold', mb: 2 }}>
        مشکلی پیش آمد
      </Typography>
      <Typography sx={{ color: 'grey.300', lineHeight: 2, mb: 4 }}>
        متأسفیم، هنگام نمایش این صفحه خطایی رخ داد. لطفاً دوباره تلاش کنید؛
        اگر مشکل ادامه داشت، چند دقیقه دیگر برگردید.
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
        <Button variant='contained' onClick={() => reset()}>
          تلاش دوباره
        </Button>
        <Button component={Link} href='/' variant='outlined'>
          بازگشت به خانه
        </Button>
      </Box>
    </Container>
  );
}
