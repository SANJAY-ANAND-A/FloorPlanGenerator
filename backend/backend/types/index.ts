import { Request } from 'express';

// ─── Door & Window ────────────────────────────────────────────────────────────

export type WallSide = 'N' | 'S' | 'E' | 'W';
export type DoorType = 'swing' | 'sliding';

export interface Door {
  wall: WallSide;
  position: number; // 0–100 along the wall
  type: DoorType;
}

export interface Window {
  wall: WallSide;
  position: number; // 0–100 along the wall
  width: number;    // percentage of wall length
}

// ─── Room ─────────────────────────────────────────────────────────────────────

export type RoomType =
  | 'bedroom'
  | 'bathroom'
  | 'kitchen'
  | 'living'
  | 'dining'
  | 'hallway'
  | 'garage'
  | 'office'
  | 'storage'
  | 'laundry'
  | 'other';

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  doors: Door[];
  windows: Window[];
}

// ─── Rating ───────────────────────────────────────────────────────────────────

export interface Rating {
  userId: string;
  score: number;   // 1–5
  comment?: string;
  createdAt?: Date;
}

// ─── Floorplan ────────────────────────────────────────────────────────────────

export interface IFloorplan {
  _id?: string;
  userId: string;
  title: string;
  prompt?: string;
  rooms: Room[];
  isPublic: boolean;
  ratings: Rating[];
  avgRating: number;
  forkedFrom?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// ─── AI ───────────────────────────────────────────────────────────────────────

export interface AIGenerationRequest {
  prompt: string;
  style?: string;
  squareFootage?: number;
  bedrooms?: number;
  bathrooms?: number;
}

export interface AIGenerationResponse {
  rooms: Room[];
  title: string;
  prompt: string;
}

// ─── Validation ───────────────────────────────────────────────────────────────

export type ValidationSeverity = 'error' | 'warning';

export interface ValidationIssue {
  code: string;
  message: string;
  severity: ValidationSeverity;
  roomId?: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthenticatedRequest extends Request {
  auth?: {
    userId: string | null;
    sessionId?: string | null;
  };
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = unknown> extends ApiResponse<T[]> {
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

// ─── Template ─────────────────────────────────────────────────────────────────

export interface FloorplanTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  rooms: Room[];
  tags: string[];
}
