import type { ApiError } from '@/lib/apiHelper';
import { apiGet } from '@/lib/apiHelper';
import {
  AuthError,
  FetchPublicMoviesParams,
  FetchPublicSeriesParams,
  MediaItem,
  MovieFilterOptions,
  PublicMoviesApiResponse,
  PublicSeriesApiResponse,
  PublicSeriesListItem,
} from '@/types';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';

interface PublicContentState {
  movies: MediaItem[];
  newestMoviesSlider: MediaItem[];
  movieFilterOptions: MovieFilterOptions | null;

  totalMovies: number;
  totalPages: number;
  currentPage: number;
  limit: number;

  series: PublicSeriesListItem[];
  totalSeries: number;
  seriesTotalPages: number;
  seriesCurrentPage: number;
  seriesLimit: number;
  isLoadingSeries: boolean;

  isLoadingMovies: boolean;
  isLoadingNewestMovies: boolean;
  isLoadingMovieFilterOptions: boolean;
  error: AuthError | null;
}

const initialState: PublicContentState = {
  movies: [],
  newestMoviesSlider: [],
  movieFilterOptions: null,

  totalMovies: 0,
  totalPages: 0,
  currentPage: 1,
  limit: 20,

  series: [],
  totalSeries: 0,
  seriesTotalPages: 0,
  seriesCurrentPage: 1,
  seriesLimit: 20,
  isLoadingSeries: false,

  isLoadingMovies: false,
  isLoadingNewestMovies: false,
  isLoadingMovieFilterOptions: false,
  error: null,
};

// --- Thunks ---
export const fetchPublicMovies = createAsyncThunk<
  PublicMoviesApiResponse,
  FetchPublicMoviesParams
>(
  'publicContent/fetchMovies',
  async (params = { page: 1, limit: 20 }, { rejectWithValue }) => {
    try {
      // اندپوینت GET /public-movies یا /movies (بسته به تنظیمات روت شما)
      // تبدیل پارامترها به آبجکت ساده برای سازگاری با apiGet
      const queryParams: Record<
        string,
        string | number | boolean | null | undefined
      > = {
        ...(params || {}),
      };
      const responseData = await apiGet('/public-movies', {
        params: queryParams,
      });
      if (responseData?.status === 'success' && responseData?.data) {
        return responseData.data as unknown as PublicMoviesApiResponse;
      } else {
        throw new Error(
          responseData?.message || 'ساختار پاسخ لیست فیلم‌های عمومی نامعتبر است'
        );
      }
    } catch (error) {
  const apiError = error as ApiError;
      return rejectWithValue({
        message: apiError.message || 'خطا در واکشی لیست فیلم‌های عمومی',
      } as AuthError);
    }
  }
);

export const fetchMovieFilterOptions = createAsyncThunk<MovieFilterOptions>(
  'publicContent/fetchMovieFilterOptions',
  async (_, { rejectWithValue }) => {
    try {
      // اندپوینت GET /public-movies/filter-options
      const responseData = await apiGet('/public-movies/filter-options');
      if (responseData?.status === 'success' && responseData?.data) {
        return responseData.data as unknown as MovieFilterOptions;
      } else {
        throw new Error(
          responseData?.message ||
            'ساختار پاسخ گزینه‌های فیلتر فیلم نامعتبر است'
        );
      }
    } catch (error) {
  const apiError = error as ApiError;
      return rejectWithValue({
        message: apiError.message || 'خطا در واکشی گزینه‌های فیلتر فیلم',
      } as AuthError);
    }
  }
);

export const fetchNewestMoviesSlider = createAsyncThunk<MediaItem[], number>(
  'publicContent/fetchNewestMoviesSlider',
  async (limit = 10, { rejectWithValue }) => {
    // limit به عنوان پارامتر
    try {
      // B6: the endpoint is GET /public-movies/newest-movies-slider —
      // '/content/newest-movies-slider' never existed and always 404'd.
      const responseData = await apiGet('/public-movies/newest-movies-slider', {
        params: { limit },
      });
      if (responseData?.status === 'success' && responseData?.data?.items) {
        return responseData.data.items as MediaItem[];
      } else {
        throw new Error(
          responseData?.message ||
            'ساختار پاسخ اسلایدر جدیدترین فیلم‌ها نامعتبر است'
        );
      }
    } catch (error) {
  const apiError = error as ApiError;
      return rejectWithValue({
        message: apiError.message || 'خطا در واکشی اسلایدر جدیدترین فیلم‌ها',
      } as AuthError);
    }
  }
);

export const fetchPublicSeries = createAsyncThunk<
  PublicSeriesApiResponse,
  FetchPublicSeriesParams
>(
  'publicContent/fetchSeries',
  async (params = { page: 1, limit: 20 }, { rejectWithValue }) => {
    try {
      const queryParams: Record<
        string,
        string | number | boolean | null | undefined
      > = {
        ...(params || {}),
      };
      const responseData = await apiGet('/public-series', {
        params: queryParams,
      });
      if (responseData?.status === 'success' && responseData?.data) {
        return responseData.data as unknown as PublicSeriesApiResponse;
      } else {
        throw new Error(
          responseData?.message || 'ساختار پاسخ لیست سریال‌های عمومی نامعتبر است'
        );
      }
    } catch (error) {
      const apiError = error as ApiError;
      return rejectWithValue({
        message: apiError.message || 'خطا در واکشی لیست سریال‌های عمومی',
      } as AuthError);
    }
  }
);

const publicContentSlice = createSlice({
  name: 'publicContent',
  initialState,
  reducers: {
    clearPublicContentError: (state) => {
      state.error = null;
    },
    setPublicMoviesCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setPublicSeriesCurrentPage: (state, action: PayloadAction<number>) => {
      state.seriesCurrentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Public Movies
      .addCase(fetchPublicMovies.pending, (s) => {
        s.isLoadingMovies = true;
        s.error = null;
      })
      .addCase(fetchPublicMovies.fulfilled, (s, a) => {
        s.isLoadingMovies = false;
        s.movies = a.payload.movies;
        s.totalMovies = a.payload.totalMovies;
        s.totalPages = a.payload.totalPages;
        s.currentPage = a.payload.currentPage;
        s.limit = a.payload.limit;
      })
      .addCase(fetchPublicMovies.rejected, (s, a) => {
        s.isLoadingMovies = false;
        s.error = a.payload as AuthError;
      })
      // Fetch Filter Options
      .addCase(fetchMovieFilterOptions.pending, (s) => {
        s.isLoadingMovieFilterOptions = true;
        s.error = null;
      })
      .addCase(fetchMovieFilterOptions.fulfilled, (s, a) => {
        s.isLoadingMovieFilterOptions = false;
        s.movieFilterOptions = a.payload;
      })
      .addCase(fetchMovieFilterOptions.rejected, (s, a) => {
        s.isLoadingMovieFilterOptions = false;
        s.error = a.payload as AuthError;
      })
      // Fetch Public Series
      .addCase(fetchPublicSeries.pending, (s) => {
        s.isLoadingSeries = true;
        s.error = null;
      })
      .addCase(fetchPublicSeries.fulfilled, (s, a) => {
        s.isLoadingSeries = false;
        s.series = a.payload.series;
        s.totalSeries = a.payload.totalSeries;
        s.seriesTotalPages = a.payload.totalPages;
        s.seriesCurrentPage = a.payload.currentPage;
        s.seriesLimit = a.payload.limit;
      })
      .addCase(fetchPublicSeries.rejected, (s, a) => {
        s.isLoadingSeries = false;
        s.error = a.payload as AuthError;
      })
      // Fetch Newest Movies Slider
      .addCase(fetchNewestMoviesSlider.pending, (s) => {
        s.isLoadingNewestMovies = true;
        s.error = null;
      })
      .addCase(fetchNewestMoviesSlider.fulfilled, (s, a) => {
        s.isLoadingNewestMovies = false;
        s.newestMoviesSlider = a.payload;
      })
      .addCase(fetchNewestMoviesSlider.rejected, (s, a) => {
        s.isLoadingNewestMovies = false;
        s.error = a.payload as AuthError;
      });
  },
});
export const {
  clearPublicContentError,
  setPublicMoviesCurrentPage,
  setPublicSeriesCurrentPage,
} = publicContentSlice.actions;
export default publicContentSlice.reducer;
export const selectPublicMovies = (state: RootState) =>
  state.publicContent.movies;
export const selectNewestMoviesSlider = (state: RootState) =>
  state.publicContent.newestMoviesSlider;
export const selectMovieFilterOptions = (state: RootState) =>
  state.publicContent.movieFilterOptions;
export const selectPublicMoviesPagination = (state: RootState) => ({
  totalItems: state.publicContent.totalMovies,
  totalPages: state.publicContent.totalPages,
  currentPage: state.publicContent.currentPage,
  itemsPerPage: state.publicContent.limit,
});
export const selectIsLoadingPublicMovies = (state: RootState) =>
  state.publicContent.isLoadingMovies;
export const selectIsLoadingMovieFilterOptions = (state: RootState) =>
  state.publicContent.isLoadingMovieFilterOptions;
export const selectIsLoadingNewestSlider = (state: RootState) =>
  state.publicContent.isLoadingNewestMovies;
export const selectPublicContentError = (state: RootState) =>
  state.publicContent.error;
export const selectPublicSeries = (state: RootState) =>
  state.publicContent.series;
export const selectPublicSeriesPagination = (state: RootState) => ({
  totalItems: state.publicContent.totalSeries,
  totalPages: state.publicContent.seriesTotalPages,
  currentPage: state.publicContent.seriesCurrentPage,
  itemsPerPage: state.publicContent.seriesLimit,
});
export const selectIsLoadingPublicSeries = (state: RootState) =>
  state.publicContent.isLoadingSeries;
