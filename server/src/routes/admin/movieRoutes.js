import express from 'express';
import { protect, restrictTo } from '../../middlewares/authMiddleware.js';
import {
  createMovieController,
  deleteMovieController,
  getAllMoviesController,
  getMovieByIdController,
  searchTmdbController,
  updateMovieBackdropController,
  updateMovieController,
  updateMoviePosterController,
} from '../../controllers/admin/movieController.js';
import { Role } from '@prisma/client';
import { validate } from '../../middlewares/validationMiddleware.js';
import {
  createMovieSchema,
  updateMovieSchema,
} from '../../validations/movieValidation.js';
import upload, { verifyImageContent } from '../../middlewares/uploadMiddleware.js';

const router = express.Router();
// All routes in this router are protected and login is require  and restricted to admin and super admins
router.use(protect);

// -----------------------------------------------------------------
// @desc    Get all movies
router.get(
  '/',
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  getAllMoviesController
);
router.get(
  '/tmdb/search',
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  searchTmdbController
);
// B11: this detail route had ONLY `protect` (from router.use above) — any
// logged-in user could read UNPUBLISHED (PENDING) movies through it. It is
// an admin content-management route like its siblings: restrict it.
router.get(
  '/:id',
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  getMovieByIdController
);
router.post(
  '/',
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  validate(createMovieSchema),
  createMovieController
);
router.put(
  '/:id',
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  validate(updateMovieSchema),
  updateMovieController
);
// S6: poster/backdrop uploads were the only mutating routes without
// restrictTo — access control belongs on the route, not just in the
// service layer.
router.put(
  '/:id/poster',
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  upload.single('posterImage'),
  verifyImageContent,
  updateMoviePosterController
);
router.put(
  '/:id/backdrop',
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  upload.single('backdropImage'),
  verifyImageContent,
  updateMovieBackdropController
);

router.delete(
  '/:id',
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),

  deleteMovieController
);
export default router;
