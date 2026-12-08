import {
  getAllGenresService,
  createGenreService,
  deleteGenreService,
} from '../../services/admin/genreService.js';
import logger from '../../utils/logger.js';
/*__________________________________________________________*/
/*                Get All Genres Controller                 */
/*__________________________________________________________*/
export const getAllGenresController = async (req, res, next) => {
  logger.debug(
    '-------------------- Enter getAllGenresController----------------'
  );
  try {
    const genres = await getAllGenresService();
    res.status(200).json({
      status: 'success',
      message: 'لیست ژانرها با موفقیت دریافت شد',
      data: {
        genres: genres,
        count: genres.length,
      },
    });
  } catch (error) {
    // B15: this was next() without the error — a database failure was
    // silently turned into a 404 and the real error vanished.
    next(error);
  }
};

export const createGenreController = async (req, res, next) => {
  try {
    const genre = await createGenreService(req.body);
    res.status(201).json({
      status: 'success',
      message: 'ژانر با موفقیت ایجاد شد.',
      data: { genre },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteGenreController = async (req, res, next) => {
  try {
    await deleteGenreService(req.params.id);
    res.status(200).json({ status: 'success', message: 'ژانر حذف شد.' });
  } catch (error) {
    next(error);
  }
};
