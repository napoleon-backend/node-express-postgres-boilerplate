import { rateLimit } from "express-rate-limit";

/**
 * Shared handler that formats blocked responses to match the app's
 * structured error shape: { success: false, message: '...' }
 */
const rateLimitHandler = (req, res) => {
  res.status(429).json({
    success: false,
    message:
      "Too many requests from this IP address. Please wait a moment and try again.",
  });
};

/**
 * Global Limiter
 * Applied app-wide in app.js to guard against basic DoS attacks.
 * Allows up to 100 requests per 15-minute window per IP.
 */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  handler: rateLimitHandler,
});

/**
 * Auth Limiter
 * A stricter instance applied only to authentication endpoints
 * (/login, /register, /reactivate) to prevent brute-force attacks.
 * Allows up to 10 attempts per 15-minute window per IP.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // strict cap for sensitive auth routes
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message:
        "Too many login or registration attempts from this IP address. Please try again after 15 minutes.",
    });
  },
});
