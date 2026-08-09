const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");

/**
 * CORS — only origins listed in CLIENT_ORIGIN (comma-separated) may call
 * the API from a browser. Requests with no Origin header (curl, mobile
 * apps, server-to-server, Postman) are still allowed through, since they
 * aren't subject to the same-origin policy CORS protects against.
 */
function buildCorsOptions() {
  const raw = process.env.CLIENT_ORIGIN || "http://localhost:5173";
  const allowedOrigins = raw
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  return {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
  };
}

/** Standard security headers (X-Frame-Options, X-Content-Type-Options,
 *  Strict-Transport-Security, etc). Safe default for a JSON-only API —
 *  no HTML is served, so the default CSP can't break anything here. */
const securityHeaders = helmet();

/** General limiter applied to every /api request. Generous enough for
 *  normal in-store POS use (browsing inventory, dashboard polling). */
const apiLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests. Please slow down and try again shortly." },
});

/** Tighter limiter specifically on the endpoints that create transactions
 *  (sell/buy/trade) — guards against accidental rapid double-submits and
 *  abuse without affecting normal checkout speed. */
const transactionLimiter = rateLimit({
  windowMs: Number(process.env.TX_RATE_LIMIT_WINDOW_MS) || 60 * 1000,
  max: Number(process.env.TX_RATE_LIMIT_MAX) || 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many transactions submitted in a short time. Please wait a moment." },
});

/** Strips any request key starting with "$" or containing "." from
 *  req.body / req.query / req.params — the NoSQL equivalent of SQL
 *  injection protection. Blocks operator-injection payloads like
 *  { "email": { "$gt": "" } } from reaching a Mongoose query. Only
 *  touches object *keys*, so normal text values (names, notes, IMEIs)
 *  are completely unaffected. */
const sanitizeInput = mongoSanitize({
  replaceWith: "_",
  onSanitize: ({ key }) => {
    console.warn(`[security] sanitized a blocked key in request input: "${key}"`);
  },
});

module.exports = { buildCorsOptions, securityHeaders, apiLimiter, transactionLimiter, sanitizeInput };
