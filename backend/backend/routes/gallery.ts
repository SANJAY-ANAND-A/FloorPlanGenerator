import { Router } from 'express';
import { getGallery, getTemplates } from '../controllers/galleryController.js';

const router = Router();

/**
 * GET /api/gallery
 * Public feed of top-rated floorplans.
 * No authentication required.
 * Supports: ?page=1&limit=20&sort=avgRating|newest|oldest
 */
router.get('/', getGallery);

/**
 * GET /api/templates
 * Returns all pre-made floorplan templates.
 * No authentication required.
 */
router.get('/templates', getTemplates);

export default router;
