import 'dotenv/config';
import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { clerkAuth } from './middleware/auth.js';
import { generalRateLimit } from './middleware/rateLimit.js';
import generateRoutes from './routes/generate.js';
import floorplanRoutes from './routes/floorplans.js';
import galleryRoutes from './routes/gallery.js';
import ratingRoutes from './routes/ratings.js';
import { getDatabaseStatus } from './config/database.js';

// ─── App Factory ──────────────────────────────────────────────────────────────

export function createApp(): Application {
  const app = express();

  // ── Security headers ──────────────────────────────────────────────────────
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // ── CORS ──────────────────────────────────────────────────────────────────
  const allowedOrigins = (process.env['ALLOWED_ORIGINS'] ?? 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim());

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, curl, Postman)
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error(`CORS: origin ${origin} not allowed`));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // ── Body parsing ──────────────────────────────────────────────────────────
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // ── Logging ───────────────────────────────────────────────────────────────
  const logFormat = process.env['NODE_ENV'] === 'production' ? 'combined' : 'dev';
  app.use(morgan(logFormat));

  // ── Global rate limit ─────────────────────────────────────────────────────
  app.use('/api', generalRateLimit);

  // ── Clerk authentication middleware (attaches auth to all requests) ────────
  app.use(clerkAuth);

  // ── Health check ──────────────────────────────────────────────────────────
  app.get('/health', (_req: Request, res: Response) => {
    const db = getDatabaseStatus();
    res.status(db.readyState === 1 ? 200 : 503).json({
      status: db.readyState === 1 ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      database: db,
      version: process.env['npm_package_version'] ?? '1.0.0',
    });
  });

  // ── API routes ────────────────────────────────────────────────────────────
  app.use('/api/generate',   generateRoutes);
  app.use('/api/validate',   generateRoutes);   // validate sub-route lives in generateRoutes
  app.use('/api/floorplans', floorplanRoutes);
  app.use('/api/gallery',    galleryRoutes);
  app.use('/api/templates',  galleryRoutes);    // /api/templates handled in gallery router
  app.use('/api/rate',       ratingRoutes);

  // ── 404 handler ───────────────────────────────────────────────────────────
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: 'Not Found',
      message: 'The requested endpoint does not exist',
    });
  });

  // ── Global error handler ──────────────────────────────────────────────────
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('🔥 Unhandled error:', err);

    if (err.message.startsWith('CORS')) {
      res.status(403).json({ success: false, error: 'CORS Error', message: err.message });
      return;
    }

    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: process.env['NODE_ENV'] === 'production'
        ? 'Something went wrong. Please try again.'
        : err.message,
    });
  });

  return app;
}
