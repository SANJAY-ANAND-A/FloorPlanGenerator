import CodeBlock from '../CodeBlock';

const TECH_STACK = [
  { name: 'Express', version: '4.x', role: 'HTTP Server', color: 'from-yellow-500 to-amber-600', icon: '⚡' },
  { name: 'TypeScript', version: '5.x', role: 'Type Safety', color: 'from-blue-500 to-blue-700', icon: '📘' },
  { name: 'MongoDB', version: '7.x', role: 'Primary DB', color: 'from-green-500 to-emerald-700', icon: '🍃' },
  { name: 'Mongoose', version: '8.x', role: 'ODM Layer', color: 'from-red-500 to-rose-700', icon: '🔗' },
  { name: 'OpenAI SDK', version: 'v4', role: 'AI Generation', color: 'from-gray-400 to-gray-600', icon: '🤖' },
  { name: 'Clerk', version: '5.x', role: 'Auth & Identity', color: 'from-violet-500 to-purple-700', icon: '🔐' },
  { name: 'Zod', version: '3.x', role: 'Validation', color: 'from-pink-500 to-rose-600', icon: '✅' },
  { name: 'Helmet', version: '7.x', role: 'Security', color: 'from-orange-500 to-orange-700', icon: '🪖' },
];

const FEATURES = [
  { icon: '🤖', title: 'AI Floorplan Generation', desc: 'GPT-4o generates valid JSON floorplans from natural language prompts with a 3-attempt retry loop.' },
  { icon: '✅', title: 'Multi-Stage Validation', desc: 'Zod schema → min sizes → bounds → AABB overlap → door/window geometry — full pipeline.' },
  { icon: '🔐', title: 'Clerk Authentication', desc: 'JWT verification via @clerk/express. All write routes are protected. Optional auth for public routes.' },
  { icon: '🔁', title: 'Retry + Fallback', desc: 'Up to 3 AI attempts with error feedback. Falls back to best-matching pre-built template.' },
  { icon: '⭐', title: 'Ratings & Gallery', desc: 'Public gallery with avg rating, score distribution, one-rating-per-user enforcement.' },
  { icon: '🍴', title: 'Fork System', desc: 'Users can clone any public floorplan into their own account with full edit rights.' },
  { icon: '🛡️', title: 'Rate Limiting', desc: '10 AI generations/hour per user. 200 general requests per 15 minutes. Custom key by userId or IP.' },
  { icon: '📐', title: 'Geometry Engine', desc: 'AABB overlap detection, exterior wall identification, snap-to-grid, adjacency detection.' },
];

const SAMPLE_REQUEST = `POST /api/generate
Authorization: Bearer <clerk-session-token>
Content-Type: application/json

{
  "prompt": "3-bedroom family home with open-plan kitchen",
  "bedrooms": 3,
  "bathrooms": 2,
  "squareFootage": 1800,
  "style": "modern"
}`;

const SAMPLE_RESPONSE = `HTTP/1.1 201 Created

{
  "success": true,
  "data": {
    "floorplan": {
      "_id": "665f4a2b1c9d4e0012345678",
      "userId": "user_2abc...",
      "title": "Modern 3-Bedroom Family Home",
      "prompt": "3-bedroom family home with open-plan kitchen",
      "isPublic": false,
      "avgRating": 0,
      "rooms": [
        {
          "id": "r1",
          "name": "Living Room",
          "type": "living",
          "x": 0, "y": 0,
          "width": 45, "height": 40,
          "color": "#e8f4f8",
          "doors": [{ "wall": "E", "position": 60, "type": "swing" }],
          "windows": [{ "wall": "N", "position": 15, "width": 25 }]
        }
        // ... more rooms
      ],
      "createdAt": "2025-06-04T10:30:00.000Z"
    },
    "isFallback": false
  },
  "message": "Floorplan generated successfully"
}`;

export default function OverviewTab() {
  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Hero */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">🏠</span>
          <div>
            <h1 className="text-2xl font-bold text-white">Floorplan AI — Backend</h1>
            <p className="text-gray-400 text-sm">Express + TypeScript REST API</p>
          </div>
        </div>
        <p className="text-gray-300 text-sm leading-relaxed max-w-3xl">
          A production-grade Node.js backend that generates architectural floorplans from natural language prompts
          using OpenAI GPT-4o, validates geometry with a multi-stage pipeline, and stores results in MongoDB.
          Authenticated via Clerk JWT, rate-limited per user, and equipped with a full gallery + rating system.
        </p>

        <div className="flex gap-3 mt-5">
          {['TypeScript', 'Express', 'MongoDB', 'OpenAI', 'Clerk'].map((t) => (
            <span key={t} className="text-xs px-3 py-1.5 rounded-full bg-gray-800 border border-gray-700 text-gray-300">
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Tech Stack */}
      <section className="mb-10">
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Tech Stack</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {TECH_STACK.map((tech) => (
            <div key={tech.name} className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors">
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${tech.color} flex items-center justify-center text-sm mb-3`}>
                {tech.icon}
              </div>
              <p className="text-white text-sm font-semibold">{tech.name}</p>
              <p className="text-gray-500 text-xs">{tech.version}</p>
              <p className="text-gray-400 text-xs mt-1">{tech.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mb-10">
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Core Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex gap-4 hover:border-gray-700 transition-colors">
              <span className="text-xl mt-0.5 shrink-0">{f.icon}</span>
              <div>
                <p className="text-white text-sm font-semibold">{f.title}</p>
                <p className="text-gray-400 text-xs mt-1 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Example */}
      <section className="mb-10">
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Quick Example</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Request</p>
            <CodeBlock code={SAMPLE_REQUEST} language="http" />
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Response</p>
            <CodeBlock code={SAMPLE_RESPONSE} language="json" />
          </div>
        </div>
      </section>

      {/* File structure */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Project Structure</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 font-mono text-xs leading-6">
          <FileTree />
        </div>
      </section>
    </div>
  );
}

function FileTree() {
  const tree = [
    { depth: 0, name: 'backend/', type: 'dir' },
    { depth: 1, name: 'config/', type: 'dir' },
    { depth: 2, name: 'database.ts', type: 'file', note: 'MongoDB connection + reconnect' },
    { depth: 2, name: 'openai.ts', type: 'file', note: 'OpenAI client singleton' },
    { depth: 1, name: 'models/', type: 'dir' },
    { depth: 2, name: 'Floorplan.ts', type: 'file', note: 'Mongoose schema + hooks' },
    { depth: 1, name: 'controllers/', type: 'dir' },
    { depth: 2, name: 'generateController.ts', type: 'file', note: 'AI gen + validate handlers' },
    { depth: 2, name: 'floorplanController.ts', type: 'file', note: 'CRUD operations' },
    { depth: 2, name: 'galleryController.ts', type: 'file', note: 'Public feed + templates' },
    { depth: 2, name: 'ratingController.ts', type: 'file', note: 'Submit & fetch ratings' },
    { depth: 1, name: 'routes/', type: 'dir' },
    { depth: 2, name: 'generate.ts', type: 'file' },
    { depth: 2, name: 'floorplans.ts', type: 'file' },
    { depth: 2, name: 'gallery.ts', type: 'file' },
    { depth: 2, name: 'ratings.ts', type: 'file' },
    { depth: 1, name: 'middleware/', type: 'dir' },
    { depth: 2, name: 'auth.ts', type: 'file', note: 'Clerk JWT verification' },
    { depth: 2, name: 'validate.ts', type: 'file', note: 'Zod schema middleware' },
    { depth: 2, name: 'rateLimit.ts', type: 'file', note: 'Per-user rate limiting' },
    { depth: 1, name: 'services/', type: 'dir' },
    { depth: 2, name: 'aiService.ts', type: 'file', note: 'OpenAI prompt + retry loop' },
    { depth: 2, name: 'validationService.ts', type: 'file', note: 'Full validation pipeline' },
    { depth: 2, name: 'templateService.ts', type: 'file', note: '4 built-in fallback templates' },
    { depth: 1, name: 'utils/', type: 'dir' },
    { depth: 2, name: 'geometry.ts', type: 'file', note: 'AABB, snap, exterior walls' },
    { depth: 1, name: 'types/', type: 'dir' },
    { depth: 2, name: 'index.ts', type: 'file', note: 'All TypeScript interfaces' },
    { depth: 1, name: 'app.ts', type: 'file', note: 'Express setup + middleware chain' },
    { depth: 1, name: 'server.ts', type: 'file', note: 'Entry point + graceful shutdown' },
  ];

  return (
    <div>
      {tree.map((item, i) => (
        <div key={i} className="flex items-center gap-1" style={{ paddingLeft: `${item.depth * 20}px` }}>
          <span className="text-gray-600 mr-1">{item.depth > 0 ? '├─' : ''}</span>
          <span className={item.type === 'dir' ? 'text-yellow-400' : 'text-gray-300'}>
            {item.name}
          </span>
          {item.note && (
            <span className="text-gray-600 ml-2"># {item.note}</span>
          )}
        </div>
      ))}
    </div>
  );
}
