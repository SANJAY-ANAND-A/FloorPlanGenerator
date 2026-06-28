import mongoose, { Schema, Document, Model } from 'mongoose';
import type { IFloorplan, Room, Rating, WallSide, DoorType, RoomType } from '../types/index.js';

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

const DoorSchema = new Schema(
  {
    wall: {
      type: String,
      enum: ['N', 'S', 'E', 'W'] as WallSide[],
      required: true,
    },
    position: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    type: {
      type: String,
      enum: ['swing', 'sliding'] as DoorType[],
      required: true,
    },
  },
  { _id: false }
);

const WindowSchema = new Schema(
  {
    wall: {
      type: String,
      enum: ['N', 'S', 'E', 'W'] as WallSide[],
      required: true,
    },
    position: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    width: {
      type: Number,
      min: 1,
      max: 100,
      required: true,
    },
  },
  { _id: false }
);

const RoomSchema = new Schema<Room>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, maxlength: 100 },
    type: {
      type: String,
      enum: [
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
      ] as RoomType[],
      required: true,
    },
    x: { type: Number, min: 0, max: 100, required: true },
    y: { type: Number, min: 0, max: 100, required: true },
    width: { type: Number, min: 1, max: 100, required: true },
    height: { type: Number, min: 1, max: 100, required: true },
    color: { type: String, maxlength: 20 },
    doors: { type: [DoorSchema], default: [] },
    windows: { type: [WindowSchema], default: [] },
  },
  { _id: false }
);

const RatingSchema = new Schema<Rating>(
  {
    userId: { type: String, required: true },
    score: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, maxlength: 500 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

// ─── Main Floorplan Schema ────────────────────────────────────────────────────

export interface FloorplanDocument extends Omit<IFloorplan, '_id'>, Document {
  recalculateAvgRating(): void;
}

const FloorplanSchema = new Schema<FloorplanDocument>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      maxlength: 200,
      default: 'Untitled Floorplan',
    },
    prompt: {
      type: String,
      maxlength: 2000,
    },
    rooms: {
      type: [RoomSchema],
      required: true,
      validate: {
        validator: (rooms: Room[]) => rooms.length > 0,
        message: 'A floorplan must have at least one room',
      },
    },
    isPublic: {
      type: Boolean,
      default: false,
      index: true,
    },
    ratings: {
      type: [RatingSchema],
      default: [],
    },
    avgRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    forkedFrom: {
      type: Schema.Types.ObjectId,
      ref: 'Floorplan',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────

FloorplanSchema.index({ isPublic: 1, avgRating: -1 }); // gallery feed
FloorplanSchema.index({ userId: 1, createdAt: -1 });   // user feed
FloorplanSchema.index({ userId: 1, isPublic: 1 });

// ─── Methods ──────────────────────────────────────────────────────────────────

FloorplanSchema.methods['recalculateAvgRating'] = function (this: FloorplanDocument): void {
  if (this.ratings.length === 0) {
    this.avgRating = 0;
    return;
  }
  const sum = this.ratings.reduce((acc: number, r: Rating) => acc + r.score, 0);
  this.avgRating = Math.round((sum / this.ratings.length) * 10) / 10;
};

// ─── Model export ─────────────────────────────────────────────────────────────

export const Floorplan: Model<FloorplanDocument> = mongoose.model<FloorplanDocument>(
  'Floorplan',
  FloorplanSchema
);
