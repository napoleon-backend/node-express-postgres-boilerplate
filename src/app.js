import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import userRouter from './modules/users/routes/user.route.js';
import { errorHandler } from './middleware/errorHandler.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import httpLogger from './middleware/morgan.js';

const app = express();

// Trust the first proxy hop (Nginx, Heroku, Cloudflare, etc.)
// This ensures req.ip reflects the real client IP from X-Forwarded-For,
// which is critical for rate limiting to work correctly in production.
// Use `1` for a single trusted proxy layer; increase or use a CIDR
// string if you have multiple proxy layers (e.g., 'loopback, linklocal, uniquelocal').
app.set('trust proxy', 1);

// HTTP request logger — must be first so every request is captured,
// including those rejected by rate limiting or authentication.
app.use(httpLogger);

app.use(
  helmet({
    // Content Security Policy: Configures where scripts, styles, and assets can be loaded from
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"], // unsafe-inline allows basic local script tags if needed
        styleSrc: ["'self'", "'unsafe-inline'"], // Allows local CSS injection frameworks
        imgSrc: ["'self'", 'data:', 'blob:'], // Allows standard images and base64 string images
        connectSrc: ["'self'"], // Restricts API connections to the same host
      },
    },
    // Cross-Origin Embedder Policy: Prevents document loading cross-origin resources
    crossOriginEmbedderPolicy: false,
  }),
);

// Global rate limiter — applied to ALL routes.
// Must come after Helmet so security headers are always set,
// but before CORS/body parsers to reject early at minimal cost.
app.use(globalLimiter);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, or Postman)
    if (!origin) return callback(null, true);

    // Check if the incoming domain is explicitly whitelisted
    if (
      env.allowedOrigins.indexOf(origin) !== -1 ||
      env.nodeEnv === 'development'
    ) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS security policy'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true, // Allows cookies / authorization headers to slide through safely
  optionsSuccessStatus: 200, // Some legacy browsers (IE11) choke on a 204 response
};

app.use(cors(corsOptions));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/v1', userRouter);

// Catch-all Route for 404 (Not Found) errors
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Error Handler Middleware
app.use(errorHandler);

export default app;
