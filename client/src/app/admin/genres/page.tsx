'use client';

// مدیریت ژانرها: فهرست از GET /genres، ساخت با POST /genres و حذف با
// DELETE /genres/:id. (رابط ساده با apiHelper + state لوکال، هم‌سبک با
// سایر صفحات ادمین.)
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { apiDelete, apiGet, apiPost } from '@/lib/apiHelper';
import type { ApiError } from '@/lib/apiHelper';
import { logger } from '@/lib/logger';
import { Genre } from '@/types';

export default function AdminGenresPage() {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadGenres = useCallback(async () => {
    try {
      setIsLoading(true);
      const responseData = await apiGet('/genres');
      if (responseData?.status === 'success' && responseData?.data) {
        const data = responseData.data as unknown as { genres: Genre[] };
        setGenres(data.genres ?? []);
      }
    } catch (err) {
      const apiError = err as ApiError;
      logger.error('Failed to load genres:', apiError);
      setError(apiError.message || 'خطا در دریافت ژانرها');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGenres();
  }, [loadGenres]);

  const handleCreate = async () => {
    const name = newName.trim();
    if (!name) return;
    setIsSaving(true);
    setError(null);
    try {
      await apiPost('/genres', { name });
      setSuccess(`ژانر «${name}» ساخته شد.`);
      setNewName('');
      setDialogOpen(false);
      await loadGenres();
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'خطا در ساخت ژانر');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (genre: Genre) => {
    if (
      !window.confirm(
        `ژانر «${genre.name}» حذف شود؟ این کار قابل بازگشت نیست.`
      )
    ) {
      return;
    }
    setError(null);
    try {
      await apiDelete(`/genres/${genre.id}`);
      setSuccess(`ژانر «${genre.name}» حذف شد.`);
      await loadGenres();
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'خطا در حذف ژانر');
    }
  };

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant='h4' component='h1' sx={{ fontWeight: 'bold' }}>
          مدیریت ژانرها
        </Typography>
        <Button
          variant='contained'
          startIcon={<AddIcon />}
          onClick={() => setDialogOpen(true)}
        >
          ژانر جدید
        </Button>
      </Box>

      {error && (
        <Alert severity='error' sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert
          severity='success'
          sx={{ mb: 2 }}
          onClose={() => setSuccess(null)}
        >
          {success}
        </Alert>
      )}

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : genres.length === 0 ? (
        <Typography sx={{ color: 'grey.400', py: 4 }}>
          ژانری ثبت نشده است.
        </Typography>
      ) : (
        <TableContainer component={Paper} sx={{ bgcolor: '#1e1e1e' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: 'grey.300' }}>نام</TableCell>
                <TableCell sx={{ color: 'grey.300' }}>شناسه TMDB</TableCell>
                <TableCell sx={{ color: 'grey.300' }} align='left'>
                  عملیات
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {genres.map((genre) => (
                <TableRow key={genre.id} hover>
                  <TableCell sx={{ color: 'grey.100' }}>
                    {genre.name}
                  </TableCell>
                  <TableCell sx={{ color: 'grey.300' }}>
                    {genre.tmdbId ?? '—'}
                  </TableCell>
                  <TableCell align='left'>
                    <Tooltip title='حذف ژانر'>
                      <IconButton
                        color='error'
                        aria-label={`حذف ژانر ${genre.name}`}
                        onClick={() => handleDelete(genre)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth='sm'
        fullWidth
        PaperProps={{ sx: { bgcolor: '#1e1e1e' } }}
      >
        <DialogTitle>ژانر جدید</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label='نام ژانر'
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>انصراف</Button>
          <Button
            variant='contained'
            onClick={handleCreate}
            disabled={isSaving || !newName.trim()}
          >
            {isSaving ? <CircularProgress size={20} /> : 'ساخت ژانر'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
