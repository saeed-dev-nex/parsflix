import express from 'express';
import { protect, optionalAuth } from '../../middlewares/authMiddleware.js';
import { validate } from '../../middlewares/validationMiddleware.js';
import {
  createCommentSchema,
  rateSchema,
} from '../../validations/communityValidation.js';
import {
  listCommentsController,
  createCommentController,
  deleteCommentController,
  getRatingSummaryController,
  rateController,
} from '../../controllers/community/communityController.js';

const router = express.Router();

// Comments: readable by everyone, writable by logged-in users.
router.get('/comments/:targetType/:targetId', listCommentsController);
router.post('/comments', protect, validate(createCommentSchema), createCommentController);
router.delete('/comments/:id', protect, deleteCommentController);

// Ratings: summary is public (myScore appears when logged in),
// rating requires auth.
router.get('/ratings/:targetType/:targetId', optionalAuth, getRatingSummaryController);
router.post('/ratings', protect, validate(rateSchema), rateController);

export default router;
