// Structured application logger — replaces the 236 scattered console.*
// calls. Levels via LOG_LEVEL (debug|info|warn|error); production output
// is single-line JSON for log pipelines, development output is readable.
// Never pass whole request/user objects — log ids and metadata only.
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const threshold =
  LEVELS[process.env.LOG_LEVEL] ??
  (process.env.NODE_ENV === 'production' ? LEVELS.info : LEVELS.debug);
const isProd = process.env.NODE_ENV === 'production';

function emit(level, args) {
  if (LEVELS[level] < threshold) return;
  if (isProd) {
    const [first, ...rest] = args;
    const record = {
      time: new Date().toISOString(),
      level,
      msg: typeof first === 'string' ? first : 'log',
      ...(typeof first !== 'string' ? { data: first } : {}),
      ...(rest.length ? { extra: rest } : {}),
    };
    const line = JSON.stringify(record, (k, v) =>
      v instanceof Error ? { message: v.message, code: v.code } : v
    );
    (level === 'error' ? process.stderr : process.stdout).write(line + '\n');
    return;
  }
  const fn =
    level === 'error'
      ? console.error
      : level === 'warn'
        ? console.warn
        : console.log;
  fn(`[${level.toUpperCase()}]`, ...args);
}

export const logger = {
  debug: (...args) => emit('debug', args),
  info: (...args) => emit('info', args),
  warn: (...args) => emit('warn', args),
  error: (...args) => emit('error', args),
};
export default logger;
