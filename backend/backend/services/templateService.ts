import type { FloorplanTemplate, Room } from '../types/index.js';

// ─── Template Library ─────────────────────────────────────────────────────────

const TEMPLATES: FloorplanTemplate[] = [
  // ── Simple 1-Bedroom ──────────────────────────────────────────────────────
  {
    id: 'one-bed-simple',
    name: '1-Bedroom Apartment',
    description: 'Simple one-bedroom layout with open living/kitchen',
    category: 'apartment',
    tags: ['1-bedroom', 'small', 'simple'],
    rooms: [
      { id: 'r1', name: 'Living Room', type: 'living', x: 0, y: 0, width: 60, height: 55,
        color: '#e8f4f8', doors: [{ wall: 'S', position: 30, type: 'swing' }],
        windows: [{ wall: 'N', position: 15, width: 30 }, { wall: 'W', position: 20, width: 20 }] },
      { id: 'r2', name: 'Kitchen', type: 'kitchen', x: 60, y: 0, width: 40, height: 30,
        color: '#fff3cd', doors: [{ wall: 'S', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 30, width: 20 }] },
      { id: 'r3', name: 'Bedroom', type: 'bedroom', x: 0, y: 55, width: 45, height: 45,
        color: '#fce4ec', doors: [{ wall: 'N', position: 50, type: 'swing' }],
        windows: [{ wall: 'S', position: 20, width: 20 }, { wall: 'W', position: 30, width: 15 }] },
      { id: 'r4', name: 'Bathroom', type: 'bathroom', x: 45, y: 55, width: 20, height: 20,
        color: '#d4edda', doors: [{ wall: 'W', position: 50, type: 'swing' }], windows: [] },
      { id: 'r5', name: 'Corridor', type: 'hallway', x: 65, y: 30, width: 35, height: 70,
        color: '#f8f9fa', doors: [{ wall: 'S', position: 50, type: 'swing' }], windows: [] },
    ],
  },
  // ── Simple 2-Bedroom ──────────────────────────────────────────────────────
  {
    id: 'two-bed-simple',
    name: '2-Bedroom Apartment',
    description: 'Clean two-bedroom layout with separate kitchen',
    category: 'apartment',
    tags: ['2-bedroom', 'family', 'apartment', 'two'],
    rooms: [
      { id: 'r1', name: 'Living Room', type: 'living', x: 0, y: 0, width: 50, height: 50,
        color: '#e8f4f8', doors: [{ wall: 'E', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 15, width: 25 }, { wall: 'W', position: 30, width: 20 }] },
      { id: 'r2', name: 'Kitchen', type: 'kitchen', x: 50, y: 0, width: 50, height: 25,
        color: '#fff3cd', doors: [{ wall: 'S', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 20, width: 20 }, { wall: 'E', position: 30, width: 20 }] },
      { id: 'r3', name: 'Master Bedroom', type: 'bedroom', x: 0, y: 50, width: 40, height: 50,
        color: '#fce4ec', doors: [{ wall: 'E', position: 50, type: 'swing' }],
        windows: [{ wall: 'S', position: 20, width: 20 }, { wall: 'W', position: 30, width: 15 }] },
      { id: 'r4', name: 'Bedroom 2', type: 'bedroom', x: 60, y: 25, width: 40, height: 45,
        color: '#f3e5f5', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'S', position: 20, width: 20 }, { wall: 'E', position: 30, width: 15 }] },
      { id: 'r5', name: 'Bathroom', type: 'bathroom', x: 60, y: 70, width: 20, height: 15,
        color: '#d4edda', doors: [{ wall: 'N', position: 50, type: 'swing' }], windows: [] },
      { id: 'r6', name: 'Corridor', type: 'hallway', x: 40, y: 50, width: 20, height: 50,
        color: '#f8f9fa', doors: [{ wall: 'S', position: 10, type: 'swing' }], windows: [] },
    ],
  },
  // ── Simple 3-Bedroom ──────────────────────────────────────────────────────
  {
    id: 'three-bed-simple',
    name: '3-Bedroom Home',
    description: 'Simple three-bedroom house with open living and kitchen',
    category: 'house',
    tags: ['3-bedroom', 'house', 'family', 'three'],
    rooms: [
      { id: 'r1', name: 'Living Room', type: 'living', x: 0, y: 0, width: 55, height: 45,
        color: '#e8f4f8', doors: [{ wall: 'E', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 15, width: 25 }, { wall: 'W', position: 30, width: 20 }] },
      { id: 'r2', name: 'Kitchen', type: 'kitchen', x: 55, y: 0, width: 45, height: 45,
        color: '#fff3cd', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 20, width: 20 }, { wall: 'E', position: 30, width: 20 }] },
      { id: 'r3', name: 'Master Bedroom', type: 'bedroom', x: 0, y: 45, width: 35, height: 35,
        color: '#fce4ec', doors: [{ wall: 'E', position: 50, type: 'swing' }],
        windows: [{ wall: 'W', position: 30, width: 15 }, { wall: 'S', position: 20, width: 20 }] },
      { id: 'r4', name: 'Bedroom 2', type: 'bedroom', x: 35, y: 45, width: 30, height: 35,
        color: '#f3e5f5', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'S', position: 20, width: 15 }] },
      { id: 'r5', name: 'Bedroom 3', type: 'bedroom', x: 65, y: 45, width: 35, height: 35,
        color: '#e8eaf6', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'S', position: 20, width: 15 }, { wall: 'E', position: 30, width: 15 }] },
      { id: 'r6', name: 'Bathroom', type: 'bathroom', x: 0, y: 80, width: 20, height: 20,
        color: '#d4edda', doors: [{ wall: 'N', position: 50, type: 'swing' }],
        windows: [{ wall: 'W', position: 50, width: 10 }] },
      { id: 'r7', name: 'Hallway', type: 'hallway', x: 20, y: 80, width: 80, height: 20,
        color: '#f8f9fa', doors: [{ wall: 'S', position: 15, type: 'swing' }, { wall: 'N', position: 30, type: 'swing' }],
        windows: [] },
    ],
  },
  // ── Studio ────────────────────────────────────────────────────────────────
  {
    id: 'studio-apartment',
    name: 'Studio Apartment',
    description: 'Compact open-plan studio with bathroom and kitchenette',
    category: 'apartment',
    tags: ['studio', 'small', 'open-plan'],
    rooms: [
      { id: 'r1', name: 'Living / Bedroom', type: 'living', x: 0, y: 0, width: 70, height: 70,
        color: '#e8f4f8', doors: [{ wall: 'S', position: 30, type: 'swing' }],
        windows: [{ wall: 'N', position: 20, width: 20 }, { wall: 'W', position: 20, width: 20 }] },
      { id: 'r2', name: 'Kitchen', type: 'kitchen', x: 70, y: 0, width: 30, height: 40,
        color: '#fff3cd', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 30, width: 20 }] },
      { id: 'r3', name: 'Bathroom', type: 'bathroom', x: 70, y: 40, width: 30, height: 30,
        color: '#d4edda', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 50, width: 10 }] },
      { id: 'r4', name: 'Entry', type: 'hallway', x: 0, y: 70, width: 100, height: 30,
        color: '#f8f9fa', doors: [{ wall: 'S', position: 20, type: 'swing' }], windows: [] },
    ],
  },
  // ── Classic 2-Bedroom ─────────────────────────────────────────────────────
  {
    id: 'two-bed-classic',
    name: '2-Bedroom Classic',
    description: 'Classic two-bedroom layout with open kitchen and living',
    category: 'apartment',
    tags: ['2-bedroom', 'family', 'apartment'],
    rooms: [
      { id: 'r1', name: 'Living Room', type: 'living', x: 0, y: 0, width: 50, height: 45,
        color: '#e8f4f8', doors: [{ wall: 'E', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 20, width: 25 }, { wall: 'W', position: 30, width: 20 }] },
      { id: 'r2', name: 'Kitchen', type: 'kitchen', x: 50, y: 0, width: 50, height: 45,
        color: '#fff3cd', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 20, width: 20 }, { wall: 'E', position: 30, width: 20 }] },
      { id: 'r3', name: 'Master Bedroom', type: 'bedroom', x: 0, y: 45, width: 45, height: 35,
        color: '#fce4ec', doors: [{ wall: 'E', position: 50, type: 'swing' }],
        windows: [{ wall: 'S', position: 20, width: 20 }, { wall: 'W', position: 30, width: 15 }] },
      { id: 'r4', name: 'Bedroom 2', type: 'bedroom', x: 55, y: 45, width: 45, height: 35,
        color: '#f3e5f5', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'S', position: 20, width: 20 }, { wall: 'E', position: 30, width: 15 }] },
      { id: 'r5', name: 'Bathroom', type: 'bathroom', x: 45, y: 45, width: 10, height: 18,
        color: '#d4edda', doors: [{ wall: 'N', position: 50, type: 'swing' }], windows: [] },
      { id: 'r6', name: 'Hallway', type: 'hallway', x: 0, y: 80, width: 100, height: 20,
        color: '#f8f9fa', doors: [{ wall: 'S', position: 10, type: 'swing' }], windows: [] },
    ],
  },
  // ─── 3-Bedroom Classic (simpler, no garage) ───────────────────────────────
  {
    id: 'three-bed-classic',
    name: '3-Bedroom Home',
    description: 'Classic three-bedroom family home with dining area',
    category: 'house',
    tags: ['3-bedroom', 'house', 'family', 'three', 'classic'],
    rooms: [
      { id: 'r1', name: 'Living Room', type: 'living', x: 0, y: 0, width: 45, height: 40,
        color: '#e8f4f8', doors: [{ wall: 'E', position: 60, type: 'swing' }],
        windows: [{ wall: 'N', position: 15, width: 25 }, { wall: 'W', position: 30, width: 20 }] },
      { id: 'r2', name: 'Kitchen', type: 'kitchen', x: 45, y: 0, width: 30, height: 25,
        color: '#fff3cd', doors: [{ wall: 'S', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 30, width: 20 }] },
      { id: 'r3', name: 'Dining', type: 'dining', x: 45, y: 25, width: 30, height: 15,
        color: '#fff8e1', doors: [{ wall: 'N', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 50, width: 15 }] },
      { id: 'r4', name: 'Master Bedroom', type: 'bedroom', x: 0, y: 40, width: 35, height: 30,
        color: '#fce4ec', doors: [{ wall: 'E', position: 50, type: 'swing' }],
        windows: [{ wall: 'W', position: 30, width: 15 }, { wall: 'S', position: 20, width: 20 }] },
      { id: 'r5', name: 'Bathroom', type: 'bathroom', x: 35, y: 40, width: 15, height: 15,
        color: '#d4edda', doors: [{ wall: 'W', position: 50, type: 'swing' }], windows: [] },
      { id: 'r6', name: 'Bedroom 2', type: 'bedroom', x: 50, y: 40, width: 25, height: 30,
        color: '#f3e5f5', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 30, width: 15 }] },
      { id: 'r7', name: 'Bedroom 3', type: 'bedroom', x: 75, y: 0, width: 25, height: 40,
        color: '#e8eaf6', doors: [{ wall: 'S', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 30, width: 15 }, { wall: 'E', position: 30, width: 15 }] },
      { id: 'r8', name: 'Bathroom 2', type: 'bathroom', x: 35, y: 55, width: 15, height: 15,
        color: '#d4edda', doors: [{ wall: 'N', position: 50, type: 'swing' }],
        windows: [{ wall: 'S', position: 50, width: 10 }] },
      { id: 'r9', name: 'Hallway', type: 'hallway', x: 0, y: 70, width: 100, height: 30,
        color: '#f8f9fa', doors: [{ wall: 'S', position: 15, type: 'swing' }], windows: [] },
    ],
  },
  // ─── 3-Bedroom Large ──────────────────────────────────────────────────────
  {
    id: 'three-bed-large',
    name: '3-Bedroom Large House',
    description: 'Spacious three-bedroom home with garage and en-suite',
    category: 'house',
    tags: ['3-bedroom', 'house', 'garage', 'family', 'large'],
    rooms: [
      { id: 'r1', name: 'Living Room', type: 'living', x: 0, y: 0, width: 40, height: 35,
        color: '#e8f4f8', doors: [{ wall: 'E', position: 60, type: 'swing' }],
        windows: [{ wall: 'N', position: 15, width: 25 }, { wall: 'W', position: 30, width: 20 }] },
      { id: 'r2', name: 'Kitchen', type: 'kitchen', x: 40, y: 0, width: 35, height: 20,
        color: '#fff3cd', doors: [{ wall: 'S', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 30, width: 20 }] },
      { id: 'r3', name: 'Dining Room', type: 'dining', x: 40, y: 20, width: 35, height: 15,
        color: '#fff8e1', doors: [{ wall: 'N', position: 50, type: 'swing' }, { wall: 'S', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 50, width: 15 }] },
      { id: 'r4', name: 'Garage', type: 'garage', x: 75, y: 0, width: 25, height: 35,
        color: '#eceff1', doors: [{ wall: 'S', position: 50, type: 'sliding' }], windows: [] },
      { id: 'r5', name: 'Master Bedroom', type: 'bedroom', x: 0, y: 35, width: 35, height: 30,
        color: '#fce4ec', doors: [{ wall: 'E', position: 50, type: 'swing' }],
        windows: [{ wall: 'W', position: 30, width: 15 }, { wall: 'S', position: 20, width: 20 }] },
      { id: 'r6', name: 'En-suite', type: 'bathroom', x: 35, y: 35, width: 15, height: 15,
        color: '#d4edda', doors: [{ wall: 'W', position: 50, type: 'swing' }], windows: [] },
      { id: 'r7', name: 'Bedroom 2', type: 'bedroom', x: 50, y: 35, width: 25, height: 30,
        color: '#f3e5f5', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 30, width: 15 }] },
      { id: 'r8', name: 'Bedroom 3', type: 'bedroom', x: 75, y: 35, width: 25, height: 30,
        color: '#e8eaf6', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 30, width: 15 }] },
      { id: 'r9', name: 'Main Bathroom', type: 'bathroom', x: 35, y: 50, width: 15, height: 15,
        color: '#d4edda', doors: [{ wall: 'N', position: 50, type: 'swing' }],
        windows: [{ wall: 'S', position: 50, width: 10 }] },
      { id: 'r10', name: 'Hallway', type: 'hallway', x: 0, y: 65, width: 100, height: 35,
        color: '#f8f9fa', doors: [{ wall: 'S', position: 15, type: 'swing' }],
        windows: [{ wall: 'S', position: 50, width: 10 }] },
    ],
  },
  // ─── Open-Plan Loft ───────────────────────────────────────────────────────
  {
    id: 'open-plan-loft',
    name: 'Open-Plan Loft',
    description: 'Industrial-style open loft with minimal partitions',
    category: 'apartment',
    tags: ['loft', 'open-plan', 'modern', 'industrial'],
    rooms: [
      { id: 'r1', name: 'Open Living / Dining', type: 'living', x: 0, y: 0, width: 65, height: 60,
        color: '#e8f4f8', doors: [{ wall: 'S', position: 20, type: 'sliding' }],
        windows: [{ wall: 'N', position: 10, width: 40 }, { wall: 'W', position: 10, width: 40 }] },
      { id: 'r2', name: 'Kitchen', type: 'kitchen', x: 65, y: 0, width: 35, height: 35,
        color: '#fff3cd', doors: [{ wall: 'S', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 20, width: 20 }, { wall: 'E', position: 20, width: 20 }] },
      { id: 'r3', name: 'Bedroom', type: 'bedroom', x: 65, y: 35, width: 35, height: 30,
        color: '#fce4ec', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 30, width: 20 }] },
      { id: 'r4', name: 'Bathroom', type: 'bathroom', x: 65, y: 65, width: 35, height: 20,
        color: '#d4edda', doors: [{ wall: 'N', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 50, width: 10 }] },
      { id: 'r5', name: 'Entry', type: 'hallway', x: 0, y: 60, width: 65, height: 40,
        color: '#f8f9fa', doors: [{ wall: 'S', position: 10, type: 'swing' }], windows: [] },
    ],
  },
  // ─── 4-Bedroom ────────────────────────────────────────────────────────────
  {
    id: 'four-bed-family',
    name: '4-Bedroom Family Home',
    description: 'Large four-bedroom home with double bathrooms and open living',
    category: 'house',
    tags: ['4-bedroom', 'house', 'family', 'large', 'four'],
    rooms: [
      { id: 'r1', name: 'Living Room', type: 'living', x: 0, y: 0, width: 50, height: 40,
        color: '#e8f4f8', doors: [{ wall: 'E', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 15, width: 25 }, { wall: 'W', position: 30, width: 20 }] },
      { id: 'r2', name: 'Kitchen', type: 'kitchen', x: 50, y: 0, width: 50, height: 25,
        color: '#fff3cd', doors: [{ wall: 'S', position: 50, type: 'swing' }],
        windows: [{ wall: 'N', position: 20, width: 20 }, { wall: 'E', position: 30, width: 20 }] },
      { id: 'r3', name: 'Dining', type: 'dining', x: 50, y: 25, width: 50, height: 15,
        color: '#fff8e1', doors: [{ wall: 'N', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 50, width: 15 }] },
      { id: 'r4', name: 'Master Bedroom', type: 'bedroom', x: 0, y: 40, width: 30, height: 35,
        color: '#fce4ec', doors: [{ wall: 'E', position: 60, type: 'swing' }],
        windows: [{ wall: 'W', position: 30, width: 15 }, { wall: 'S', position: 20, width: 20 }] },
      { id: 'r5', name: 'En-suite', type: 'bathroom', x: 30, y: 40, width: 15, height: 15,
        color: '#d4edda', doors: [{ wall: 'W', position: 50, type: 'swing' }], windows: [] },
      { id: 'r6', name: 'Bedroom 2', type: 'bedroom', x: 0, y: 75, width: 25, height: 25,
        color: '#f3e5f5', doors: [{ wall: 'N', position: 50, type: 'swing' }],
        windows: [{ wall: 'S', position: 20, width: 15 }, { wall: 'W', position: 30, width: 15 }] },
      { id: 'r7', name: 'Bedroom 3', type: 'bedroom', x: 25, y: 75, width: 25, height: 25,
        color: '#e8eaf6', doors: [{ wall: 'N', position: 50, type: 'swing' }],
        windows: [{ wall: 'S', position: 20, width: 15 }] },
      { id: 'r8', name: 'Bedroom 4', type: 'bedroom', x: 45, y: 40, width: 25, height: 35,
        color: '#f0f4c3', doors: [{ wall: 'W', position: 50, type: 'swing' }],
        windows: [{ wall: 'E', position: 30, width: 15 }] },
      { id: 'r9', name: 'Bathroom 2', type: 'bathroom', x: 70, y: 40, width: 15, height: 15,
        color: '#d4edda', doors: [{ wall: 'N', position: 50, type: 'swing' }], windows: [] },
      { id: 'r10', name: 'Laundry', type: 'laundry', x: 85, y: 40, width: 15, height: 15,
        color: '#e0f2f1', doors: [{ wall: 'W', position: 50, type: 'swing' }], windows: [] },
      { id: 'r11', name: 'Hallway', type: 'hallway', x: 45, y: 75, width: 55, height: 25,
        color: '#f8f9fa', doors: [{ wall: 'S', position: 15, type: 'swing' }], windows: [] },
    ],
  },
];

// ─── Service Functions ────────────────────────────────────────────────────────

export function getAllTemplates(): FloorplanTemplate[] {
  return TEMPLATES;
}

export function getTemplateById(id: string): FloorplanTemplate | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

export function getTemplatesByCategory(category: string): FloorplanTemplate[] {
  return TEMPLATES.filter((t) => t.category === category);
}

/**
 * Returns the best-matching fallback template for a given prompt.
 * Uses simple keyword matching on the prompt text.
 */
export function getFallbackTemplate(prompt: string): FloorplanTemplate {
  const lower = prompt.toLowerCase();

  // Priority keyword → template ID matches
  const priorityMatches: [RegExp, string][] = [
    [/\b4[ -]?bed/i, 'four-bed-family'],
    [/\bfour[ -]?bed/i, 'four-bed-family'],
    [/\b3[ -]?bed/i, 'three-bed-classic'],
    [/\bthree[ -]?bed/i, 'three-bed-classic'],
    [/\bgarage/i, 'three-bed-large'],
    [/\b2[ -]?bed/i, 'two-bed-simple'],
    [/\btwo[ -]?bed/i, 'two-bed-simple'],
    [/\b1[ -]?bed/i, 'one-bed-simple'],
    [/\bone[ -]?bed/i, 'one-bed-simple'],
    [/\bsingle[ -]?bed/i, 'one-bed-simple'],
    [/\bstudio/i, 'studio-apartment'],
    [/\bloft/i, 'open-plan-loft'],
    [/\bopen[ -]?plan/i, 'open-plan-loft'],
  ];

  // Check priority matches first
  for (const [regex, templateId] of priorityMatches) {
    if (regex.test(lower)) {
      const found = TEMPLATES.find((t) => t.id === templateId);
      if (found) return found;
    }
  }

  // Fallback: score by tag matching
  const scored = TEMPLATES.map((template) => {
    let score = 0;
    for (const tag of template.tags) {
      if (lower.includes(tag)) score++;
    }
    return { template, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]!.template;
}

/**
 * Converts a template to rooms with fresh IDs.
 */
export function templateToRooms(template: FloorplanTemplate): Room[] {
  return template.rooms.map((room, index) => ({
    ...room,
    id: `${template.id}-room-${index + 1}-${Date.now()}`,
  }));
}
