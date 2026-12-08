import { deleteImageFromCloudinary } from '../common/cloudinaryService.js';
import prisma from '../../config/db.js';
import { Role, MovieStatus } from '@prisma/client';
import AppError from '../../utils/AppError.js';
import { parsePagination } from '../../utils/pagination.js';
import logger from '../../utils/logger.js';
/**
 * Service for get list of users and user details.
 * @module getAllUsersAdminService
 * @param {Object} user - User object
 * @param {object} options - Options object (page, limit, sortBy, sortOrder, roleFilter)
 * @return {Promise<object>} - Promise that resolves to an array of user objects
 */

export const getAllUsersAdminService = async (
  user,
  {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    roleFilter = null,
    search = null,
  }
) => {
  logger.debug(
    `Fetching users list for admin ${user.id} (Role: ${user.role}) with options:`,
    { page, limit, sortBy, sortOrder, roleFilter }
  );
  try {
    // B10: sanitized/clamped pagination — limit=0 / page=abc used to
    // crash Prisma and leak PrismaClientValidationError in development.
    const {
      page: safePage,
      limit: take,
      skip,
    } = parsePagination({ page, limit }, { defaultLimit: 10 });

    const allowedSortFields = [
      'email',
      'name',
      'role',
      'createdAt',
      'isActivated',
      'isBlocked',
    ];
    const safeSortBy = allowedSortFields.includes(sortBy)
      ? sortBy
      : 'createdAt';
    const safeSortOrder = sortOrder === 'asc' ? 'asc' : 'desc';

    let whereCondition = {};

    // فیلتر نقش (فقط برای سوپرادمین)
    if (
      user.role === Role.SUPER_ADMIN &&
      roleFilter &&
      Object.values(Role).includes(roleFilter)
    ) {
      whereCondition.role = roleFilter;
    }

    // محدودیت دسترسی بر اساس نقش
    if (user.role === Role.ADMIN) {
      whereCondition.role = Role.USER; // ادمین فقط کاربران عادی
      logger.debug('Admin view: Filtering for ROLE=USER only.');
    } else if (user.role === Role.SUPER_ADMIN) {
      whereCondition.id = { not: user.id }; // سوپرادمین همه بجز خودش
      logger.debug('Super Admin view: Fetching relevant roles except self.');
    } else {
      throw new AppError('دسترسی غیر مجاز.', 403); // 403
    }
    // --- اضافه کردن فیلتر جستجو ---
    if (search && typeof search === 'string' && search.trim() !== '') {
      const searchTerm = search.trim();
      logger.debug(`Applying search filter: ${searchTerm}`);
      whereCondition.OR = [
        {
          name: {
            contains:
              searchTerm /*, mode: 'insensitive' در صورت نیاز و پشتیبانی دیتابیس */,
          },
        },
        { email: { contains: searchTerm /*, mode: 'insensitive' */ } },
      ];
    }
    // -----------------------------

    // واکشی کاربران
    logger.debug('Executing findMany with where:', whereCondition); // <-- لاگ شرط نهایی
    const users = await prisma.user.findMany({
      // <--- خط ۷۱-۷۲: استفاده از prisma
      where: whereCondition,
      skip: skip,
      take: take,
      orderBy: { [safeSortBy]: safeSortOrder },
      select: {
        // فیلدهای لازم
        id: true,
        email: true,
        name: true,
        role: true,
        isActivated: true,
        isBlocked: true,
        blockReason: true,
        profilePictureUrl: true,
        createdAt: true,
        dateOfBirth: true,
        gender: true,
        _count: {
          select: { comments: true, ratings: true, addedMovies: true },
        },
      },
    });

    // تعداد کل کاربران با شرط
    logger.debug('Executing count with where:', whereCondition); // <-- لاگ شرط نهایی
    const totalUsers = await prisma.user.count({ where: whereCondition }); // <--- استفاده از prisma
    const totalPages = Math.ceil(totalUsers / take);

    logger.debug(
      `Found ${users.length} users (Total matching criteria: ${totalUsers})`
    );
    return {
      users,
      totalUsers,
      totalPages,
      currentPage: safePage,
      limit: take,
    };
  } catch (error) {
    // --- لاگ کردن خطای اصلی Prisma ---
    logger.error('Error fetching admin user list:', error);
    // --------------------------------
    throw error; // ارسال به errorHandler
  }
};

/**
 * Service for blocking a user.
 * @param {string} userIdToBlock
 * @param {string} blockReason
 * @param {object} requestingUser
 * @returns {Promise<object>}
 */
export const blockUserService = async (
  userIdToBlock,
  blockReason,
  requestingUser
) => {
  logger.debug(
    `Admin ${requestingUser.id} attempting to block user ${userIdToBlock}. Reason: ${blockReason}`
  );

  // Find the user to be blocked
  const userToBlock = await prisma.user.findUnique({
    where: { id: userIdToBlock },
    select: { id: true, role: true, isBlocked: true },
  });

  if (!userToBlock) {
    throw new AppError('کاربر مورد نظر برای مسدود کردن یافت نشد.', 404); // 404
  }

  // جلوگیری از عملیات روی خود ادمین
  if (userToBlock.id === requestingUser.id) {
    throw new AppError('شما نمی‌توانید حساب کاربری خودتان را مسدود کنید.', 400); // 400
  }

  // بررسی دسترسی
  let canBlock = false;
  if (requestingUser.role === Role.SUPER_ADMIN) {
    // سوپر ادمین می‌تواند کاربران عادی و ادمین‌های دیگر را مسدود کند
    canBlock =
      userToBlock.role === Role.USER || userToBlock.role === Role.ADMIN;
  } else if (requestingUser.role === Role.ADMIN) {
    // ادمین فقط می‌تواند کاربران عادی را مسدود کند
    canBlock = userToBlock.role === Role.USER;
  }

  if (!canBlock) {
    throw new AppError(
      `شما اجازه مسدود کردن کاربری با نقش ${userToBlock.role} را ندارید.`,
      403
    ); // 403
  }

  // اگر کاربر از قبل مسدود است
  if (userToBlock.isBlocked) {
    logger.debug(`User ${userIdToBlock} is already blocked.`);
    // می‌توانید خطا برنگردانید و فقط کاربر آپدیت شده را برگردانید یا پیام بدهید
    // return userToBlock; // یا return prisma.user.findUnique... با select کامل
    // یا یک خطای ملایم‌تر:
    throw new AppError('این کاربر قبلاً مسدود شده است.', 400); // 400
  }

  // آپدیت وضعیت مسدودیت و دلیل آن
  try {
    const blockedUser = await prisma.user.update({
      where: { id: userIdToBlock },
      data: {
        isBlocked: true,
        blockReason: blockReason || null, // اگر دلیلی نبود null ذخیره کن
        // Revoke the blocked user's outstanding sessions immediately —
        // protect() already rejects blocked users, but this also kills
        // the token itself so unblocking later does not resurrect it.
        tokenVersion: { increment: 1 },
      },
      select: {
        // فیلدهای لازم برای بازگشت
        id: true,
        email: true,
        name: true,
        role: true,
        isActivated: true,
        isBlocked: true,
        blockReason: true,
        profilePictureUrl: true,
        createdAt: true,
        dateOfBirth: true,
        gender: true,
        _count: {
          select: { comments: true, ratings: true, addedMovies: true },
        },
      },
    });
    logger.debug(`User ${userIdToBlock} blocked successfully.`);
    return blockedUser;
  } catch (error) {
    logger.error(`Error blocking user ${userIdToBlock}:`, error);
    throw new AppError('خطا در مسدود کردن کاربر در دیتابیس.', 500); // 500
  }
};

/**
 * سرویس برای رفع مسدودیت یک کاربر
 * @param {string} userIdToUnblock - ID کاربری که باید رفع مسدودیت شود
 * @param {object} requestingUser - کاربر ادمین درخواست دهنده
 * @returns {Promise<object>} - کاربر رفع مسدودیت شده
 */
export const unblockUserService = async (userIdToUnblock, requestingUser) => {
  logger.debug(
    `Admin ${requestingUser.id} attempting to unblock user ${userIdToUnblock}.`
  );

  // یافتن کاربر
  const userToUnblock = await prisma.user.findUnique({
    where: { id: userIdToUnblock },
    select: { id: true, role: true, isBlocked: true },
  });

  if (!userToUnblock) {
    throw new AppError('کاربر مورد نظر یافت نشد.', 404); /* 404 */
  }

  // جلوگیری از عملیات روی خود
  if (userToUnblock.id === requestingUser.id) {
    throw new AppError('عملیات روی خود کاربر مجاز نیست.', 400); /* 400 */
  }

  // بررسی دسترسی (مشابه مسدود کردن)
  let canUnblock = false;
  if (requestingUser.role === Role.SUPER_ADMIN) {
    canUnblock =
      userToUnblock.role === Role.USER || userToUnblock.role === Role.ADMIN;
  } else if (requestingUser.role === Role.ADMIN) {
    canUnblock = userToUnblock.role === Role.USER;
  }
  if (!canUnblock) {
    throw new AppError(
      `شما اجازه رفع مسدودیت کاربری با نقش ${userToUnblock.role} را ندارید.`,
      403
    ); /* 403 */
  }

  // اگر کاربر مسدود نیست
  if (!userToUnblock.isBlocked) {
    logger.debug(`User ${userIdToUnblock} is not blocked.`);
    throw new AppError('این کاربر مسدود نیست.', 400); // 400
  }

  // آپدیت برای رفع مسدودیت
  try {
    const unblockedUser = await prisma.user.update({
      where: { id: userIdToUnblock },
      data: {
        isBlocked: false,
        blockReason: null, // پاک کردن دلیل مسدودیت
      },
      select: {
        /* ... فیلدهای مشابه select در blockUserService ... */ id: true,
        email: true,
        name: true,
        role: true,
        isActivated: true,
        isBlocked: true,
        blockReason: true,
        profilePictureUrl: true,
        createdAt: true,
        dateOfBirth: true,
        gender: true,
        _count: {
          select: { comments: true, ratings: true, addedMovies: true },
        },
      },
    });
    logger.debug(`User ${userIdToUnblock} unblocked successfully.`);
    return unblockedUser;
  } catch (error) {
    logger.error(`Error unblocking user ${userIdToUnblock}:`, error);
    throw new AppError('خطا در رفع مسدودیت کاربر در دیتابیس.', 500); // 500
  }
};

/**
 * سرویس برای حذف یک کاربر توسط ادمین/سوپرادمین
 * @param {string} userIdToDelete - ID کاربری که باید حذف شود
 * @param {object} requestingUser - کاربر ادمینی که درخواست را داده
 * @returns {Promise<boolean>} - true در صورت موفقیت
 * @throws {Error | AppError} - در صورت خطا یا عدم دسترسی
 */
export const deleteUserAdminService = async (
  userIdToDelete,
  requestingUser
) => {
  logger.debug(
    `Admin ${requestingUser.id} attempting to delete user ${userIdToDelete}.`
  );

  // یافتن کاربری که قرار است حذف شود
  const userToDelete = await prisma.user.findUnique({
    where: { id: userIdToDelete },
    select: { id: true, role: true, profilePictureUrl: true },
  });

  if (!userToDelete) {
    throw new AppError('کاربر مورد نظر برای حذف یافت نشد.', 404); // 404
  }

  // جلوگیری از حذف خود
  if (userToDelete.id === requestingUser.id) {
    throw new AppError('شما نمی‌توانید حساب کاربری خودتان را حذف کنید.', 400); // 400
  }

  // بررسی دسترسی
  let canDelete = false;
  if (requestingUser.role === Role.SUPER_ADMIN) {
    // سوپر ادمین می‌تواند کاربران عادی و ادمین‌های دیگر را حذف کند
    canDelete =
      userToDelete.role === Role.USER || userToDelete.role === Role.ADMIN;
  } else if (requestingUser.role === Role.ADMIN) {
    // ادمین فقط می‌تواند کاربران عادی را حذف کند
    canDelete = userToDelete.role === Role.USER;
  }

  if (!canDelete) {
    throw new AppError(
      `شما اجازه حذف کاربری با نقش ${userToDelete.role} را ندارید.`,
      403
    ); // 403
  }

  // انجام عملیات حذف
  // توجه: روابطی که onDelete: Cascade دارند (مثل کامنت، امتیاز) هم حذف می‌شوند
  try {
    await prisma.user.delete({
      where: { id: userIdToDelete },
    });
    // Remove the user's profile picture asset (best-effort).
    await deleteImageFromCloudinary(userToDelete.profilePictureUrl);
    logger.debug(
      `User ${userIdToDelete} deleted successfully by admin ${requestingUser.id}.`
    );
    return true; // موفقیت
  } catch (error) {
    logger.error(`Error deleting user ${userIdToDelete}:`, error);
    // throw new AppError('خطا در حذف کاربر از دیتابیس.', 500);
    throw error;
  }
};
/**
 * کنترلر برای حذف کاربر توسط ادمین
 */

/**
 * سرویس برای تغییر نقش کاربر (فقط توسط سوپرادمین)
 * @param {string} userIdToChange - ID کاربر هدف
 * @param {Role} newRole - نقش جدید (باید USER یا ADMIN باشد)
 * @param {object} requestingUser - کاربر سوپرادمین درخواست دهنده
 * @returns {Promise<object>} - کاربر با نقش آپدیت شده
 */
export const changeUserRoleAdminService = async (
  userIdToChange,
  newRole,
  requestingUser
) => {
  logger.debug(
    `SUPER_ADMIN ${requestingUser.id} attempting to change role of user ${userIdToChange} to ${newRole}.`
  );

  // اطمینان از اینکه نقش جدید معتبر است (برای جلوگیری از تبدیل به سوپرادمین)
  if (newRole !== Role.USER && newRole !== Role.ADMIN) {
    throw new AppError('نقش جدید انتخاب شده نامعتبر است.', 400); // 400
  }

  // یافتن کاربر هدف
  const userToChange = await prisma.user.findUnique({
    where: { id: userIdToChange },
    select: { id: true, role: true },
  });
  if (!userToChange) {
    throw new AppError('کاربر مورد نظر یافت نشد.', 404); /* 404 */
  }

  // سوپرادمین نمی‌تواند نقش خودش را تغییر دهد
  if (userToChange.id === requestingUser.id) {
    throw new AppError('شما نمی‌توانید نقش خودتان را تغییر دهید.', 400); // 400
  }
  // سوپرادمین نمی‌تواند نقش سوپرادمین دیگری را تغییر دهد
  if (userToChange.role === Role.SUPER_ADMIN) {
    throw new AppError('شما نمی‌توانید نقش یک سوپرادمین دیگر را تغییر دهید.', 403); // 403
  }
  // اگر نقش فعلی با نقش جدید یکی بود
  if (userToChange.role === newRole) {
    throw new AppError(`کاربر در حال حاضر نقش ${newRole} را دارد.`, 400); // 400
  }

  // آپدیت نقش
  try {
    const updatedUser = await prisma.user.update({
      where: { id: userIdToChange },
      data: { role: newRole },
      select: {
        /* ... فیلدهای کامل و امن ... */ id: true,
        email: true,
        name: true,
        role: true,
        isActivated: true,
        isBlocked: true,
        blockReason: true,
        profilePictureUrl: true,
        createdAt: true,
        dateOfBirth: true,
        gender: true,
      },
    });
    logger.debug(
      `Role of user ${userIdToChange} changed to ${newRole} by ${requestingUser.id}.`
    );
    return updatedUser;
  } catch (error) {
    logger.error(`Error changing role for user ${userIdToChange}:`, error);
    throw new AppError('خطا در تغییر نقش کاربر.', 500); // 500
  }
};
