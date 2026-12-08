import express from 'express';
import {
  getPublicSeriesList,
  getPublicSeriesDetails,
} from '../../controllers/public/publicSeriesController.js';
// این روت‌ها نیازی به protect یا restrictTo ندارند

import {
  publicSearchRateLimiter,
  publicCacheHeaders,
} from '../../middlewares/rateLimitMiddleware.js';

const router = express.Router();
router.use(publicCacheHeaders);
router.use(publicSearchRateLimiter);

router.get('/', getPublicSeriesList); // لیست عمومی سریال‌ها
router.get('/:idOrTmdbId', getPublicSeriesDetails); // جزئیات عمومی یک سریال

export default router;
