import express from 'express';
// Middlewares
import { protect } from '../../middlewares/authMiddleware.js'; // فقط protect لازم است
import upload, { verifyImageContent } from '../../middlewares/uploadMiddleware.js';
// Controllers
import {
  updateUserProfileController,
  getUserProfile,
  uploadProfilePictureController,
} from '../../controllers/user/userController.js';
import {
  getFavoritesController,
  addFavoriteController,
  removeFavoriteController,
} from '../../controllers/user/favoritesController.js';
// Validation
import { validate } from '../../middlewares/validationMiddleware.js';
import { updateProfileSchema } from '../../validations/userValidation.js';
// Routes
const router = express.Router();
// All routes below this middleware will be protected and USER must be loggedIn
router.use(protect);

// route for get current user profile data
// Note: you can use /auth/me also
router.get('/profile', getUserProfile); // یا getMeController

// route for update current user profile data
router.put(
  '/profile',
  validate(updateProfileSchema),
  updateUserProfileController
);
// upload profile picture for current user
router.put(
  '/profile/picture',
  upload.single('profilePicture'),
  verifyImageContent,
  uploadProfilePictureController
);

// Favorites (movies / series / actors) — the schema relations existed
// since the first version with no routes consuming them.
router.get('/favorites', getFavoritesController);
router.post('/favorites/:type/:id', addFavoriteController);
router.delete('/favorites/:type/:id', removeFavoriteController);

export default router;
