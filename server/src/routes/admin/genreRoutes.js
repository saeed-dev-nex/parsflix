import express from 'express';
import { protect, restrictTo } from '../../middlewares/authMiddleware.js';
import { Role } from '@prisma/client';
import {
  getAllGenresController,
  createGenreController,
  deleteGenreController,
} from '../../controllers/admin/genreController.js';
import { validate } from '../../middlewares/validationMiddleware.js';
import { createGenreSchema } from '../../validations/genreValidation.js';
const router = express.Router();

router.get(
  '/',
  protect,
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  getAllGenresController
);
router.post(
  '/',
  protect,
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  validate(createGenreSchema),
  createGenreController
);
router.delete(
  '/:id',
  protect,
  restrictTo(Role.ADMIN, Role.SUPER_ADMIN),
  deleteGenreController
);
export default router;
