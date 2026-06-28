import { Router } from 'express';
import { handleGenerate, handleValidate } from '../controllers/generateController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { generateRateLimit } from '../middleware/rateLimit.js';
import { GenerateRequestZodSchema } from '../services/validationService.js';
import { z } from 'zod';

const router = Router();

const ValidateBodySchema = z.object({
  rooms: z.array(z.unknown()).min(1),
});

/**
 * POST /api/generate
 * Generate a new floorplan from a natural language prompt using AI.
 * Rate limited to 10 requests/hour per user.
 */
router.post(
  '/',
  requireAuth,
  generateRateLimit,
  validate(GenerateRequestZodSchema),
  handleGenerate
);

/**
 * POST /api/validate
 * Validate a room layout without saving it.
 * Authenticated users only.
 */
router.post(
  '/validate',
  requireAuth,
  validate(ValidateBodySchema),
  handleValidate
);

export default router;
