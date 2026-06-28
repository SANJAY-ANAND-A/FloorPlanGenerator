/**
 * In-memory store for demo mode when MongoDB is not available.
 * Mimics basic Mongoose CRUD operations.
 */
import { Floorplan } from '../models/Floorplan.js';
import type { IFloorplan } from '../types/index.js';

interface StoredFloorplan extends IFloorplan {
  _id: string;
  createdAt: Date;
  updatedAt: Date;
}

let counter = 0;
const store = new Map<string, StoredFloorplan>();

function generateId(): string {
  counter++;
  return `demo-${Date.now()}-${counter}`;
}

export const demoStore = {
  clear(): void {
    store.clear();
    counter = 0;
  },

  create(
    data: Pick<IFloorplan, 'userId' | 'title' | 'prompt' | 'rooms' | 'isPublic' | 'forkedFrom'>
  ): StoredFloorplan {
    const now = new Date();
    const doc: StoredFloorplan = {
      _id: generateId(),
      userId: data.userId,
      title: data.title,
      prompt: data.prompt,
      rooms: data.rooms,
      isPublic: data.isPublic ?? false,
      ratings: [],
      avgRating: 0,
      forkedFrom: data.forkedFrom,
      createdAt: now,
      updatedAt: now,
    };
    store.set(doc._id, doc);
    return doc;
  },

  findById(id: string): StoredFloorplan | undefined {
    return store.get(id);
  },

  findByUser(userId: string, page = 1, limit = 20): StoredFloorplan[] {
    const all = Array.from(store.values())
      .filter((d) => d.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const skip = (page - 1) * limit;
    return all.slice(skip, skip + limit);
  },

  countByUser(userId: string): number {
    return Array.from(store.values()).filter((d) => d.userId === userId).length;
  },

  findPublic(page = 1, limit = 20): StoredFloorplan[] {
    const all = Array.from(store.values())
      .filter((d) => d.isPublic)
      .sort((a, b) => b.avgRating - a.avgRating || b.createdAt.getTime() - a.createdAt.getTime());
    const skip = (page - 1) * limit;
    return all.slice(skip, skip + limit);
  },

  countPublic(): number {
    return Array.from(store.values()).filter((d) => d.isPublic).length;
  },

  update(
    id: string,
    updates: Partial<Pick<StoredFloorplan, 'title' | 'rooms' | 'isPublic'>>
  ): StoredFloorplan | undefined {
    const doc = store.get(id);
    if (!doc) return undefined;
    if (updates.title !== undefined) doc.title = updates.title;
    if (updates.isPublic !== undefined) doc.isPublic = updates.isPublic;
    if (updates.rooms !== undefined) doc.rooms = updates.rooms;
    doc.updatedAt = new Date();
    store.set(id, doc);
    return doc;
  },

  delete(id: string): boolean {
    return store.delete(id);
  },

  addRating(
    id: string,
    rating: { userId: string; score: number; comment?: string }
  ): { avgRating: number; totalRatings: number } | undefined {
    const doc = store.get(id);
    if (!doc) return undefined;

    const existingIndex = doc.ratings.findIndex((r) => r.userId === rating.userId);
    if (existingIndex >= 0) {
      doc.ratings[existingIndex] = { ...rating, createdAt: new Date() };
    } else {
      doc.ratings.push({ ...rating, createdAt: new Date() });
    }

    const sum = doc.ratings.reduce((acc, r) => acc + r.score, 0);
    doc.avgRating = Math.round((sum / doc.ratings.length) * 10) / 10;

    return { avgRating: doc.avgRating, totalRatings: doc.ratings.length };
  },

  getRatingInfo(id: string): {
    avgRating: number;
    totalRatings: number;
    distribution: Record<number, number>;
    ratings: StoredFloorplan['ratings'];
    userId: string;
    isPublic: boolean;
  } | undefined {
    const doc = store.get(id);
    if (!doc) return undefined;

    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const r of doc.ratings) {
      distribution[r.score] = (distribution[r.score] ?? 0) + 1;
    }

    return {
      avgRating: doc.avgRating,
      totalRatings: doc.ratings.length,
      distribution,
      ratings: doc.ratings,
      userId: doc.userId,
      isPublic: doc.isPublic,
    };
  },
};