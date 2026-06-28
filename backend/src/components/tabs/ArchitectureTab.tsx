import CodeBlock from '../CodeBlock';

const MIDDLEWARE_CHAIN = `// Middleware chain in app.ts

app.use(helmet());              // 1. Security headers
app.use(cors(options));         // 2. CORS enforcement
app.use(express.json());        // 3. Body parsing (1mb limit)
app.use(morgan('dev'));          // 4. Request logging
app.use('/api', generalRateLimit); // 5. 200 req/15min throttle
app.use(clerkMiddleware());     // 6. JWT auth (attaches req.auth)

// Route-level middleware
router.use(requireAuth);        // 7. Guard: block if no userId
router.use(generateRateLimit);  // 8. 10 gen/hr per user
router.use(validate(Schema));   // 9. Zod body validation`;

const AUTH_FLOW = `// middleware/auth.ts

// 1. Attach clerkMiddleware() globally in app.ts
//    — parses Bearer token, populates req.auth
app.use(clerkMiddleware());

// 2. requireAuth guards individual routes
export function requireAuth(req, res, next) {
  const auth = getAuth(req);   // from @clerk/express
  if (!auth?.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// 3. Extract userId anywhere in a controller
export function getUserId(req: Request): string {
  const auth = getAuth(req);
  if (!auth?.userId) throw new Error('No authenticated user');
  return auth.userId;
}

// 4. Optional auth for public routes
// Just calls next() — auth is already on req if present
export function optionalAuth(_req, _res, next) {
  next();
}`;

const ERROR_HANDLING = `// app.ts — Error handler chain

// 404 catch-all
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
  });
});

// Global error handler
app.use((err: Error, _req, res, _next) => {
  if (err.message.startsWith('CORS')) {
    return res.status(403).json({ error: 'CORS Error' });
  }
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    // Hide stack in production
    message: NODE_ENV === 'production' ? 'Something went wrong' : err.message,
  });
});`;

const RATE_LIMIT_CODE = `// middleware/rateLimit.ts

// Key by Clerk userId (authenticated) or IP (anonymous)
function getClientKey(req: Request): string {
  const auth = getAuth(req);
  if (auth?.userId) return \`user:\${auth.userId}\`;
  const ip = req.headers['x-forwarded-for'] ?? req.socket.remoteAddress;
  return \`ip:\${ip}\`;
}

// AI generation — strict 10/hr
export const generateRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,  // 1 hour
  max: 10,
  keyGenerator: getClientKey,
  standardHeaders: true,
});

// General API — lenient 200/15min
export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  keyGenerator: getClientKey,
});`;

const SHUTDOWN_CODE = `// server.ts — graceful shutdown

function shutdown(signal: string) {
  return () => {
    console.log(\`\${signal} received — shutting down...\`);
    server.close(() => {
      console.log('HTTP server closed');
      process.exit(0);
    });
    // Force kill after 10 seconds
    setTimeout(() => process.exit(1), 10_000).unref();
  };
}

process.on('SIGTERM', shutdown('SIGTERM'));
process.on('SIGINT',  shutdown('SIGINT'));
process.on('uncaughtException', (err) => {
  console.error('Uncaught:', err);
  process.exit(1);
});`;

const LAYERS: { name: string; color: string; items: string[]; icon: string }[] = [
  {
    name: 'Entry Point',
    icon: '🚪',
    color: 'border-violet-600/50 bg-violet-900/10',
    items: ['server.ts', 'app.ts'],
  },
  {
    name: 'Middleware Layer',
    icon: '🛡️',
    color: 'border-blue-600/50 bg-blue-900/10',
    items: ['helmet (security headers)', 'cors (origin whitelist)', 'morgan (logging)', 'clerkMiddleware (auth)', 'generalRateLimit', 'express.json (body parser)'],
  },
  {
    name: 'Router Layer',
    icon: '🗺️',
    color: 'border-cyan-600/50 bg-cyan-900/10',
    items: ['routes/generate.ts', 'routes/floorplans.ts', 'routes/gallery.ts', 'routes/ratings.ts'],
  },
  {
    name: 'Route Middleware',
    icon: '🔗',
    color: 'border-amber-600/50 bg-amber-900/10',
    items: ['requireAuth / optionalAuth', 'generateRateLimit / ratingRateLimit', 'validate(ZodSchema)'],
  },
  {
    name: 'Controller Layer',
    icon: '🎮',
    color: 'border-orange-600/50 bg-orange-900/10',
    items: ['generateController', 'floorplanController', 'galleryController', 'ratingController'],
  },
  {
    name: 'Service Layer',
    icon: '⚙️',
    color: 'border-red-600/50 bg-red-900/10',
    items: ['aiService (OpenAI + retry)', 'validationService (6 stages)', 'templateService (fallback)'],
  },
  {
    name: 'Utility Layer',
    icon: '🔧',
    color: 'border-pink-600/50 bg-pink-900/10',
    items: ['utils/geometry.ts (AABB, snap, exterior walls)'],
  },
  {
    name: 'Data Layer',
    icon: '🗄️',
    color: 'border-emerald-600/50 bg-emerald-900/10',
    items: ['models/Floorplan.ts (Mongoose)', 'config/database.ts (connection pool)', 'config/openai.ts (client singleton)'],
  },
];

const DESIGN_DECISIONS = [
  {
    title: 'Singleton OpenAI Client',
    detail: 'The OpenAI client is created once on first use and reused across requests. This avoids recreating the HTTP client pool on every generation call.',
    icon: '♾️',
  },
  {
    title: 'MongoDB Reconnect Logic',
    detail: 'The database config listens for "disconnected" events and schedules up to 5 retry attempts at 5-second intervals before giving up.',
    icon: '🔄',
  },
  {
    title: 'Lean Queries for Lists',
    detail: 'List endpoints use .lean() to return plain JS objects instead of Mongoose Documents — 2–3× faster and lower memory. Full documents are only fetched when needed.',
    icon: '⚡',
  },
  {
    title: 'Ratings Excluded from Lists',
    detail: 'The ratings array can be large. List endpoints use .select("-ratings") to exclude it. Only /api/floorplans/:id returns the full document with ratings.',
    icon: '📦',
  },
  {
    title: 'Pre-save Hook for avgRating',
    detail: 'avgRating is recalculated in a Mongoose pre-save hook whenever ratings are modified. This keeps avgRating always consistent without separate update logic.',
    icon: '🪝',
  },
  {
    title: 'Zod Coercion in Middleware',
    detail: 'The validate() middleware replaces req.body with the Zod-parsed result, which applies defaults and coercions. Controllers receive clean, typed data.',
    icon: '🔍',
  },
  {
    title: 'CORS per Origin Whitelist',
    detail: 'Allowed origins are read from ALLOWED_ORIGINS env var (comma-separated). Supports wildcard "*" for local dev while enforcing specific origins in production.',
    icon: '🌐',
  },
  {
    title: 'forkedFrom Reference',
    detail: 'When a plan is forked, forkedFrom stores the ObjectId of the original. This enables future features like "forked N times", attribution, or tree visualization.',
    icon: '🍴',
  },
];

export default function ArchitectureTab() {
  return (
    <div className="p-8 max-w-5xl mx-auto space-y-10">
      <div>
        <h1 className="text-xl font-bold text-white mb-1">Architecture</h1>
        <p className="text-gray-400 text-sm">Layered design, middleware chain, and key engineering decisions</p>
      </div>

      {/* Layer diagram */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-5">Layered Architecture</h2>
        <div className="space-y-2">
          {LAYERS.map((layer, i) => (
            <div key={layer.name} className={`border ${layer.color} rounded-xl p-4`}>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-lg">{layer.icon}</span>
                <span className="text-white text-sm font-semibold">{layer.name}</span>
                <span className="text-gray-600 text-xs">Layer {i + 1}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {layer.items.map((item) => (
                  <span key={item} className="text-xs bg-gray-800/80 border border-gray-700/50 rounded px-2 py-1 text-gray-300 font-mono">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Arrow at bottom */}
        <div className="flex justify-center mt-4">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <span>Request flows ↓ down through layers</span>
          </div>
        </div>
      </section>

      {/* Middleware chain */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Middleware Execution Order</h2>
        <CodeBlock code={MIDDLEWARE_CHAIN} language="typescript" title="app.ts middleware chain" />
      </section>

      {/* Auth flow */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Authentication Flow (Clerk)</h2>
        <CodeBlock code={AUTH_FLOW} language="typescript" title="middleware/auth.ts" />
      </section>

      {/* Rate limiting */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Rate Limiting Strategy</h2>
        <div className="grid grid-cols-3 gap-4 mb-4">
          {[
            { name: 'AI Generation', limit: '10 req', window: 'per hour', scope: 'per user/IP', color: 'text-red-400' },
            { name: 'Rating Submit', limit: '30 req', window: 'per hour', scope: 'per user/IP', color: 'text-amber-400' },
            { name: 'General API', limit: '200 req', window: 'per 15 min', scope: 'per user/IP', color: 'text-emerald-400' },
          ].map((r) => (
            <div key={r.name} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
              <p className="text-white text-sm font-semibold mb-1">{r.name}</p>
              <p className={`text-2xl font-bold ${r.color}`}>{r.limit}</p>
              <p className="text-gray-500 text-xs">{r.window}</p>
              <p className="text-gray-600 text-xs mt-1">{r.scope}</p>
            </div>
          ))}
        </div>
        <CodeBlock code={RATE_LIMIT_CODE} language="typescript" title="middleware/rateLimit.ts" />
      </section>

      {/* Error handling */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Error Handling</h2>
        <CodeBlock code={ERROR_HANDLING} language="typescript" title="app.ts error handlers" />
      </section>

      {/* Graceful shutdown */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Graceful Shutdown</h2>
        <CodeBlock code={SHUTDOWN_CODE} language="typescript" title="server.ts" />
      </section>

      {/* Design decisions */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-5">Key Engineering Decisions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DESIGN_DECISIONS.map((d) => (
            <div key={d.title} className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{d.icon}</span>
                <p className="text-white text-sm font-semibold">{d.title}</p>
              </div>
              <p className="text-gray-400 text-xs leading-relaxed">{d.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
