import { z } from 'zod';
import logger from '../utils/logger.js';
export const validate = (schema) => (req, res, next) => {
  try {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      logger.debug('Validation Errors : ', errors);
      return res
        .status(400)
        .json({ status: 'fail', message: 'داده های ورودی نامعتبر', errors });
    }
    // Hand the PARSED body downstream: zod transforms/defaults/strips
    // (e.g. email trim+lowercase in checkEmailSchema) used to be computed
    // and then thrown away while controllers re-read the raw req.body.
    req.body = result.data;
    next();
  } catch (error) {
    // B16: the catch used to only log — neither next() nor a response —
    // so an unexpected throw inside safeParse hung the request forever.
    logger.error('unexpected Error : ', error);
    next(error);
  }
};
