import winston from 'winston';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const { combine, timestamp, colorize, printf, json, errors } = winston.format;

// ─── Resolve the project root absolutely ───────────────────────────────────────
// __dirname doesn't exist in ESM — reconstruct it from import.meta.url.
// This guarantees Winston always writes to <project-root>/logs/ regardless
// of which directory the process was launched from.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..'); // src/utils -> src -> root
const LOGS_DIR = path.join(ROOT_DIR, 'logs');

// Force-create the logs directory. Safe to call even if it already exists.
mkdirSync(LOGS_DIR, { recursive: true });

const isDev = process.env.NODE_ENV !== 'production';

// ─── Dev Format ────────────────────────────────────────────────────────────────
// Colorized, single-line, human-readable output for terminal readability.
// Example: 2026-06-24 16:00:00 [info]: Server running on port 3000
const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ timestamp, level, message, stack }) => {
    return stack
      ? `${timestamp} [${level}]: ${message}\n${stack}`
      : `${timestamp} [${level}]: ${message}`;
  }),
);

// ─── Production Format ─────────────────────────────────────────────────────────
// Structured JSON — parseable by Datadog, CloudWatch, ELK, etc.
const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  json(),
);

// ─── Transports ────────────────────────────────────────────────────────────────
// File transports are ALWAYS active (dev + production) so you can verify
// file writes locally without changing NODE_ENV.
// In production the console transport is kept too — container orchestrators
// (Docker, K8s) collect stdout/stderr for forwarding to aggregators.
const transports = [
  new winston.transports.Console(),

  // errors only — low-volume, easy to set alerts on
  new winston.transports.File({
    filename: path.join(LOGS_DIR, 'error.log'),
    level: 'error',
  }),

  // all levels — full audit trail
  new winston.transports.File({
    filename: path.join(LOGS_DIR, 'combined.log'),
  }),
];

// ─── Logger Instance ───────────────────────────────────────────────────────────
// npm levels: error(0) warn(1) info(2) http(3) verbose(4) debug(5)
// 'http' in dev captures Morgan's per-request logs.
// 'info' in production keeps files lean (Morgan http logs are very high-volume).
const logger = winston.createLogger({
  level: isDev ? 'http' : 'info',
  format: isDev ? devFormat : prodFormat,
  transports,
  exitOnError: false,
});

export default logger;
