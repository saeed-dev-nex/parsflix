import prisma from '../../config/db.js';
import AppError from '../../utils/AppError.js';
import { parsePagination } from '../../utils/pagination.js';

// Comments for movies and series. The Comment model existed since the
// first schema with no routes/services consuming it.

function targetWhere(targetType, targetId) {
  if (targetType === 'movie') return { movieId: targetId };
  if (targetType === 'series') return { seriesId: targetId };
  throw new AppError('نوع هدف نامعتبر است.', 400);
}

async function assertTargetExists(targetType, targetId) {
  const model = targetType === 'movie' ? prisma.movie : prisma.series;
  const found = await model.findUnique({
    where: { id: targetId },
    select: { id: true },
  });
  if (!found) throw new AppError('مورد مورد نظر یافت نشد.', 404);
}

const commentSelect = {
  id: true,
  text: true,
  createdAt: true,
  user: {
    select: { id: true, name: true, profilePictureUrl: true },
  },
};

export async function listCommentsService(targetType, targetId, query = {}) {
  const { page, limit, skip, take } = parsePagination(query, {
    defaultLimit: 20,
  });
  const where = targetWhere(targetType, targetId);
  const [comments, total] = await Promise.all([
    prisma.comment.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      select: commentSelect,
    }),
    prisma.comment.count({ where }),
  ]);
  return {
    comments,
    total,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
  };
}

export async function createCommentService(userId, { targetType, targetId, text }) {
  await assertTargetExists(targetType, targetId);
  const comment = await prisma.comment.create({
    data: {
      text: text.trim(),
      userId,
      ...targetWhere(targetType, targetId),
    },
    select: commentSelect,
  });
  return comment;
}

export async function deleteCommentService(userId, userRole, commentId) {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { id: true, userId: true },
  });
  if (!comment) throw new AppError('نظر یافت نشد.', 404);
  const isOwner = comment.userId === userId;
  const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
  if (!isOwner && !isAdmin) {
    throw new AppError('شما اجازه حذف این نظر را ندارید.', 403);
  }
  await prisma.comment.delete({ where: { id: commentId } });
  return true;
}
