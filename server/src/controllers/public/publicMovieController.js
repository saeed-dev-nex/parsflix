import {
  getMovieFilterOptionsService,
  getNewestMoviesSliderService,
  getPublicMovieDetailsByIdService,
  getPublicMoviesService,
} from '../../services/public/publicMovieService.js';
import AppError from '../../utils/AppError.js';
import logger from '../../utils/logger.js';

/**
 * کنترلر برای دریافت لیست فیلم‌های عمومی
 */
export const getPublicMoviesList = async (req, res, next) => {
  logger.debug('--- Entered getPublicMoviesList Controller ---');
  try {
    // --->>> استخراج کامل و صحیح تمام پارامترهای مورد انتظار از req.query <<<---
    const {
      page,
      limit,
      sortBy,
      sortOrder,
      genreId,
      year,
      minImdbRating,
      country,
      search,
    } = req.query;
    // ----------------------------------------------------------------------

    logger.debug('[PublicMovieController] Received query params:', req.query); // لاگ برای بررسی

    const result = await getPublicMoviesService({
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined,
      sortBy: sortBy,
      sortOrder: sortOrder,
      genreId: genreId,
      year: year ? parseInt(year) : undefined,
      minImdbRating: minImdbRating ? parseFloat(minImdbRating) : undefined,
      country: country,
      search: search,
    });
    res.status(200).json({ status: 'success', data: result });
  } catch (error) {
    next(error);
  }
};
/**
 * کنترلر برای دریافت جزئیات یک فیلم عمومی
 */
export const getPublicMovieDetails = async (req, res, next) => {
  logger.debug(
    `--- Entered getPublicMovieDetails Controller for ID: ${req.params.idOrTmdbIdOrSlug} ---`
  );
  try {
    const id = req.params.idOrTmdbIdOrSlug; // می‌تواند ID داخلی، TMDB ID یا Slug باشد
    if (!id) {
      throw new AppError('شناسه فیلم مشخص نشده است.', 400);
    }
    const movie = await getPublicMovieDetailsByIdService(id);
    res.status(200).json({ status: 'success', data: { movie } });
  } catch (error) {
    next(error);
  }
};

export const getMovieFilterOptionsController = async (req, res, next) => {
  logger.debug('--- Entered getMovieFilterOptionsController ---');
  try {
    const filterOptions = await getMovieFilterOptionsService();
    res.status(200).json({
      status: 'success',
      message: 'گزینه‌های فیلتر با موفقیت دریافت شد.',
      data: filterOptions,
    });
  } catch (error) {
    next(error);
  }
};

export const getNewestMoviesSliderController = async (req, res, next) => {
  try {
    const items = await getNewestMoviesSliderService(
      parseInt(req.query.limit, 10)
    );
    res.status(200).json({ status: 'success', data: { items } });
  } catch (error) {
    next(error);
  }
};
