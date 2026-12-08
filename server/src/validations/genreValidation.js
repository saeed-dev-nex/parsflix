import { z } from 'zod';

export const createGenreSchema = z.object({
  name: z
    .string({ required_error: 'نام ژانر الزامی است' })
    .trim()
    .min(1, { message: 'نام ژانر الزامی است' })
    .max(100),
  tmdbId: z.number().int().positive().optional(),
});
