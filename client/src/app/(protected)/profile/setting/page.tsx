'use client';

// B4: this page was a 0-byte file — /profile/setting returned 500.
// It is a real settings form backed by the existing profile endpoints
// (PUT /users/profile and PUT /users/profile/picture via profileSlice).
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';

import { AppDispatch } from '@/store/store';
import { selectCurrentUser } from '@/store/slices/authSlice';
import {
  clearProfileError,
  selectProfileError,
  selectProfileIsLoadingImageUpload,
  selectProfileIsLoadingUpdate,
  updateUserProfile,
  uploadProfilePicture,
} from '@/store/slices/profileSlice';
import { Gender } from '@/types';

export default function ProfileSettingPage() {
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector(selectCurrentUser);
  const isLoadingUpdate = useSelector(selectProfileIsLoadingUpdate);
  const isLoadingImageUpload = useSelector(selectProfileIsLoadingImageUpload);
  const profileError = useSelector(selectProfileError);

  const [name, setName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setDateOfBirth(
        currentUser.dateOfBirth
          ? new Date(currentUser.dateOfBirth).toISOString().substring(0, 10)
          : ''
      );
      setGender(currentUser.gender || '');
    }
  }, [currentUser]);

  useEffect(() => {
    return () => {
      dispatch(clearProfileError());
    };
  }, [dispatch]);

  const handleGenderChange = (event: SelectChangeEvent<string>) => {
    setGender(event.target.value as Gender | '');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaved(false);
    const result = await dispatch(
      updateUserProfile({
        name: name.trim() || undefined,
        dateOfBirth: dateOfBirth || null,
        gender: gender || null,
      })
    );
    if (updateUserProfile.fulfilled.match(result)) {
      setSaved(true);
    }
  };

  const handlePictureChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      setSaved(false);
      const result = await dispatch(uploadProfilePicture(file));
      if (uploadProfilePicture.fulfilled.match(result)) {
        setSaved(true);
      }
    }
    event.target.value = '';
  };

  if (!currentUser) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Paper
      elevation={2}
      sx={{ p: { xs: 2, md: 4 }, bgcolor: 'rgba(30,30,30,0.8)', borderRadius: 2 }}
    >
      <Typography variant='h5' component='h1' sx={{ fontWeight: 'bold', mb: 3 }}>
        تنظیمات حساب
      </Typography>

      {profileError && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {profileError.message}
        </Alert>
      )}
      {saved && (
        <Alert severity='success' sx={{ mb: 2 }}>
          تغییرات با موفقیت ذخیره شد.
        </Alert>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Avatar
          src={currentUser.profilePictureUrl || undefined}
          sx={{ width: 72, height: 72 }}
        >
          {(currentUser.name || currentUser.email || '?').charAt(0)}
        </Avatar>
        <Box>
          <Typography variant='body2' sx={{ color: 'grey.400', mb: 1 }}>
            عکس پروفایل
          </Typography>
          <Button
            variant='outlined'
            component='label'
            disabled={isLoadingImageUpload}
          >
            {isLoadingImageUpload ? 'در حال آپلود…' : 'تغییر عکس'}
            <input
              type='file'
              hidden
              accept='image/jpeg,image/png,image/webp,image/gif'
              onChange={handlePictureChange}
            />
          </Button>
        </Box>
      </Box>

      <Box component='form' onSubmit={handleSubmit} sx={{ maxWidth: 480 }}>
        <TextField
          label='نام نمایشی'
          value={name}
          onChange={(e) => setName(e.target.value)}
          fullWidth
          margin='normal'
        />
        <TextField
          label='ایمیل'
          value={currentUser.email || ''}
          fullWidth
          margin='normal'
          disabled
          helperText='ایمیل قابل تغییر نیست.'
        />
        <TextField
          label='تاریخ تولد'
          type='date'
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
          fullWidth
          margin='normal'
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <FormControl fullWidth margin='normal'>
          <InputLabel>جنسیت</InputLabel>
          <Select value={gender} onChange={handleGenderChange} label='جنسیت'>
            <MenuItem value=''>
              <em>مشخص نشده</em>
            </MenuItem>
            <MenuItem value={Gender.MALE}>مرد</MenuItem>
            <MenuItem value={Gender.FEMALE}>زن</MenuItem>
          </Select>
        </FormControl>

        <Button
          type='submit'
          variant='contained'
          disabled={isLoadingUpdate}
          sx={{ mt: 3 }}
        >
          {isLoadingUpdate ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
        </Button>
      </Box>
    </Paper>
  );
}
