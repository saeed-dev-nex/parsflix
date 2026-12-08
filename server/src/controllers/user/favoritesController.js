import {
  getFavoritesService,
  addFavoriteService,
  removeFavoriteService,
} from '../../services/user/favoritesService.js';

export async function getFavoritesController(req, res, next) {
  try {
    const favorites = await getFavoritesService(req.user.id);
    res.status(200).json({ status: 'success', data: favorites });
  } catch (error) {
    next(error);
  }
}

export async function addFavoriteController(req, res, next) {
  try {
    await addFavoriteService(req.user.id, req.params.type, req.params.id);
    res.status(200).json({
      status: 'success',
      message: 'به علاقه‌مندی‌ها اضافه شد.',
    });
  } catch (error) {
    next(error);
  }
}

export async function removeFavoriteController(req, res, next) {
  try {
    await removeFavoriteService(req.user.id, req.params.type, req.params.id);
    res.status(200).json({
      status: 'success',
      message: 'از علاقه‌مندی‌ها حذف شد.',
    });
  } catch (error) {
    next(error);
  }
}
