import { Router } from 'express';
import {
  listFloorplans,
  getFloorplan,
  updateFloorplan,
  deleteFloorplan,
  forkFloorplan,
} from '../controllers/floorplanController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { UpdateFloorplanZodSchema } from '../services/validationService.js';

const router = Router();

// All floorplan routes require authentication
router.use(requireAuth);

/**
 * GET /api/floorplans
 * List all floorplans belonging to the authenticated user.
 * Supports pagination: ?page=1&limit=20
 */
router.get('/', listFloorplans);

/**
 * GET /api/floorplans/:id
 * Get a specific floorplan. Returns 403 if private and not owner.
 */
router.get('/:id', getFloorplan);

/**
 * PUT /api/floorplans/:id
 * Update title, rooms, or visibility of a floorplan.
 * Only the owner can update.
 */
router.put('/:id', validate(UpdateFloorplanZodSchema), updateFloorplan);

/**
 * DELETE /api/floorplans/:id
 * Permanently delete a floorplan.
 * Only the owner can delete.
 */
router.delete('/:id', deleteFloorplan);

/**
 * POST /api/floorplans/:id/fork
 * Clone a public floorplan into the authenticated user's account.
 */
router.post('/:id/fork', forkFloorplan);

export default router;
