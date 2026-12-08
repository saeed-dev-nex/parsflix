import prisma from '../../config/db.js';
import logger from '../../utils/logger.js';
import AppError from '../../utils/AppError.js';
/**
 * service for get list of all Genres
 * @param {object}  option
 * @returns {Promise<Array<object>>}
 */
export const getAllGenresService = async (options = {}) => {
  logger.debug('Fetching All Genres ...');
  try {
    const genres = await prisma.genre.findMany({
      select: {
        id: true,
        name: true,
        tmdbId: true,
        imageUrl: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
    logger.debug(`Found ${genres.length} genres`);
    return genres;
  } catch (error) {
    logger.error('Error fetching genres:', error);
    // throw new AppError("خطا در واکشی لیست ژانرها.", 500);
    throw error;
  }
};

export const createGenreService = async ({ name, tmdbId }) => {
  const trimmed = (name || '').trim();
  if (!trimmed) throw new AppError('نام ژانر الزامی است.', 400);
  const existing = await prisma.genre.findFirst({
    where: {
      OR: [{ name: trimmed }, ...(tmdbId ? [{ tmdbId }] : [])],
    },
    select: { id: true },
  });
  if (existing) throw new AppError('این ژانر قبلاً ثبت شده است.', 409);
  return prisma.genre.create({
    data: { name: trimmed, tmdbId: tmdbId ?? null },
  });
};

export const deleteGenreService = async (genreId) => {
  const genre = await prisma.genre.findUnique({
    where: { id: genreId },
    select: { id: true },
  });
  if (!genre) throw new AppError('ژانر یافت نشد.', 404);
  await prisma.genre.delete({ where: { id: genreId } });
  return true;
};
