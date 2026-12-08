'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Box, CircularProgress, Rating, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { apiGet, apiPost } from '@/lib/apiHelper';
import type { ApiError } from '@/lib/apiHelper';
import { selectCurrentUser } from '@/store/slices/authSlice';
import { logger } from '@/lib/logger';
import type { CommentTargetType } from './CommentsSection';

interface RatingWidgetProps {
  targetType: CommentTargetType;
  targetId: string;
}

interface RatingSummary {
  average: number | null;
  count: number;
  myScore: number | null;
}

export default function RatingWidget({
  targetType,
  targetId,
}: RatingWidgetProps) {
  const currentUser = useSelector(selectCurrentUser);
  const [summary, setSummary] = useState<RatingSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPosting, setIsPosting] = useState(false);

  const loadRatings = useCallback(async () => {
    try {
      const responseData = await apiGet(
        `/ratings/${targetType}/${targetId}`
      );
      if (responseData?.status === 'success' && responseData?.data) {
        setSummary(responseData.data as unknown as RatingSummary);
      }
    } catch (err) {
      logger.error('Failed to load ratings:', err as ApiError);
    } finally {
      setIsLoading(false);
    }
  }, [targetType, targetId]);

  useEffect(() => {
    loadRatings();
  }, [loadRatings]);

  const handleChange = async (_: React.SyntheticEvent, value: number | null) => {
    if (!currentUser || value == null) return;
    setIsPosting(true);
    try {
      await apiPost('/ratings', {
        targetType,
        targetId,
        score: Math.round(value),
      });
      await loadRatings();
    } catch (err) {
      logger.error('Failed to post rating:', err as ApiError);
    } finally {
      setIsPosting(false);
    }
  };

  if (isLoading) {
    return <CircularProgress size={20} />;
  }

  const displayValue = summary?.myScore ?? summary?.average ?? 0;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 2 }}>
      <Rating
        name={`rating-${targetType}-${targetId}`}
        max={10}
        value={displayValue}
        onChange={handleChange}
        readOnly={!currentUser || isPosting}
        precision={1}
        sx={{
          direction: 'ltr',
          '& .MuiRating-iconFilled': { color: '#f5c518' },
          '& .MuiRating-iconEmpty': { color: 'rgba(255,255,255,0.35)' },
        }}
      />
      <Typography variant='body2' sx={{ color: 'grey.300' }}>
        {summary?.average != null
          ? `میانگین ${summary.average.toFixed(1)} از ۱۰`
          : 'هنوز امتیازی ثبت نشده'}{' '}
        ({summary?.count ?? 0} رأی)
        {summary?.myScore != null && ` — امتیاز شما: ${summary.myScore}`}
        {!currentUser && ' — برای امتیازدهی وارد شوید'}
      </Typography>
    </Box>
  );
}
