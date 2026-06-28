import type { Room, ValidationIssue } from '../types/index.js';

// ─── AABB Overlap ─────────────────────────────────────────────────────────────

/**
 * Returns true if two axis-aligned bounding boxes overlap.
 * Uses strict inequality so touching edges are NOT considered overlapping.
 */
export function aabbOverlap(a: Room, b: Room): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * Detect all overlapping room pairs.
 * Returns an array of [roomA, roomB] pairs.
 */
export function detectOverlaps(rooms: Room[]): Array<[Room, Room]> {
  const overlaps: Array<[Room, Room]> = [];
  for (let i = 0; i < rooms.length; i++) {
    for (let j = i + 1; j < rooms.length; j++) {
      const a = rooms[i]!;
      const b = rooms[j]!;
      if (aabbOverlap(a, b)) {
        overlaps.push([a, b]);
      }
    }
  }
  return overlaps;
}

// ─── Bounds Check ─────────────────────────────────────────────────────────────

/**
 * Check that a room is fully within the 0–100 grid.
 */
export function isWithinBounds(room: Room): boolean {
  return (
    room.x >= 0 &&
    room.y >= 0 &&
    room.x + room.width <= 100 &&
    room.y + room.height <= 100
  );
}

/**
 * Returns out-of-bounds rooms.
 */
export function detectOutOfBounds(rooms: Room[]): Room[] {
  return rooms.filter((r) => !isWithinBounds(r));
}

// ─── Exterior Wall Detection ──────────────────────────────────────────────────

/**
 * An exterior wall is one that touches the boundary of the 0–100 grid.
 * N wall: y === 0
 * S wall: y + height === 100
 * W wall: x === 0
 * E wall: x + width === 100
 */
export function getExteriorWalls(room: Room): Set<string> {
  const walls = new Set<string>();
  if (room.y === 0) walls.add('N');
  if (room.y + room.height === 100) walls.add('S');
  if (room.x === 0) walls.add('W');
  if (room.x + room.width === 100) walls.add('E');
  return walls;
}

/**
 * Checks whether a given wall of a room is exterior.
 */
export function isExteriorWall(room: Room, wall: string): boolean {
  return getExteriorWalls(room).has(wall);
}

// ─── Snap Utilities ───────────────────────────────────────────────────────────

/**
 * Snap a value to the nearest grid increment.
 */
export function snapToGrid(value: number, gridSize: number = 1): number {
  return Math.round(value / gridSize) * gridSize;
}

/**
 * Snap all room dimensions to the nearest grid unit.
 */
export function snapRoomToGrid(room: Room, gridSize: number = 1): Room {
  return {
    ...room,
    x: snapToGrid(room.x, gridSize),
    y: snapToGrid(room.y, gridSize),
    width: snapToGrid(room.width, gridSize),
    height: snapToGrid(room.height, gridSize),
  };
}

/**
 * Attempt to auto-fix rooms by clamping them within bounds.
 */
export function clampRoomToBounds(room: Room): Room {
  const x = Math.max(0, Math.min(room.x, 99));
  const y = Math.max(0, Math.min(room.y, 99));
  const width = Math.max(1, Math.min(room.width, 100 - x));
  const height = Math.max(1, Math.min(room.height, 100 - y));
  return { ...room, x, y, width, height };
}

// ─── Room Adjacency ───────────────────────────────────────────────────────────

/**
 * Returns true if two rooms share a wall (are adjacent).
 */
export function areAdjacent(a: Room, b: Room): boolean {
  const aRight = a.x + a.width;
  const bRight = b.x + b.width;
  const aBottom = a.y + a.height;
  const bBottom = b.y + b.height;

  // Horizontal adjacency (share a vertical wall)
  const horizontallyAdjacent =
    (aRight === b.x || bRight === a.x) &&
    Math.max(a.y, b.y) < Math.min(aBottom, bBottom);

  // Vertical adjacency (share a horizontal wall)
  const verticallyAdjacent =
    (aBottom === b.y || bBottom === a.y) &&
    Math.max(a.x, b.x) < Math.min(aRight, bRight);

  return horizontallyAdjacent || verticallyAdjacent;
}

// ─── Minimum Size Rules ───────────────────────────────────────────────────────

export const MINIMUM_SIZES: Record<string, { width: number; height: number }> = {
  bedroom:  { width: 10, height: 10 },
  bathroom: { width: 5,  height: 7  },
  kitchen:  { width: 8,  height: 8  },
  living:   { width: 12, height: 12 },
  dining:   { width: 8,  height: 8  },
  hallway:  { width: 3,  height: 3  },
  garage:   { width: 10, height: 15 },
  office:   { width: 8,  height: 8  },
  storage:  { width: 3,  height: 3  },
  laundry:  { width: 5,  height: 5  },
  other:    { width: 3,  height: 3  },
};

export function checkMinimumSize(room: Room): boolean {
  const min = MINIMUM_SIZES[room.type] ?? { width: 3, height: 3 };
  return room.width >= min.width && room.height >= min.height;
}

/**
 * Generate detailed validation issues from a list of rooms.
 */
export function buildOverlapIssues(overlaps: Array<[Room, Room]>): ValidationIssue[] {
  return overlaps.map(([a, b]) => ({
    code: 'ROOM_OVERLAP',
    message: `Room "${a.name}" overlaps with "${b.name}"`,
    severity: 'error' as const,
    roomId: a.id,
  }));
}

export function buildBoundsIssues(outOfBoundsRooms: Room[]): ValidationIssue[] {
  return outOfBoundsRooms.map((r) => ({
    code: 'OUT_OF_BOUNDS',
    message: `Room "${r.name}" exceeds the 0–100 grid boundaries (x:${r.x} y:${r.y} w:${r.width} h:${r.height})`,
    severity: 'error' as const,
    roomId: r.id,
  }));
}

export function buildSizeIssues(rooms: Room[]): ValidationIssue[] {
  return rooms
    .filter((r) => !checkMinimumSize(r))
    .map((r) => {
      const min = MINIMUM_SIZES[r.type] ?? { width: 3, height: 3 };
      return {
        code: 'ROOM_TOO_SMALL',
        message: `Room "${r.name}" (${r.type}) is ${r.width}x${r.height} but minimum is ${min.width}x${min.height}`,
        severity: 'error' as const,
        roomId: r.id,
      };
    });
}
