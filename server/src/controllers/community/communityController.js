import {
  listCommentsService,
  createCommentService,
  deleteCommentService,
} from '../../services/community/commentService.js';
import {
  getRatingSummaryService,
  rateService,
} from '../../services/community/ratingService.js';

export async function listCommentsController(req, res, next) {
  try {
    const result = await listCommentsService(
      req.params.targetType,
      req.params.targetId,
      req.query
    );
    res.status(200).json({ status: 'success', data: result });
  } catch (error) {
    next(error);
  }
}

export async function createCommentController(req, res, next) {
  try {
    const comment = await createCommentService(req.user.id, req.body);
    res.status(201).json({
      status: 'success',
      message: 'نظر شما ثبت شد.',
      data: { comment },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCommentController(req, res, next) {
  try {
    await deleteCommentService(req.user.id, req.user.role, req.params.id);
    res.status(200).json({ status: 'success', message: 'نظر حذف شد.' });
  } catch (error) {
    next(error);
  }
}

export async function getRatingSummaryController(req, res, next) {
  try {
    const summary = await getRatingSummaryService(
      req.params.targetType,
      req.params.targetId,
      req.user?.id
    );
    res.status(200).json({ status: 'success', data: summary });
  } catch (error) {
    next(error);
  }
}

export async function rateController(req, res, next) {
  try {
    const summary = await rateService(req.user.id, req.body);
    res.status(200).json({
      status: 'success',
      message: 'امتیاز شما ثبت شد.',
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}
