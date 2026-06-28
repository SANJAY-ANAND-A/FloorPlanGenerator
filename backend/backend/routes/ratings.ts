import { Router } from 'express';
import { rateFloorplan, getFloorplanRatings } from '../controllers/ratingController.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ratingRateLimit } from '../middleware/rateLimit.js';
import { RatingZodSchema } from '../services/validationService.js';

const router = Router();

/**
 * POST /api/rate
 * Submit or update a rating for a public floorplan.
 * Requires authentication.
 */
router.post(
  '/',
  requireAuth,
  ratingRateLimit,
  validate(RatingZodSchema),
  rateFloorplan
);

/**
 * GET /api/rate/:floorplanId
 * Get rating info for a floorplan.
 * Optional auth — returns the user's own rating if logged in.
 */
router.get('/:floorplanId', optionalAuth, getFloorplanRatings);

export default router;
