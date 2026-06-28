import { z } from 'zod';
import type { Room, ValidationResult, ValidationIssue } from '../types/index.js';
import {
  detectOverlaps,
  detectOutOfBounds,
  buildOverlapIssues,
  buildBoundsIssues,
  buildSizeIssues,
  isExteriorWall,
} from '../utils/geometry.js';

// ─── Zod Schemas ──────────────────────────────────────────────────────────────

const WallSchema = z.enum(['N', 'S', 'E', 'W']);

export const DoorZodSchema = z.object({
  wall: WallSchema,
  position: z.number().min(0).max(100),
  type: z.enum(['swing', 'sliding']),
});

export const WindowZodSchema = z.object({
  wall: WallSchema,
  position: z.number().min(0).max(100),
  width: z.number().min(1).max(100),
});

export const RoomZodSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(100),
  type: z.enum([
    'bedroom',
    'bathroom',
    'kitchen',
    'living',
    'dining',
    'hallway',
    'garage',
    'office',
    'storage',
    'laundry',
    'other',
  ]),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  width: z.number().min(1).max(100),
  height: z.number().min(1).max(100),
  color: z.string().max(20).optional(),
  doors: z.array(DoorZodSchema).default([]),
  windows: z.array(WindowZodSchema).default([]),
});

export const FloorplanZodSchema = z.object({
  rooms: z.array(RoomZodSchema).min(1, 'At least one room is required'),
  title: z.string().min(1).max(200).optional(),
});

export const GenerateRequestZodSchema = z.object({
  prompt: z.string().min(5, 'Prompt must be at least 5 characters').max(2000),
  style: z.string().max(50).optional(),
  squareFootage: z.number().positive().optional(),
  bedrooms: z.number().int().min(0).max(20).optional(),
  bathrooms: z.number().int().min(0).max(20).optional(),
});

export const RatingZodSchema = z.object({
  floorplanId: z.string().min(1),
  score: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
});

export const UpdateFloorplanZodSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  rooms: z.array(RoomZodSchema).min(1).optional(),
  isPublic: z.boolean().optional(),
});

// ─── Validation Pipeline ──────────────────────────────────────────────────────

/**
 * Full geometry + semantic validation of a list of rooms.
 *
 * Pipeline:
 *  1. Zod schema parse (type safety)
 *  2. Minimum size checks
 *  3. Bounds check (x + width <= 100, y + height <= 100)
 *  4. Overlap detection (AABB)
 *  5. Door validation
 *  6. Window validation (exterior walls only)
 */
export function validateRooms(rawRooms: unknown[]): ValidationResult {
  const issues: ValidationIssue[] = [];

  // ── Step 1: Zod schema parse ───────────────────────────────────────────────
  const parseResults = rawRooms.map((r, index) => {
    const result = RoomZodSchema.safeParse(r);
    if (!result.success) {
      const roomName = (r as Record<string, unknown>)?.['name'] ?? `Room[${index}]`;
      result.error.errors.forEach((e) => {
        issues.push({
          code: 'SCHEMA_ERROR',
          message: `Room "${roomName}" → ${e.path.join('.')}: ${e.message}`,
          severity: 'error',
          roomId: (r as Record<string, unknown>)?.['id'] as string | undefined,
        });
      });
      return null;
    }
    return result.data;
  });

  const validRooms: Room[] = parseResults.filter((r): r is Room => r !== null);

  // If schema parsing already failed, return early
  if (issues.some((i) => i.severity === 'error')) {
    return { valid: false, issues };
  }

  // ── Step 2: Minimum sizes ──────────────────────────────────────────────────
  issues.push(...buildSizeIssues(validRooms));

  // ── Step 3: Bounds check ───────────────────────────────────────────────────
  issues.push(...buildBoundsIssues(detectOutOfBounds(validRooms)));

  // ── Step 4: Overlap detection ──────────────────────────────────────────────
  const overlaps = detectOverlaps(validRooms);
  issues.push(...buildOverlapIssues(overlaps));

  // ── Step 5: Door validation ────────────────────────────────────────────────
  for (const room of validRooms) {
    for (const door of room.doors) {
      if (door.position < 0 || door.position > 100) {
        issues.push({
          code: 'INVALID_DOOR_POSITION',
          message: `Room "${room.name}" has a door on wall ${door.wall} with invalid position ${door.position} (must be 0–100)`,
          severity: 'error',
          roomId: room.id,
        });
      }
    }
  }

  // ── Step 6: Window validation (exterior walls only) ────────────────────────
  for (const room of validRooms) {
    for (const win of room.windows) {
      if (!isExteriorWall(room, win.wall)) {
        issues.push({
          code: 'INTERIOR_WINDOW',
          message: `Room "${room.name}" has a window on wall ${win.wall}, which is not an exterior wall`,
          severity: 'warning',
          roomId: room.id,
        });
      }
      if (win.position + win.width > 100) {
        issues.push({
          code: 'WINDOW_OUT_OF_WALL',
          message: `Room "${room.name}" has a window on wall ${win.wall} that extends beyond the wall edge`,
          severity: 'error',
          roomId: room.id,
        });
      }
    }
  }

  const hasErrors = issues.some((i) => i.severity === 'error');
  return { valid: !hasErrors, issues };
}

/**
 * Summarises validation issues into a concise error string for the AI retry prompt.
 */
export function formatIssuesForAI(issues: ValidationIssue[]): string {
  const errors = issues.filter((i) => i.severity === 'error');
  if (errors.length === 0) return 'No errors';
  return errors.map((e) => `- [${e.code}] ${e.message}`).join('\n');
}
