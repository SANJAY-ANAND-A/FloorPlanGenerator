import { Request, Response } from 'express';
import { getAuth } from '@clerk/express';
import { isDatabaseConnected } from '../config/database.js';
import { demoStore } from '../config/demoStore.js';
import { getAllTemplates } from '../services/templateService.js';
import { Floorplan } from '../models/Floorplan.js';

// ─── GET /api/gallery ─────────────────────────────────────────────────────────

export async function getGallery(req: Request, res: Response): Promise<void> {
  try {
    const page = Math.max(1, parseInt((req.query['page'] as string) ?? '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt((req.query['limit'] as string) ?? '20', 10)));
    const sortBy = (req.query['sort'] as string) ?? 'avgRating';

    const validSorts: Record<string, Record<string, number>> = {
      avgRating: { avgRating: -1, createdAt: -1 },
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
    };
    const sortQuery = validSorts[sortBy] ?? validSorts['avgRating']!;

    if (isDatabaseConnected()) {
      const skip = (page - 1) * limit;
      const [floorplans, total] = await Promise.all([
        Floorplan.find({ isPublic: true })
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .sort(sortQuery as any)
          .skip(skip)
          .limit(limit)
          .select('-ratings')
          .lean(),
        Floorplan.countDocuments({ isPublic: true }),
      ]);

      res.status(200).json({
        success: true,
        data: floorplans,
        pagination: { total, page, limit, pages: Math.ceil(total / limit) },
      });
    } else {
      const data = demoStore.findPublic(page, limit);
      const total = demoStore.countPublic();

      res.status(200).json({
        success: true,
        data,
        pagination: { total, page, limit, pages: Math.ceil(total / limit) },
      });
    }
  } catch (err) {
    console.error('❌ getGallery error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch gallery' });
  }
}

// ─── GET /api/templates ───────────────────────────────────────────────────────

export async function getTemplates(_req: Request, res: Response): Promise<void> {
  try {
    const templates = getAllTemplates();

    res.status(200).json({
      success: true,
      data: templates,
      message: `${templates.length} templates available`,
    });
  } catch (err) {
    console.error('❌ getTemplates error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch templates' });
  }
}