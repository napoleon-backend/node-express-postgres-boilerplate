import morgan from 'morgan';
import logger from '../utils/logger.js';

/**
 * Winston write stream compatible with Morgan's `stream` option.
 * Morgan appends a newline to every message — we trim it before
 * handing it to Winston so log lines stay clean.
 */
const stream = {
  write: (message) => logger.http(message.trim()),
};

/**
 * Custom Morgan token: real client IP, respecting the
 * X-Forwarded-For header set by proxies (Nginx, Cloudflare, etc.)
 * This works because app.set('trust proxy', 1) is already configured.
 */
morgan.token('client-ip', (req) => req.ip || req.socket.remoteAddress);

/**
 * Log format:
 *   METHOD /path STATUS Xms — ip ::1
 * Example:
 *   POST /api/v1/login 200 12ms — ip ::1
 */
const format = ':method :url :status :response-time ms — ip :client-ip';

/**
 * Skip logging for health-check endpoints to avoid log noise in production.
 * Remove this if you need to audit health probe traffic.
 */
const skip = (req) => req.url === '/api/v1/health';

const httpLogger = morgan(format, { stream, skip });

export default httpLogger;
