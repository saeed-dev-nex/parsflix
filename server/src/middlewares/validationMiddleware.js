import { z } from 'zod';
export const validate = (schema) => (req, res, next) => {
  try {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      console.log('Validation Errors : ', errors);
      return res
        .status(400)
        .json({ message: 'داده های ورودی نامعتبر', errors });
    }
    next();
  } catch (error) {
    // B16: the catch used to only log — neither next() nor a response —
    // so an unexpected throw inside safeParse hung the request forever.
    console.error('unexpected Error : ', error);
    next(error);
  }
};
