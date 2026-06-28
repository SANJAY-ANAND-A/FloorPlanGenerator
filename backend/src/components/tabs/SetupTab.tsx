import { useState } from 'react';
import CodeBlock from '../CodeBlock';

const ENV_VARS = [
  { key: 'PORT', default: '3001', required: false, desc: 'HTTP server port' },
  { key: 'HOST', default: '0.0.0.0', required: false, desc: 'Bind address' },
  { key: 'NODE_ENV', default: 'development', required: false, desc: 'Environment mode (affects logging & error messages)' },
  { key: 'MONGODB_URI', default: '—', required: true, desc: 'Full MongoDB connection string. Supports Atlas and local.' },
  { key: 'OPENAI_API_KEY', default: '—', required: true, desc: 'OpenAI API key (sk-...). Get from platform.openai.com.' },
  { key: 'OPENAI_MODEL', default: 'gpt-4o', required: false, desc: 'OpenAI model to use for generation. gpt-4o recommended.' },
  { key: 'CLERK_PUBLISHABLE_KEY', default: '—', required: true, desc: 'Clerk publishable key (pk_test_... or pk_live_...).' },
  { key: 'CLERK_SECRET_KEY', default: '—', required: true, desc: 'Clerk secret key (sk_test_... or sk_live_...). Keep private!' },
  { key: 'ALLOWED_ORIGINS', default: 'http://localhost:5173', required: false, desc: 'Comma-separated list of allowed CORS origins.' },
];

const ENV_FILE = `# backend/.env

PORT=3001
HOST=0.0.0.0
NODE_ENV=development

# MongoDB (local)
MONGODB_URI=mongodb://localhost:27017/floorplan-ai

# MongoDB (Atlas)
# MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/floorplan-ai

# OpenAI
OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL=gpt-4o

# Clerk (from dashboard.clerk.com → API Keys)
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000`;

const INSTALL_COMMANDS = `# Clone and install
cd backend
npm install

# Install production dependencies
npm install express @clerk/express mongoose openai zod cors helmet \\
            express-rate-limit dotenv morgan

# Install dev dependencies
npm install -D typescript @types/express @types/cors @types/morgan tsx tsup`;

const DEV_COMMAND = `# Development (with hot reload via tsx)
npx tsx watch server.ts

# Or add to package.json scripts:
{
  "scripts": {
    "dev":   "tsx watch server.ts",
    "build": "tsup server.ts --format esm --out-dir dist",
    "start": "node dist/server.js"
  }
}`;

const CURL_EXAMPLES = [
  {
    title: 'Generate a Floorplan',
    code: `curl -X POST http://localhost:3001/api/generate \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer <your-clerk-token>" \\
  -d '{
    "prompt": "cozy studio apartment",
    "bedrooms": 1,
    "bathrooms": 1
  }'`,
  },
  {
    title: 'Validate Room Layout',
    code: `curl -X POST http://localhost:3001/api/generate/validate \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer <your-clerk-token>" \\
  -d '{
    "rooms": [
      {
        "id": "r1", "name": "Living Room", "type": "living",
        "x": 0, "y": 0, "width": 50, "height": 40,
        "doors": [], "windows": []
      }
    ]
  }'`,
  },
  {
    title: 'List Your Floorplans',
    code: `curl http://localhost:3001/api/floorplans?page=1&limit=10 \\
  -H "Authorization: Bearer <your-clerk-token>"`,
  },
  {
    title: 'Browse Gallery',
    code: `curl "http://localhost:3001/api/gallery?sort=avgRating&limit=10"
# No auth required for gallery!`,
  },
  {
    title: 'Get Templates',
    code: `curl http://localhost:3001/api/templates
# Returns 4 pre-built templates: studio, 2-bed, 3-bed, loft`,
  },
  {
    title: 'Fork a Floorplan',
    code: `curl -X POST http://localhost:3001/api/floorplans/665f4a2b.../fork \\
  -H "Authorization: Bearer <your-clerk-token>"`,
  },
  {
    title: 'Rate a Floorplan',
    code: `curl -X POST http://localhost:3001/api/rate \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer <your-clerk-token>" \\
  -d '{
    "floorplanId": "665f4a2b1c9d4e0012345678",
    "score": 5,
    "comment": "Perfect open-plan layout!"
  }'`,
  },
  {
    title: 'Health Check',
    code: `curl http://localhost:3001/health
# Returns: { "status": "ok", "database": { "state": "connected" } }`,
  },
];

const CLERK_SETUP = `// Getting a Clerk token for testing

// Option 1: From your frontend (React + @clerk/react)
import { useAuth } from '@clerk/react';

const { getToken } = useAuth();
const token = await getToken();

// Option 2: From browser console (on a Clerk-enabled frontend page)
await window.Clerk.session.getToken();

// Option 3: For automated testing — create a long-lived JWT template
// Go to: Clerk Dashboard → JWT Templates → New template (blank)
// Set lifetime to max → impersonate user → call getToken({ template: 'testing-template' })`;

const DOCKER_COMPOSE = `# docker-compose.yml (optional local setup)
version: '3.8'
services:
  mongodb:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/floorplan-ai
      - OPENAI_API_KEY=\${OPENAI_API_KEY}
      - CLERK_SECRET_KEY=\${CLERK_SECRET_KEY}
    depends_on:
      - mongodb

volumes:
  mongo_data:`;

export default function SetupTab() {
  const [openCurl, setOpenCurl] = useState<number | null>(null);

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-10">
      <div>
        <h1 className="text-xl font-bold text-white mb-1">Setup & Environment</h1>
        <p className="text-gray-400 text-sm">Get the backend running locally in minutes</p>
      </div>

      {/* Prerequisites */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Prerequisites</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { name: 'Node.js', version: '≥ 18.x', icon: '🟢', link: 'nodejs.org' },
            { name: 'MongoDB', version: '≥ 6.x or Atlas', icon: '🍃', link: 'mongodb.com' },
            { name: 'OpenAI Key', version: 'GPT-4o access', icon: '🤖', link: 'platform.openai.com' },
            { name: 'Clerk Account', version: 'Free tier ok', icon: '🔐', link: 'clerk.com' },
          ].map((p) => (
            <div key={p.name} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
              <div className="text-2xl mb-2">{p.icon}</div>
              <p className="text-white text-sm font-semibold">{p.name}</p>
              <p className="text-gray-400 text-xs mt-1">{p.version}</p>
              <p className="text-gray-600 text-xs mt-1">{p.link}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Installation */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Installation</h2>
        <CodeBlock code={INSTALL_COMMANDS} language="bash" title="Install dependencies" />
      </section>

      {/* Environment variables */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Environment Variables</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden mb-4">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-800/50">
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Variable</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Required</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Default</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody>
              {ENV_VARS.map((v, i) => (
                <tr key={v.key} className={`border-b border-gray-800/50 ${i % 2 === 0 ? '' : 'bg-gray-800/20'}`}>
                  <td className="px-4 py-2.5">
                    <code className="text-violet-400">{v.key}</code>
                  </td>
                  <td className="px-4 py-2.5">
                    {v.required
                      ? <span className="text-red-400 font-semibold">Yes</span>
                      : <span className="text-gray-500">No</span>
                    }
                  </td>
                  <td className="px-4 py-2.5">
                    <code className="text-emerald-400 text-xs">{v.default}</code>
                  </td>
                  <td className="px-4 py-2.5 text-gray-400">{v.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CodeBlock code={ENV_FILE} language="bash" title="backend/.env (copy from .env.example)" />
      </section>

      {/* Dev server */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Running the Server</h2>
        <CodeBlock code={DEV_COMMAND} language="bash" title="Start development server" />
      </section>

      {/* Clerk token */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Getting a Clerk Token for Testing</h2>
        <div className="bg-blue-900/10 border border-blue-800/30 rounded-xl p-4 mb-4">
          <p className="text-xs text-blue-400 font-semibold mb-2">📝 Note</p>
          <p className="text-xs text-gray-300">The backend validates Clerk session JWTs. To test protected endpoints, you need a valid session token from your Clerk-enabled frontend or dashboard.</p>
        </div>
        <CodeBlock code={CLERK_SETUP} language="javascript" title="Getting a test token" />
      </section>

      {/* cURL examples */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">cURL Examples</h2>
        <div className="space-y-2">
          {CURL_EXAMPLES.map((ex, i) => (
            <div key={i} className="border border-gray-800 rounded-xl overflow-hidden bg-gray-900">
              <button
                onClick={() => setOpenCurl(openCurl === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-gray-800/50 transition-colors text-left"
              >
                <span className="text-sm text-white">{ex.title}</span>
                <span className="text-gray-500 text-xs">{openCurl === i ? '▲' : '▼'}</span>
              </button>
              {openCurl === i && (
                <div className="border-t border-gray-800 p-4">
                  <CodeBlock code={ex.code} language="bash" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Docker */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Docker Compose (Optional)</h2>
        <CodeBlock code={DOCKER_COMPOSE} language="yaml" title="docker-compose.yml" />
      </section>

      {/* HTTP error codes reference */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">HTTP Status Code Reference</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { code: '200', label: 'OK', desc: 'Successful GET / update', color: 'text-emerald-400' },
            { code: '201', label: 'Created', desc: 'POST created resource', color: 'text-emerald-400' },
            { code: '400', label: 'Bad Request', desc: 'Invalid ID or params', color: 'text-amber-400' },
            { code: '401', label: 'Unauthorized', desc: 'Missing/invalid token', color: 'text-orange-400' },
            { code: '403', label: 'Forbidden', desc: 'Not your resource', color: 'text-orange-400' },
            { code: '404', label: 'Not Found', desc: 'Resource not found', color: 'text-red-400' },
            { code: '422', label: 'Unprocessable', desc: 'Zod validation failed', color: 'text-red-400' },
            { code: '429', label: 'Too Many Req', desc: 'Rate limit exceeded', color: 'text-red-400' },
            { code: '500', label: 'Server Error', desc: 'Unexpected crash', color: 'text-red-500' },
            { code: '503', label: 'Unavailable', desc: 'MongoDB down (/health)', color: 'text-red-500' },
          ].map((s) => (
            <div key={s.code} className="bg-gray-900 border border-gray-800 rounded-xl p-3 flex items-start gap-3">
              <code className={`text-lg font-bold ${s.color} shrink-0`}>{s.code}</code>
              <div>
                <p className="text-white text-xs font-semibold">{s.label}</p>
                <p className="text-gray-500 text-xs">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
