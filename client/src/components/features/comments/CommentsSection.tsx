'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useSelector } from 'react-redux';
import { apiDelete, apiGet, apiPost } from '@/lib/apiHelper';
import type { ApiError } from '@/lib/apiHelper';
import { selectCurrentUser } from '@/store/slices/authSlice';
import { logger } from '@/lib/logger';

export type CommentTargetType = 'movie' | 'series';

interface CommentUser {
  id: string;
  name: string;
  profilePictureUrl: string | null;
}

interface CommentItem {
  id: string;
  text: string;
  createdAt: string;
  user: CommentUser;
}

interface CommentsSectionProps {
  targetType: CommentTargetType;
  targetId: string;
}

export default function CommentsSection({
  targetType,
  targetId,
}: CommentsSectionProps) {
  const currentUser = useSelector(selectCurrentUser);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const loadComments = useCallback(async () => {
    try {
      setIsLoading(true);
      const responseData = await apiGet(
        `/comments/${targetType}/${targetId}`
      );
      if (responseData?.status === 'success' && responseData?.data) {
        const data = responseData.data as unknown as {
          comments: CommentItem[];
          total: number;
        };
        setComments(data.comments ?? []);
        setTotal(data.total ?? 0);
      }
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'خطا در دریافت دیدگاه‌ها');
    } finally {
      setIsLoading(false);
    }
  }, [targetType, targetId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handlePost = async () => {
    const text = draft.trim();
    if (!text) return;
    setIsPosting(true);
    setError(null);
    try {
      await apiPost('/comments', { targetType, targetId, text });
      setDraft('');
      await loadComments();
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'خطا در ثبت دیدگاه');
    } finally {
      setIsPosting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await apiDelete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      setTotal((prev) => Math.max(0, prev - 1));
    } catch (err) {
      const apiError = err as ApiError;
      logger.error('Failed to delete comment:', apiError);
      setError(apiError.message || 'خطا در حذف دیدگاه');
    }
  };

  return (
    <Box sx={{ mt: 6 }}>
      <Typography variant='h5' sx={{ fontWeight: 'bold', mb: 2 }}>
        دیدگاه‌ها {total > 0 && `(${total})`}
      </Typography>

      {error && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {currentUser ? (
        <Box sx={{ mb: 4 }}>
          <TextField
            fullWidth
            multiline
            minRows={3}
            placeholder='دیدگاه خود را بنویسید...'
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.04)' },
            }}
          />
          <Button
            variant='contained'
            onClick={handlePost}
            disabled={isPosting || !draft.trim()}
            sx={{ mt: 1.5 }}
          >
            {isPosting ? <CircularProgress size={20} /> : 'ثبت دیدگاه'}
          </Button>
        </Box>
      ) : (
        <Alert severity='info' sx={{ mb: 4 }}>
          برای ثبت دیدگاه ابتدا{' '}
          <Link href='/login' style={{ color: 'inherit', fontWeight: 'bold' }}>
            وارد حساب کاربری
          </Link>{' '}
          شوید.
        </Alert>
      )}

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : comments.length === 0 ? (
        <Typography sx={{ color: 'grey.400' }}>
          هنوز دیدگاهی ثبت نشده است؛ اولین نفر باشید.
        </Typography>
      ) : (
        comments.map((comment) => (
          <Box
            key={comment.id}
            sx={{
              display: 'flex',
              gap: 2,
              py: 2,
              borderBottom: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <Avatar src={comment.user.profilePictureUrl || undefined}>
              {comment.user.name?.charAt(0)}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Box
                sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}
              >
                <Typography variant='subtitle2' sx={{ fontWeight: 'bold' }}>
                  {comment.user.name}
                </Typography>
                <Typography variant='caption' sx={{ color: 'grey.400' }}>
                  {new Date(comment.createdAt).toLocaleDateString('fa-IR')}
                </Typography>
                {currentUser && currentUser.id === comment.user.id && (
                  <IconButton
                    size='small'
                    onClick={() => handleDelete(comment.id)}
                    aria-label='حذف دیدگاه'
                    sx={{ color: 'grey.400' }}
                  >
                    <DeleteOutlineIcon fontSize='small' />
                  </IconButton>
                )}
              </Box>
              <Typography
                variant='body2'
                sx={{ color: 'grey.200', lineHeight: 1.9, mt: 0.5 }}
              >
                {comment.text}
              </Typography>
            </Box>
          </Box>
        ))
      )}
    </Box>
  );
}
