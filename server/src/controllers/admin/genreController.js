import { getAllGenresService } from '../../services/admin/genreService.js';
/*__________________________________________________________*/
/*                Get All Genres Controller                 */
/*__________________________________________________________*/
export const getAllGenresController = async (req, res, next) => {
  console.log(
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
