import { config } from '../env.js';
import logger from '../utils/logger.js';

/**
 * Global error handling middleware.
 *
 * Response envelope mirrors ApiResponse exactly:
 *   { success, statusCode, message, data, stack? }
 *
 * `data` is always null on errors so front-end consumers can
 * destructure the same shape regardless of success or failure.
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Structured error log — searchable by status, path, and method in aggregators.
  // 4xx errors are operational (expected); 5xx are programmer errors.
  logger.error(message, {
    statusCode,
    method: req.method,
    path: req.originalUrl,
    ip: req.ip,
    stack: err.stack,
  });

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    data: null,
    // Stack trace is only exposed in development to avoid leaking internals
    ...(config.env === 'development' && { stack: err.stack }),
  });
};
