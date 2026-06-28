import { Request, Response, NextFunction } from 'express';
import { getAuth, clerkMiddleware } from '@clerk/express';

// ─── Demo / Clerk detection ────────────────────────────────────────────────────

const clerkSecretKey = process.env['CLERK_SECRET_KEY'];
const isDemoMode = !clerkSecretKey || clerkSecretKey.startsWith('sk_test_...') || clerkSecretKey === '';

if (isDemoMode) {
  console.warn('⚠️  Clerk not configured — auth is bypassed (demo mode)');
}

// ─── Clerk Middleware (attaches auth to all requests) ─────────────────────────

// In demo mode, use a mock middleware that attaches a demo userId
const mockAuthMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (req as any)['auth'] = {
    userId: 'demo-user-' + (req.ip ?? '127.0.0.1').replace(/[^a-zA-Z0-9]/g, ''),
  };
  next();
};

export const clerkAuth = isDemoMode ? mockAuthMiddleware : clerkMiddleware();

// ─── Require Auth Guard ───────────────────────────────────────────────────────

/**
 * Protects a route by requiring a valid Clerk session.
 * Must be used AFTER clerkMiddleware() is applied globally.
 * In demo mode, always allows with a demo userId.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (isDemoMode) {
    next();
    return;
  }

  try {
    const auth = getAuth(req);

    if (!auth || !auth.userId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'A valid session token is required to access this resource.',
      });
      return;
    }

    next();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Authentication error';
    res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message,
    });
  }
}

/**
 * Extracts userId from the Clerk auth object.
 * In demo mode, returns a dummy userId.
 */
export function getUserId(req: Request): string {
  if (isDemoMode) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const auth = (req as any)['auth'] as { userId?: string } | undefined;
    return auth?.userId ?? 'demo-user';
  }

  const auth = getAuth(req);
  if (!auth?.userId) {
    throw new Error('No authenticated user on request');
  }
  return auth.userId;
}

/**
 * Optional auth — attaches userId if present but does NOT reject unauthenticated requests.
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  next();
}
