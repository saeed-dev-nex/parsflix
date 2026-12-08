import express from 'express';
import { protect, restrictTo } from '../../middlewares/authMiddleware.js';
import {
  createSeriesController,
  deleteSeriesController,
  getAllSeriesController,
  getSeriesByIdController,
  searchTmdbSeriesController,
  updateSeriesController,
  uploadSeriesBackdropController,
  uploadSeriesPosterController,
} from '../../controllers/admin/seriesController.js';
import upload, { verifyImageContent } from '../../middlewares/uploadMiddleware.js';
import { validate } from '../../middlewares/validationMiddleware.js';
import { Role } from '@prisma/client';
import {
  createSeriesSchema,
  updateSeriesSchema,
} from '../../validations/seriesValidation.js';

const router = express.Router();
// S6: these upload routes are registered BEFORE the global restrictTo
// below, so they carried only `protect` — a plain logged-in user could
// reach them. Add the same role restriction their siblings have.
router.put(
  '/:id/poster',
  protect,
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  upload.single('posterImage'),
  verifyImageContent,
  uploadSeriesPosterController
);
router.put(
  '/:id/backdrop',
  protect,
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  upload.single('backdropImage'),
  verifyImageContent,
  uploadSeriesBackdropController
);

// محافظت کلی برای تمام روت‌های سریال در پنل ادمین
router.use(protect);
router.use(restrictTo(Role.ADMIN, Role.SUPER_ADMIN));

router.post('/', validate(createSeriesSchema), createSeriesController);

router.get('/tmdb/search', searchTmdbSeriesController);
// روت دریافت لیست سریال‌ها
router.get('/', getAllSeriesController);
router.get('/:id', getSeriesByIdController);

router.delete('/:id', deleteSeriesController);

router.put('/:id', validate(updateSeriesSchema), updateSeriesController);

// TODO: Add POST /, GET /:id, PUT /:id, DELETE /:id routes later
// TODO: Add TMDB search/detail routes for series? e.g., router.get('/tmdb/search', ...)

export default router;
