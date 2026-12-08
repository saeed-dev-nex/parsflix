import { z } from 'zod';

const targetType = z.enum(['movie', 'series']);

export const createCommentSchema = z.object({
  targetType,
  targetId: z.string().min(1, { message: 'شناسه هدف الزامی است' }),
  text: z
    .string()
    .trim()
    .min(1, { message: 'متن نظر نمی‌تواند خالی باشد' })
    .max(2000, { message: 'متن نظر حداکثر ۲۰۰۰ کاراکتر است' }),
});

export const rateSchema = z.object({
  targetType,
  targetId: z.string().min(1, { message: 'شناسه هدف الزامی است' }),
  score: z
    .number()
    .int({ message: 'امتیاز باید عدد صحیح باشد' })
    .min(1, { message: 'امتیاز حداقل ۱ است' })
    .max(10, { message: 'امتیاز حداکثر ۱۰ است' }),
});
