import prisma from '../../config/db.js';
import AppError from '../../utils/AppError.js';
import logger from '../../utils/logger.js';

// Favorites live as implicit many-to-many relations on User
// (favoriteMovies / favoriteSeries / favoriteActors). Until now the
// schema relations existed with no API at all, and the client's
// favorites pages and card buttons had nothing to call.

const TARGETS = {
  movie: {
    relation: 'favoriteMovies',
    model: 'movie',
    select: {
      id: true,
      title: true,
      posterPath: true,
      releaseDate: true,
      imdbRating: true,
      status: true,
    },
  },
  series: {
    relation: 'favoriteSeries',
    model: 'series',
    select: {
      id: true,
      title: true,
      posterPath: true,
      firstAirDate: true,
      imdbRating: true,
      status: true,
      numberOfSeasons: true,
    },
  },
  actor: {
    relation: 'favoriteActors',
    model: 'person',
    select: { id: true, name: true, imageUrl: true },
  },
};

function resolveTarget(type) {
  const target = TARGETS[type];
  if (!target) {
    throw new AppError('نوع مورد علاقه نامعتبر است.', 400);
  }
  return target;
}

export async function getFavoritesService(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      favoriteMovies: { select: TARGETS.movie.select },
      favoriteSeries: { select: TARGETS.series.select },
      favoriteActors: { select: TARGETS.actor.select },
    },
  });
  if (!user) throw new AppError('کاربر یافت نشد.', 404);
  return {
    movies: user.favoriteMovies,
    series: user.favoriteSeries,
    actors: user.favoriteActors,
  };
}

export async function addFavoriteService(userId, type, targetId) {
  const target = resolveTarget(type);
  const exists = await prisma[target.model].findUnique({
    where: { id: targetId },
    select: { id: true },
  });
  if (!exists) throw new AppError('مورد مورد نظر یافت نشد.', 404);
  // connect is idempotent for implicit m-n relations.
  await prisma.user.update({
    where: { id: userId },
    data: { [target.relation]: { connect: { id: targetId } } },
  });
  logger.debug(`User ${userId} favorited ${type} ${targetId}`);
  return true;
}

export async function removeFavoriteService(userId, type, targetId) {
  const target = resolveTarget(type);
  await prisma.user.update({
    where: { id: userId },
    data: { [target.relation]: { disconnect: { id: targetId } } },
  });
  return true;
}
