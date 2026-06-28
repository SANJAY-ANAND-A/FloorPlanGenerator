import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import { getAuth } from '@clerk/express';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getClientKey(req: Request): string {
  // Prefer Clerk userId for authenticated users, fall back to IP
  try {
    const auth = getAuth(req);
    if (auth?.userId) return `user:${auth.userId}`;
  } catch {
    // not authenticated
  }
  const forwarded = req.headers['x-forwarded-for'];
  const ip = Array.isArray(forwarded) ? forwarded[0] : (forwarded ?? req.socket.remoteAddress ?? 'unknown');
  return `ip:${ip}`;
}

function rateLimitResponse(_req: Request, res: Response): void {
  res.status(429).json({
    success: false,
    error: 'Too Many Requests',
    message: 'You have exceeded the request limit. Please slow down and try again later.',
  });
}

// ─── AI Generation Rate Limiter ───────────────────────────────────────────────
// Strict: 10 AI generations per hour per user/IP

export const generateRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  keyGenerator: getClientKey,
  handler: rateLimitResponse,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many generation requests',
  skipSuccessfulRequests: false,
});

// ─── General API Rate Limiter ─────────────────────────────────────────────────
// Lenient: 200 requests per 15 minutes

export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  keyGenerator: getClientKey,
  handler: rateLimitResponse,
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── Rating Rate Limiter ──────────────────────────────────────────────────────
// One rating per floorplan per hour (enforced in controller)
// This is a secondary API-level guard: 30 rating calls per hour

export const ratingRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30,
  keyGenerator: getClientKey,
  handler: rateLimitResponse,
  standardHeaders: true,
  legacyHeaders: false,
});
