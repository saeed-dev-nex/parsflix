import { logger } from '@/lib/logger';
// client/src/store/slices/profileSlice.ts
import type { ApiError } from '@/lib/apiHelper';
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiDelete, apiGet, apiPost, apiPut, apiPutFormData } from '@/lib/apiHelper';
import {
  User,
  AuthError,
  UpdateUserProfilePayload,
  MediaItem,
  PublicSeriesListItem,
} from '@/types'; // تایپ‌های لازم
import { RootState } from '../store';

// --- Favorites ---
export type FavoriteType = 'movie' | 'series' | 'actor';

export interface FavoriteActor {
  id: string;
  name: string;
  imageUrl: string | null;
}

export interface FavoritesData {
  movies: MediaItem[];
  series: PublicSeriesListItem[];
  actors: FavoriteActor[];
}

const emptyFavorites: FavoritesData = { movies: [], series: [], actors: [] };

// --- State ---
interface ProfileState {
  isLoadingUpdate: boolean; // لودینگ آپدیت اطلاعات متنی
  isLoadingImageUpload: boolean; // لودینگ آپدیت عکس
  error: AuthError | null;
  successMessage: string | null;
  favorites: FavoritesData;
  favoriteMovieIds: string[];
  favoriteSeriesIds: string[];
  favoriteActorIds: string[];
  isLoadingFavorites: boolean;
}

const initialState: ProfileState = {
  isLoadingUpdate: false,
  isLoadingImageUpload: false,
  error: null,
  successMessage: null,
  favorites: emptyFavorites,
  favoriteMovieIds: [],
  favoriteSeriesIds: [],
  favoriteActorIds: [],
  isLoadingFavorites: false,
};

// --- Thunks ---

// Thunk آپدیت اطلاعات پروفایل (مثل نام، تاریخ تولد، جنسیت)
// خروجی آن User آپدیت شده است تا authSlice بتواند state.user را آپدیت کند
export const updateUserProfile = createAsyncThunk<
  User,
  UpdateUserProfilePayload['updateData']
>('profile/updateProfile', async (updateData, { rejectWithValue }) => {
  try {
    logger.debug('Updating profile with data:', updateData);
    // اندپوینت آپدیت پروفایل کاربر فعلی (متفاوت از فیلم)
    const responseData = await apiPut(`/users/profile`, updateData);

    if (responseData?.status === 'success' && responseData?.data?.user) {
      return responseData.data.user as User;
    } else {
      throw new Error(
        responseData?.message || 'خطا در ساختار پاسخ آپدیت پروفایل'
      );
    }
  } catch (error) {
  const apiError = error as ApiError;
    logger.error('Update profile failed:', apiError);
    return rejectWithValue({
      message: apiError.message || 'خطا در به‌روزرسانی پروفایل',
    } as AuthError);
  }
});

// Thunk آپلود عکس پروفایل کاربر
// خروجی آن User آپدیت شده است
export const uploadProfilePicture = createAsyncThunk<User, File>( // ورودی فقط فایل است
  'profile/uploadPicture',
  async (file, { rejectWithValue }) => {
    const formData = new FormData();
    formData.append('profilePicture', file); // نام فیلد مطابق با سرور (باید تعریف شود)
    try {
      logger.debug('Uploading user profile picture...');
      // اندپوینت آپدیت عکس پروفایل کاربر فعلی (متفاوت از فیلم)
      const responseData = await apiPutFormData(
        `/users/profile/picture`,
        formData
      ); // فرض وجود این اندپوینت

      if (responseData?.status === 'success' && responseData?.data?.user) {
        return responseData.data.user as User;
      } else {
        throw new Error(
          responseData?.message || 'خطا در ساختار پاسخ آپلود عکس پروفایل'
        );
      }
    } catch (error) {
  const apiError = error as ApiError;
      logger.error('Profile picture upload failed:', apiError);
      return rejectWithValue({
        message: apiError.message || 'خطا در آپلود عکس پروفایل',
      } as AuthError);
    }
  }
);

// --- Favorite Thunks ---

// واکشی همه علاقه‌مندی‌های کاربر (فیلم، سریال، بازیگر)
export const fetchFavorites = createAsyncThunk<FavoritesData>(
  'profile/fetchFavorites',
  async (_, { rejectWithValue }) => {
    try {
      const responseData = await apiGet('/users/favorites');
      if (responseData?.status === 'success' && responseData?.data) {
        const data = responseData.data as unknown as Partial<FavoritesData>;
        return {
          movies: data.movies ?? [],
          series: data.series ?? [],
          actors: data.actors ?? [],
        };
      }
      throw new Error(
        responseData?.message || 'خطا در ساختار پاسخ علاقه‌مندی‌ها'
      );
    } catch (error) {
      const apiError = error as ApiError;
      return rejectWithValue({
        message: apiError.message || 'خطا در واکشی علاقه‌مندی‌ها',
      } as AuthError);
    }
  }
);

// افزودن به علاقه‌مندی‌ها؛ بعد از موفقیت، لیست برای همگام‌سازی دوباره خوانده می‌شود
export const addFavorite = createAsyncThunk<
  void,
  { type: FavoriteType; id: string }
>('profile/addFavorite', async ({ type, id }, { dispatch, rejectWithValue }) => {
  try {
    await apiPost(`/users/favorites/${type}/${id}`, {});
    dispatch(fetchFavorites());
  } catch (error) {
    const apiError = error as ApiError;
    return rejectWithValue({
      message: apiError.message || 'خطا در افزودن به علاقه‌مندی‌ها',
    } as AuthError);
  }
});

// حذف از علاقه‌مندی‌ها
export const removeFavorite = createAsyncThunk<
  void,
  { type: FavoriteType; id: string }
>(
  'profile/removeFavorite',
  async ({ type, id }, { dispatch, rejectWithValue }) => {
    try {
      await apiDelete(`/users/favorites/${type}/${id}`);
      dispatch(fetchFavorites());
    } catch (error) {
      const apiError = error as ApiError;
      return rejectWithValue({
        message: apiError.message || 'خطا در حذف از علاقه‌مندی‌ها',
      } as AuthError);
    }
  }
);

// --- Slice ---
const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearProfileError: (state) => {
      state.error = null;
    },
    clearProfileSuccessMessage: (state) => {
      state.successMessage = null;
    },
    clearFavorites: (state) => {
      state.favorites = emptyFavorites;
      state.favoriteMovieIds = [];
      state.favoriteSeriesIds = [];
      state.favoriteActorIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Update User Profile
      .addCase(updateUserProfile.pending, (state) => {
        state.isLoadingUpdate = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateUserProfile.fulfilled, (state) => {
        state.isLoadingUpdate = false;
        state.successMessage = 'پروفایل با موفقیت به‌روزرسانی شد.';
      }) // فقط پیام موفقیت
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.isLoadingUpdate = false;
        state.error = action.payload as AuthError;
      })

      // Upload Profile Picture
      .addCase(uploadProfilePicture.pending, (state) => {
        state.isLoadingImageUpload = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(uploadProfilePicture.fulfilled, (state) => {
        state.isLoadingImageUpload = false;
        state.successMessage = 'عکس پروفایل با موفقیت آپلود شد.';
      }) // فقط پیام موفقیت
      .addCase(uploadProfilePicture.rejected, (state, action) => {
        state.isLoadingImageUpload = false;
        state.error = action.payload as AuthError;
      })

      // Favorites
      .addCase(fetchFavorites.pending, (state) => {
        state.isLoadingFavorites = true;
      })
      .addCase(
        fetchFavorites.fulfilled,
        (state, action: PayloadAction<FavoritesData>) => {
          state.isLoadingFavorites = false;
          state.favorites = action.payload;
          state.favoriteMovieIds = action.payload.movies.map((m) => m.id);
          state.favoriteSeriesIds = action.payload.series.map((s) => s.id);
          state.favoriteActorIds = action.payload.actors.map((a) => a.id);
        }
      )
      .addCase(fetchFavorites.rejected, (state) => {
        state.isLoadingFavorites = false;
      })
      // افزودن/حذف علاقه‌مندی به‌صورت خوش‌بینانه روی ست شناسه‌ها اعمال
      // می‌شود تا دکمه لایک کارت بدون مکث واکنش نشان دهد؛ لیست کامل با
      // fetchFavorites پس از آن همگام می‌شود.
      .addCase(addFavorite.pending, (state, action) => {
        const { type, id } = action.meta.arg;
        const list =
          type === 'movie'
            ? state.favoriteMovieIds
            : type === 'series'
              ? state.favoriteSeriesIds
              : state.favoriteActorIds;
        if (!list.includes(id)) list.push(id);
      })
      .addCase(removeFavorite.pending, (state, action) => {
        const { type, id } = action.meta.arg;
        if (type === 'movie') {
          state.favoriteMovieIds = state.favoriteMovieIds.filter(
            (x) => x !== id
          );
          state.favorites.movies = state.favorites.movies.filter(
            (x) => x.id !== id
          );
        } else if (type === 'series') {
          state.favoriteSeriesIds = state.favoriteSeriesIds.filter(
            (x) => x !== id
          );
          state.favorites.series = state.favorites.series.filter(
            (x) => x.id !== id
          );
        } else {
          state.favoriteActorIds = state.favoriteActorIds.filter(
            (x) => x !== id
          );
          state.favorites.actors = state.favorites.actors.filter(
            (x) => x.id !== id
          );
        }
      });
  },
});

// --- Exports ---
export const { clearProfileError, clearProfileSuccessMessage, clearFavorites } =
  profileSlice.actions;
export default profileSlice.reducer;

// --- Selectors ---
export const selectProfileIsLoadingUpdate = (state: RootState) =>
  state.profile.isLoadingUpdate;
export const selectProfileIsLoadingImageUpload = (state: RootState) =>
  state.profile.isLoadingImageUpload;
export const selectProfileError = (state: RootState) => state.profile.error;
export const selectProfileSuccessMessage = (state: RootState) =>
  state.profile.successMessage;
export const selectFavorites = (state: RootState) => state.profile.favorites;
export const selectIsLoadingFavorites = (state: RootState) =>
  state.profile.isLoadingFavorites;
export const selectFavoriteMovieIds = (state: RootState) =>
  state.profile.favoriteMovieIds;
export const selectFavoriteSeriesIds = (state: RootState) =>
  state.profile.favoriteSeriesIds;
export const selectFavoriteActorIds = (state: RootState) =>
  state.profile.favoriteActorIds;
