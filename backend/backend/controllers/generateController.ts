import { Request, Response } from 'express';
import { isDatabaseConnected } from '../config/database.js';
import { demoStore } from '../config/demoStore.js';
import { getUserId } from '../middleware/auth.js';
import { generateFloorplan } from '../services/aiService.js';
import { validateRooms } from '../services/validationService.js';
import { Floorplan } from '../models/Floorplan.js';
import type { AIGenerationRequest } from '../types/index.js';

// ─── POST /api/generate ───────────────────────────────────────────────────────

export async function handleGenerate(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserId(req);
    const request: AIGenerationRequest = req.body as AIGenerationRequest;

    console.log(`📐 Generating floorplan for user ${userId}: "${request.prompt}"`);

    const generationResult = await generateFloorplan(request);

    if (isDatabaseConnected()) {
      const floorplan = await Floorplan.create({
        userId,
        title: generationResult.title,
        prompt: generationResult.prompt,
        rooms: generationResult.rooms,
        isPublic: false,
      });

      res.status(201).json({
        success: true,
        data: {
          floorplan: floorplan.toJSON(),
          isFallback: generationResult.title.includes('fallback'),
        },
        message: 'Floorplan generated successfully',
      });
    } else {
      const floorplan = demoStore.create({
        userId,
        title: generationResult.title,
        prompt: generationResult.prompt,
        rooms: generationResult.rooms,
        isPublic: false,
      });

      res.status(201).json({
        success: true,
        data: {
          floorplan,
          isFallback: generationResult.title.includes('fallback'),
        },
        message: 'Floorplan generated successfully',
      });
    }
  } catch (err) {
    console.error('❌ Generate error:', err);
    const message = err instanceof Error ? err.message : 'Internal server error';
    res.status(500).json({
      success: false,
      error: 'Generation Failed',
      message,
    });
  }
}

// ─── POST /api/validate ───────────────────────────────────────────────────────

export async function handleValidate(req: Request, res: Response): Promise<void> {
  try {
    const { rooms } = req.body as { rooms: unknown[] };

    if (!Array.isArray(rooms)) {
      res.status(422).json({
        success: false,
        error: 'Validation Error',
        message: '"rooms" must be an array',
      });
      return;
    }

    const result = validateRooms(rooms);

    res.status(200).json({
      success: true,
      data: result,
      message: result.valid
        ? 'Floorplan layout is valid'
        : `Found ${result.issues.filter((i) => i.severity === 'error').length} error(s)`,
    });
  } catch (err) {
    console.error('❌ Validate error:', err);
    res.status(500).json({
      success: false,
      error: 'Validation Failed',
      message: err instanceof Error ? err.message : 'Internal server error',
    });
  }
}