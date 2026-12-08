import { z } from 'zod';
import 'dotenv/config';

// Central, validated configuration. The server refuses to boot with a
// clear message instead of discovering a missing secret mid-request
// (previously JWT_SECRET was only read lazily inside jwtHelper).
const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(5001),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  // Required in production: CORS falls back to localhost without it,
  // which either breaks the deployed app or leaves it misconfigured.
  FRONTEND_URL:
    process.env.NODE_ENV === 'production'
      ? z.string().url('FRONTEND_URL must be a valid URL in production')
      : z.string().default('http://localhost:3000'),
  TRUST_PROXY: z.string().optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).optional(),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  // Logger is not initialized yet; a plain boot error is appropriate here.
  console.error(`Invalid environment configuration:\n${issues}`);
  process.exit(1);
}

export const env = parsed.data;

// CORS origins: FRONTEND_URL may carry a comma-separated list.
export const corsOrigins = env.FRONTEND_URL.split(',')
  .map((o) => o.trim())
  .filter(Boolean);
export default env;
