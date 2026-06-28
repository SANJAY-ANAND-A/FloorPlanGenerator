import { Request, Response } from 'express';
import { getAuth } from '@clerk/express';
import mongoose from 'mongoose';
import { isDatabaseConnected } from '../config/database.js';
import { demoStore } from '../config/demoStore.js';
import { Floorplan } from '../models/Floorplan.js';
import type { Rating } from '../types/index.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getUserIdFromReq(req: Request): string {
  const auth = getAuth(req);
  if (auth?.userId) return auth.userId;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (req as any)['auth']?.userId ?? 'demo-user';
}

function isValidId(id: string): boolean {
  return isDatabaseConnected() ? mongoose.Types.ObjectId.isValid(id) : typeof id === 'string' && id.length > 0;
}

// ─── POST /api/rate ───────────────────────────────────────────────────────────

export async function rateFloorplan(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserIdFromReq(req);

    const { floorplanId, score, comment } = req.body as {
      floorplanId: string;
      score: number;
      comment?: string;
    };

    if (!isValidId(floorplanId)) {
      res.status(400).json({ success: false, error: 'Invalid floorplan ID' });
      return;
    }

    if (isDatabaseConnected()) {
      const floorplan = await Floorplan.findById(floorplanId);

      if (!floorplan) {
        res.status(404).json({ success: false, error: 'Floorplan not found' });
        return;
      }

      if (!floorplan.isPublic) {
        res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'Only public floorplans can be rated',
        });
        return;
      }

      if (floorplan.userId === userId) {
        res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You cannot rate your own floorplan',
        });
        return;
      }

      const existingIndex = floorplan.ratings.findIndex(
        (r: Rating) => r.userId === userId
      );

      if (existingIndex >= 0) {
        floorplan.ratings[existingIndex] = { userId, score, comment, createdAt: new Date() };
      } else {
        floorplan.ratings.push({ userId, score, comment, createdAt: new Date() });
      }

      await floorplan.save();

      res.status(200).json({
        success: true,
        data: {
          avgRating: floorplan.avgRating,
          totalRatings: floorplan.ratings.length,
          yourScore: score,
        },
        message: existingIndex >= 0 ? 'Your rating has been updated' : 'Rating submitted successfully',
      });
    } else {
      // Demo mode
      const doc = demoStore.findById(floorplanId);

      if (!doc) {
        res.status(404).json({ success: false, error: 'Floorplan not found' });
        return;
      }

      if (!doc.isPublic) {
        res.status(403).json({ success: false, error: 'Forbidden', message: 'Only public floorplans can be rated' });
        return;
      }

      if (doc.userId === userId) {
        res.status(403).json({ success: false, error: 'Forbidden', message: 'You cannot rate your own floorplan' });
        return;
      }

      const result = demoStore.addRating(floorplanId, { userId, score, comment });

      res.status(200).json({
        success: true,
        data: {
          avgRating: result?.avgRating ?? 0,
          totalRatings: result?.totalRatings ?? 0,
          yourScore: score,
        },
        message: 'Rating submitted successfully',
      });
    }
  } catch (err) {
    console.error('❌ rateFloorplan error:', err);
    res.status(500).json({ success: false, error: 'Failed to submit rating' });
  }
}

// ─── GET /api/rate/:floorplanId ───────────────────────────────────────────────

export async function getFloorplanRatings(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserIdFromReq(req);
    const { floorplanId } = req.params as { floorplanId: string };

    if (!isValidId(floorplanId)) {
      res.status(400).json({ success: false, error: 'Invalid floorplan ID' });
      return;
    }

    if (isDatabaseConnected()) {
      const floorplan = await Floorplan.findById(floorplanId).select('ratings avgRating isPublic userId');

      if (!floorplan) {
        res.status(404).json({ success: false, error: 'Floorplan not found' });
        return;
      }

      if (!floorplan.isPublic && floorplan.userId !== userId) {
        res.status(403).json({ success: false, error: 'Forbidden' });
        return;
      }

      const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      for (const r of floorplan.ratings) {
        distribution[r.score] = (distribution[r.score] ?? 0) + 1;
      }

      const userRating = floorplan.ratings.find((r: Rating) => r.userId === userId) ?? null;

      res.status(200).json({
        success: true,
        data: {
          avgRating: floorplan.avgRating,
          totalRatings: floorplan.ratings.length,
          distribution,
          userRating: userRating ? { score: userRating.score, comment: userRating.comment } : null,
        },
      });
    } else {
      const info = demoStore.getRatingInfo(floorplanId);

      if (!info) {
        res.status(404).json({ success: false, error: 'Floorplan not found' });
        return;
      }

      if (!info.isPublic && info.userId !== userId) {
        res.status(403).json({ success: false, error: 'Forbidden' });
        return;
      }

      const userRating = info.ratings.find((r) => r.userId === userId) ?? null;

      res.status(200).json({
        success: true,
        data: {
          avgRating: info.avgRating,
          totalRatings: info.totalRatings,
          distribution: info.distribution,
          userRating: userRating ? { score: userRating.score, comment: userRating.comment } : null,
        },
      });
    }
  } catch (err) {
    console.error('❌ getFloorplanRatings error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch ratings' });
  }
}