import CodeBlock from '../CodeBlock';

const FLOORPLAN_SCHEMA = `// Mongoose Schema — models/Floorplan.ts

const RoomSchema = new Schema({
  id:     String (required),
  name:   String (required, max: 100),
  type:   enum['bedroom','bathroom','kitchen','living',
               'dining','hallway','garage','office',
               'storage','laundry','other'] (required),
  x:      Number (0–100, required),
  y:      Number (0–100, required),
  width:  Number (1–100, required),
  height: Number (1–100, required),
  color:  String (max: 20, optional),
  doors:  [DoorSchema],     // default []
  windows:[WindowSchema],   // default []
}, { _id: false });

const DoorSchema = new Schema({
  wall:     enum['N','S','E','W'] (required),
  position: Number (0–100, required),
  type:     enum['swing','sliding'] (required),
}, { _id: false });

const WindowSchema = new Schema({
  wall:     enum['N','S','E','W'] (required),
  position: Number (0–100, required),
  width:    Number (1–100, required),
}, { _id: false });

const FloorplanSchema = new Schema({
  userId:     String (required, indexed),
  title:      String (max: 200, default: 'Untitled Floorplan'),
  prompt:     String (max: 2000, optional),
  rooms:      [RoomSchema] (min: 1 room),
  isPublic:   Boolean (default: false, indexed),
  ratings:    [RatingSchema] (default: []),
  avgRating:  Number (0–5, default: 0),
  forkedFrom: ObjectId → ref: 'Floorplan' (optional),
}, { timestamps: true });

const RatingSchema = new Schema({
  userId:    String (required),
  score:     Number (1–5, required),
  comment:   String (max: 500, optional),
  createdAt: Date (default: now),
}, { _id: false });`;

const INDEXES = `// Compound indexes for query performance

FloorplanSchema.index({ isPublic: 1, avgRating: -1 });  // gallery feed
FloorplanSchema.index({ userId: 1, createdAt: -1 });    // user feed
FloorplanSchema.index({ userId: 1, isPublic: 1 });      // filter owned public

// Single-field indexes
userId:   indexed (for fast user lookups)
isPublic: indexed (for gallery filtering)`;

const HOOKS = `// Pre-save hook — recalculates avgRating on every save

FloorplanSchema.pre('save', function(next) {
  if (this.isModified('ratings')) {
    if (this.ratings.length === 0) {
      this.avgRating = 0;
    } else {
      const sum = this.ratings.reduce((acc, r) => acc + r.score, 0);
      // Round to 1 decimal place
      this.avgRating = Math.round((sum / this.ratings.length) * 10) / 10;
    }
  }
  next();
});`;

const ZOD_SCHEMAS = `// Zod validation schemas — services/validationService.ts

export const RoomZodSchema = z.object({
  id:     z.string().min(1),
  name:   z.string().min(1).max(100),
  type:   z.enum(['bedroom','bathroom','kitchen','living',
                  'dining','hallway','garage','office',
                  'storage','laundry','other']),
  x:      z.number().min(0).max(100),
  y:      z.number().min(0).max(100),
  width:  z.number().min(1).max(100),
  height: z.number().min(1).max(100),
  color:  z.string().max(20).optional(),
  doors:  z.array(DoorZodSchema).default([]),
  windows:z.array(WindowZodSchema).default([]),
});

export const GenerateRequestZodSchema = z.object({
  prompt:       z.string().min(5).max(2000),
  style:        z.string().max(50).optional(),
  squareFootage:z.number().positive().optional(),
  bedrooms:     z.number().int().min(0).max(20).optional(),
  bathrooms:    z.number().int().min(0).max(20).optional(),
});

export const RatingZodSchema = z.object({
  floorplanId: z.string().min(1),
  score:       z.number().int().min(1).max(5),
  comment:     z.string().max(500).optional(),
});`;

const TS_INTERFACES = `// TypeScript interfaces — types/index.ts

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

export type WallSide = 'N' | 'S' | 'E' | 'W';
export type DoorType = 'swing' | 'sliding';
export type RoomType =
  | 'bedroom' | 'bathroom' | 'kitchen' | 'living'
  | 'dining' | 'hallway' | 'garage' | 'office'
  | 'storage' | 'laundry' | 'other';`;

const ROOM_TYPES: { type: string; minW: number; minH: number; color: string; example: string }[] = [
  { type: 'bedroom',  minW: 10, minH: 10, color: '#fce4ec', example: 'Master bedroom, guest room' },
  { type: 'bathroom', minW: 5,  minH: 7,  color: '#d4edda', example: 'Full bath, half bath, en-suite' },
  { type: 'kitchen',  minW: 8,  minH: 8,  color: '#fff3cd', example: 'Main kitchen, kitchenette' },
  { type: 'living',   minW: 12, minH: 12, color: '#e8f4f8', example: 'Living room, lounge' },
  { type: 'dining',   minW: 8,  minH: 8,  color: '#fff8e1', example: 'Dining room, breakfast nook' },
  { type: 'hallway',  minW: 3,  minH: 3,  color: '#f8f9fa', example: 'Corridor, entrance hall' },
  { type: 'garage',   minW: 10, minH: 15, color: '#eceff1', example: 'Single, double garage' },
  { type: 'office',   minW: 8,  minH: 8,  color: '#e8eaf6', example: 'Home office, study' },
  { type: 'storage',  minW: 3,  minH: 3,  color: '#efebe9', example: 'Closet, pantry, utility' },
  { type: 'laundry',  minW: 5,  minH: 5,  color: '#e0f2f1', example: 'Laundry room, mudroom' },
  { type: 'other',    minW: 3,  minH: 3,  color: '#f3e5f5', example: 'Custom rooms' },
];

export default function SchemaTab() {
  return (
    <div className="p-8 max-w-5xl mx-auto space-y-10">
      <div>
        <h1 className="text-xl font-bold text-white mb-1">Data Schema</h1>
        <p className="text-gray-400 text-sm">Mongoose models, Zod validators, and TypeScript interfaces</p>
      </div>

      {/* Room type reference table */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Room Types & Minimum Sizes</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-800/50">
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Type</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Color</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Min Width</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Min Height</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Examples</th>
              </tr>
            </thead>
            <tbody>
              {ROOM_TYPES.map((rt, i) => (
                <tr key={rt.type} className={`border-b border-gray-800/50 ${i % 2 === 0 ? '' : 'bg-gray-800/20'}`}>
                  <td className="px-4 py-2.5">
                    <code className="text-violet-400">{rt.type}</code>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-5 h-5 rounded border border-gray-700"
                        style={{ backgroundColor: rt.color }}
                      />
                      <span className="text-gray-500 font-mono">{rt.color}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-emerald-400 font-mono">{rt.minW}</td>
                  <td className="px-4 py-2.5 text-emerald-400 font-mono">{rt.minH}</td>
                  <td className="px-4 py-2.5 text-gray-400">{rt.example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Grid system */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Grid System</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Grid Size', value: '0 – 100', icon: '📏', desc: 'Both axes' },
            { label: 'Coordinate', value: '(x, y)', icon: '📍', desc: 'Top-left origin' },
            { label: 'Dimensions', value: 'width × height', icon: '📐', desc: 'Must fit in grid' },
            { label: 'Constraint', value: 'x+w ≤ 100', icon: '🔒', desc: 'y+h ≤ 100 too' },
          ].map((item) => (
            <div key={item.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
              <div className="text-2xl mb-2">{item.icon}</div>
              <p className="text-white font-semibold text-sm">{item.value}</p>
              <p className="text-gray-500 text-xs mt-1">{item.label}</p>
              <p className="text-gray-600 text-xs">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Schemas */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Mongoose Schema</h2>
        <CodeBlock code={FLOORPLAN_SCHEMA} language="typescript" title="models/Floorplan.ts" />
      </section>

      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Database Indexes</h2>
        <CodeBlock code={INDEXES} language="typescript" title="Indexes" />
      </section>

      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Pre-save Hook</h2>
        <CodeBlock code={HOOKS} language="typescript" title="avgRating recalculation" />
      </section>

      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Zod Validation Schemas</h2>
        <CodeBlock code={ZOD_SCHEMAS} language="typescript" title="services/validationService.ts" />
      </section>

      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">TypeScript Interfaces</h2>
        <CodeBlock code={TS_INTERFACES} language="typescript" title="types/index.ts" />
      </section>
    </div>
  );
}
