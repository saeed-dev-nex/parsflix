// Central client logger.
//
// - debug/info/warn are silenced in production builds so debug noise never
//   reaches end users' consoles.
// - error always goes to console.error: real failures must stay visible in
//   production monitoring.
const isProduction = process.env.NODE_ENV === 'production';

export const logger = {
  debug: (...args: unknown[]): void => {
    if (!isProduction) console.log(...args);
  },
  info: (...args: unknown[]): void => {
    if (!isProduction) console.info(...args);
  },
  warn: (...args: unknown[]): void => {
    if (!isProduction) console.warn(...args);
  },
  error: (...args: unknown[]): void => {
    console.error(...args);
  },
};

export default logger;
