import prisma from '../../config/db.js';
import AppError from '../../utils/AppError.js';

// User ratings (1..10) for movies and series, with aggregate summary.
// The Rating model existed with no API; the unique constraints are
// (userId, movieId) and (userId, seriesId).

function targetWhere(targetType, targetId) {
  if (targetType === 'movie') return { movieId: targetId };
  if (targetType === 'series') return { seriesId: targetId };
  throw new AppError('نوع هدف نامعتبر است.', 400);
}

export async function getRatingSummaryService(targetType, targetId, userId) {
  const where = targetWhere(targetType, targetId);
  const [aggregate, mine] = await Promise.all([
    prisma.rating.aggregate({
      where,
      _avg: { score: true },
      _count: { score: true },
    }),
    userId
      ? prisma.rating.findFirst({
          where: { ...where, userId },
          select: { score: true },
        })
      : Promise.resolve(null),
  ]);
  return {
    average: aggregate._avg.score
      ? Math.round(aggregate._avg.score * 10) / 10
      : null,
    count: aggregate._count.score,
    myScore: mine?.score ?? null,
  };
}

export async function rateService(userId, { targetType, targetId, score }) {
  const model = targetType === 'movie' ? prisma.movie : prisma.series;
  const target = await model.findUnique({
    where: { id: targetId },
    select: { id: true },
  });
  if (!target) throw new AppError('مورد مورد نظر یافت نشد.', 404);

  const where = targetWhere(targetType, targetId);
  const existing = await prisma.rating.findFirst({
    where: { ...where, userId },
    select: { id: true },
  });
  if (existing) {
    await prisma.rating.update({
      where: { id: existing.id },
      data: { score },
    });
  } else {
    await prisma.rating.create({
      data: { userId, score, ...where },
    });
  }
  return getRatingSummaryService(targetType, targetId, userId);
}
