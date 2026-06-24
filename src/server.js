// This file will contain the configurations for the server and will call the app.js file
import { config } from './env.js';
import app from './app.js';
import logger from './utils/logger.js';

// Handle uncaught exceptions
// These are fatal — log and exit immediately. No attempt to recover.
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! Shutting down...', {
    name: err.name,
    message: err.message,
    stack: err.stack,
  });
  process.exit(1);
});

// Boot log — fires immediately, forcing Winston to open file streams
// and write the first line to combined.log before the port is bound.
logger.info('Server system initialized successfully. Log streams active.', {
  env: config.env,
  port: config.port,
});

const server = app.listen(config.port, () => {
  logger.info(`Server running in ${config.env} mode on port ${config.port}`);
});

// Handle unhandled promise rejections
// Give the server a chance to finish in-flight requests before exiting.
process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! Shutting down...', {
    name: err.name,
    message: err.message,
    stack: err.stack,
  });
  server.close(() => {
    process.exit(1);
  });
});
