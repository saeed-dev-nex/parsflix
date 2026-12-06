import express from 'express';
import {
  getPublicMoviesList,
  getPublicMovieDetails,
  getMovieFilterOptionsController,
  getNewestMoviesSliderController,
} from '../../controllers/public/publicMovieController.js';

const router = express.Router();

// این روت‌ها عمومی هستند و نیازی به احراز هویت ادمین ندارند
router.get('/', getPublicMoviesList);
router.get('/filter-options', getMovieFilterOptionsController);
// B6: the static slider route MUST be registered before the parameterized
// detail route — Express matched '/newest-movies-slider' as a movie id and
// the slider always failed.
router.get('/newest-movies-slider', getNewestMoviesSliderController);
router.get('/:idOrTmdbIdOrSlug', getPublicMovieDetails);

export default router;
