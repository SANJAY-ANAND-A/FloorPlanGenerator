import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { isDatabaseConnected } from '../config/database.js';
import { demoStore } from '../config/demoStore.js';
import { getUserId } from '../middleware/auth.js';
import { Floorplan } from '../models/Floorplan.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isValidMongoId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

function isValidDemoId(id: string): boolean {
  return typeof id === 'string' && id.length > 0;
}

function isValidId(id: string): boolean {
  return isDatabaseConnected() ? isValidMongoId(id) : isValidDemoId(id);
}

export async function listFloorplans(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserId(req);
    const page = Math.max(1, parseInt((req.query['page'] as string) ?? '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt((req.query['limit'] as string) ?? '20', 10)));

    if (isDatabaseConnected()) {
      const skip = (page - 1) * limit;
      const [floorplans, total] = await Promise.all([
        Floorplan.find({ userId })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .select('-ratings')
          .lean(),
        Floorplan.countDocuments({ userId }),
      ]);

      res.status(200).json({
        success: true,
        data: floorplans,
        pagination: { total, page, limit, pages: Math.ceil(total / limit) },
      });
    } else {
      const data = demoStore.findByUser(userId, page, limit);
      const total = demoStore.countByUser(userId);

      res.status(200).json({
        success: true,
        data,
        pagination: { total, page, limit, pages: Math.ceil(total / limit) },
      });
    }
  } catch (err) {
    console.error('❌ listFloorplans error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch floorplans' });
  }
}

// ─── GET /api/floorplans/:id ──────────────────────────────────────────────────

export async function getFloorplan(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserId(req);
    const { id } = req.params as { id: string };

    if (!isValidId(id)) {
      res.status(400).json({ success: false, error: 'Invalid floorplan ID' });
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let floorplan: any;

    if (isDatabaseConnected()) {
      floorplan = await Floorplan.findById(id).lean();
    } else {
      floorplan = demoStore.findById(id);
    }

    if (!floorplan) {
      res.status(404).json({ success: false, error: 'Floorplan not found' });
      return;
    }

    if (floorplan.userId !== userId && !floorplan.isPublic) {
      res.status(403).json({ success: false, error: 'Forbidden' });
      return;
    }

    res.status(200).json({ success: true, data: floorplan });
  } catch (err) {
    console.error('❌ getFloorplan error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch floorplan' });
  }
}

// ─── PUT /api/floorplans/:id ──────────────────────────────────────────────────

export async function updateFloorplan(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserId(req);
    const { id } = req.params as { id: string };

    if (!isValidId(id)) {
      res.status(400).json({ success: false, error: 'Invalid floorplan ID' });
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let floorplan: any;

    if (isDatabaseConnected()) {
      floorplan = await Floorplan.findById(id);
    } else {
      floorplan = demoStore.findById(id);
    }

    if (!floorplan) {
      res.status(404).json({ success: false, error: 'Floorplan not found' });
      return;
    }

    if (floorplan.userId !== userId) {
      res.status(403).json({ success: false, error: 'Forbidden: you do not own this floorplan' });
      return;
    }

    const { title, rooms, isPublic } = req.body as {
      title?: string;
      rooms?: unknown[];
      isPublic?: boolean;
    };

    if (isDatabaseConnected()) {
      if (title !== undefined) floorplan.title = title;
      if (isPublic !== undefined) floorplan.isPublic = isPublic;
      if (rooms !== undefined) floorplan.rooms = rooms as typeof floorplan.rooms;
      await floorplan.save();
      res.status(200).json({
        success: true,
        data: floorplan.toJSON(),
        message: 'Floorplan updated successfully',
      });
    } else {
      const updated = demoStore.update(id, { title, rooms: rooms as typeof floorplan.rooms, isPublic });
      res.status(200).json({
        success: true,
        data: updated,
        message: 'Floorplan updated successfully',
      });
    }
  } catch (err) {
    console.error('❌ updateFloorplan error:', err);
    res.status(500).json({ success: false, error: 'Failed to update floorplan' });
  }
}

// ─── DELETE /api/floorplans/:id ───────────────────────────────────────────────

export async function deleteFloorplan(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserId(req);
    const { id } = req.params as { id: string };

    if (!isValidId(id)) {
      res.status(400).json({ success: false, error: 'Invalid floorplan ID' });
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let floorplan: any;

    if (isDatabaseConnected()) {
      floorplan = await Floorplan.findById(id);
    } else {
      floorplan = demoStore.findById(id);
    }

    if (!floorplan) {
      res.status(404).json({ success: false, error: 'Floorplan not found' });
      return;
    }

    if (floorplan.userId !== userId) {
      res.status(403).json({ success: false, error: 'Forbidden: you do not own this floorplan' });
      return;
    }

    if (isDatabaseConnected()) {
      await floorplan.deleteOne();
    } else {
      demoStore.delete(id);
    }

    res.status(200).json({
      success: true,
      message: 'Floorplan deleted successfully',
    });
  } catch (err) {
    console.error('❌ deleteFloorplan error:', err);
    res.status(500).json({ success: false, error: 'Failed to delete floorplan' });
  }
}

// ─── POST /api/floorplans/:id/fork ────────────────────────────────────────────

export async function forkFloorplan(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserId(req);
    const { id } = req.params as { id: string };

    if (!isValidId(id)) {
      res.status(400).json({ success: false, error: 'Invalid floorplan ID' });
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let original: any;

    if (isDatabaseConnected()) {
      original = await Floorplan.findById(id).lean();
    } else {
      original = demoStore.findById(id);
    }

    if (!original) {
      res.status(404).json({ success: false, error: 'Floorplan not found' });
      return;
    }

    if (!original.isPublic && original.userId !== userId) {
      res.status(403).json({ success: false, error: 'Forbidden: this floorplan is private' });
      return;
    }

    if (isDatabaseConnected()) {
      const forked = await Floorplan.create({
        userId,
        title: `${original.title} (Fork)`,
        prompt: original.prompt,
        rooms: original.rooms,
        isPublic: false,
        forkedFrom: original._id,
      });

      res.status(201).json({
        success: true,
        data: forked.toJSON(),
        message: `Forked from "${original.title}"`,
      });
    } else {
      const forked = demoStore.create({
        userId,
        title: `${original.title} (Fork)`,
        prompt: original.prompt,
        rooms: original.rooms,
        isPublic: false,
        forkedFrom: original._id,
      });

      res.status(201).json({
        success: true,
        data: forked,
        message: `Forked from "${original.title}"`,
      });
    }
  } catch (err) {
    console.error('❌ forkFloorplan error:', err);
    res.status(500).json({ success: false, error: 'Failed to fork floorplan' });
  }
}