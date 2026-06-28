import { useState } from 'react';
import CodeBlock from '../CodeBlock';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface Endpoint {
  method: Method;
  path: string;
  description: string;
  auth: boolean;
  rateLimit?: string;
  body?: string;
  response?: string;
  params?: string[];
  query?: string[];
  notes?: string[];
}

const METHOD_COLORS: Record<Method, string> = {
  GET:    'bg-emerald-900/40 text-emerald-400 border border-emerald-700/50',
  POST:   'bg-blue-900/40 text-blue-400 border border-blue-700/50',
  PUT:    'bg-amber-900/40 text-amber-400 border border-amber-700/50',
  DELETE: 'bg-red-900/40 text-red-400 border border-red-700/50',
};

const ENDPOINTS: { group: string; icon: string; endpoints: Endpoint[] }[] = [
  {
    group: 'Generation',
    icon: '🤖',
    endpoints: [
      {
        method: 'POST',
        path: '/api/generate',
        description: 'Generate a new floorplan from a natural language prompt using GPT-4o.',
        auth: true,
        rateLimit: '10 req/hour per user',
        body: `{
  "prompt": "3-bedroom family home with open-plan kitchen",
  "bedrooms": 3,         // optional
  "bathrooms": 2,        // optional
  "squareFootage": 1800, // optional
  "style": "modern"      // optional
}`,
        response: `{
  "success": true,
  "data": {
    "floorplan": { /* FloorplanDocument */ },
    "isFallback": false   // true if template was used
  },
  "message": "Floorplan generated successfully"
}`,
        notes: [
          'AI uses GPT-4o with temperature 0.3 for deterministic JSON',
          'Up to 3 retry attempts with error feedback sent back to AI',
          'Falls back to best-matching template if all attempts fail',
          'Auto-saves to MongoDB as private (isPublic: false)',
        ],
      },
      {
        method: 'POST',
        path: '/api/generate/validate',
        description: 'Validate a room layout without saving. Runs the full 6-stage validation pipeline.',
        auth: true,
        body: `{
  "rooms": [ /* Room[] */ ]
}`,
        response: `{
  "success": true,
  "data": {
    "valid": false,
    "issues": [
      {
        "code": "ROOM_OVERLAP",
        "message": "Room \\"Living Room\\" overlaps with \\"Kitchen\\"",
        "severity": "error",
        "roomId": "r1"
      }
    ]
  }
}`,
      },
    ],
  },
  {
    group: 'Floorplans (CRUD)',
    icon: '📐',
    endpoints: [
      {
        method: 'GET',
        path: '/api/floorplans',
        description: "List all floorplans belonging to the authenticated user.",
        auth: true,
        query: ['page (default: 1)', 'limit (default: 20, max: 50)'],
        response: `{
  "success": true,
  "data": [ /* Floorplan[] — ratings excluded */ ],
  "pagination": {
    "total": 42,
    "page": 1,
    "limit": 20,
    "pages": 3
  }
}`,
      },
      {
        method: 'GET',
        path: '/api/floorplans/:id',
        description: 'Get a specific floorplan by ID. Returns 403 if private and not the owner.',
        auth: true,
        params: [':id — MongoDB ObjectId'],
        response: `{
  "success": true,
  "data": { /* Full FloorplanDocument including ratings */ }
}`,
      },
      {
        method: 'PUT',
        path: '/api/floorplans/:id',
        description: 'Update a floorplan. Only the owner can update. Validates rooms if provided.',
        auth: true,
        params: [':id — MongoDB ObjectId'],
        body: `{
  "title": "My Updated Plan",     // optional
  "rooms": [ /* Room[] */ ],      // optional — re-validated
  "isPublic": true                 // optional — publish to gallery
}`,
        response: `{
  "success": true,
  "data": { /* Updated FloorplanDocument */ },
  "message": "Floorplan updated successfully"
}`,
      },
      {
        method: 'DELETE',
        path: '/api/floorplans/:id',
        description: 'Permanently delete a floorplan. Only the owner can delete.',
        auth: true,
        params: [':id — MongoDB ObjectId'],
        response: `{
  "success": true,
  "message": "Floorplan deleted successfully"
}`,
      },
      {
        method: 'POST',
        path: '/api/floorplans/:id/fork',
        description: "Clone a public floorplan into the authenticated user's account.",
        auth: true,
        params: [':id — MongoDB ObjectId of the plan to fork'],
        response: `{
  "success": true,
  "data": { /* New forked FloorplanDocument */ },
  "message": "Forked from \\"Original Plan Name\\""
}`,
        notes: [
          'Can only fork public plans or your own private plans',
          'Forked plan is always private by default',
          'forkedFrom field tracks the original plan ID',
        ],
      },
    ],
  },
  {
    group: 'Gallery',
    icon: '🖼️',
    endpoints: [
      {
        method: 'GET',
        path: '/api/gallery',
        description: 'Public feed of top-rated floorplans. No authentication required.',
        auth: false,
        query: ['page (default: 1)', 'limit (default: 20)', 'sort: avgRating | newest | oldest'],
        response: `{
  "success": true,
  "data": [ /* Public Floorplan[] — sorted by avgRating */ ],
  "pagination": { "total": 128, "page": 1, "limit": 20, "pages": 7 }
}`,
      },
      {
        method: 'GET',
        path: '/api/templates',
        description: 'Returns all pre-built fallback templates. No authentication required.',
        auth: false,
        response: `{
  "success": true,
  "data": [
    {
      "id": "studio-apartment",
      "name": "Studio Apartment",
      "category": "apartment",
      "tags": ["studio", "small", "open-plan"],
      "rooms": [ /* Room[] */ ]
    }
  ],
  "message": "4 templates available"
}`,
      },
    ],
  },
  {
    group: 'Ratings',
    icon: '⭐',
    endpoints: [
      {
        method: 'POST',
        path: '/api/rate',
        description: 'Submit or update a rating for a public floorplan. One rating per user per plan.',
        auth: true,
        rateLimit: '30 req/hour per user',
        body: `{
  "floorplanId": "665f4a2b1c9d4e0012345678",
  "score": 4,                              // integer 1–5
  "comment": "Great open-plan layout!"    // optional, max 500 chars
}`,
        response: `{
  "success": true,
  "data": {
    "avgRating": 4.2,
    "totalRatings": 17,
    "yourScore": 4
  },
  "message": "Rating submitted successfully"
}`,
        notes: [
          'Submitting again updates the existing rating',
          'Users cannot rate their own floorplans',
          'avgRating is recalculated on every save (Mongoose pre-save hook)',
        ],
      },
      {
        method: 'GET',
        path: '/api/rate/:floorplanId',
        description: 'Get rating info. Returns score distribution + your rating if authenticated.',
        auth: false,
        params: [':floorplanId — MongoDB ObjectId'],
        response: `{
  "success": true,
  "data": {
    "avgRating": 4.2,
    "totalRatings": 17,
    "distribution": { "1": 1, "2": 0, "3": 2, "4": 8, "5": 6 },
    "userRating": { "score": 4, "comment": "Great layout!" } // null if not rated
  }
}`,
      },
    ],
  },
  {
    group: 'Health',
    icon: '💓',
    endpoints: [
      {
        method: 'GET',
        path: '/health',
        description: 'Server health check. Returns 200 if healthy, 503 if MongoDB is down.',
        auth: false,
        response: `{
  "status": "ok",
  "timestamp": "2025-06-04T10:30:00.000Z",
  "uptime": 3600,
  "database": { "state": "connected", "readyState": 1 },
  "version": "1.0.0"
}`,
      },
    ],
  },
];

export default function EndpointsTab() {
  const [openEndpoint, setOpenEndpoint] = useState<string | null>(null);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-white mb-1">API Endpoints</h1>
        <p className="text-gray-400 text-sm">Base URL: <code className="text-violet-400">http://localhost:3001</code></p>
      </div>

      {/* Auth legend */}
      <div className="flex items-center gap-6 mb-8 p-4 bg-gray-900 border border-gray-800 rounded-xl text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <span className="text-yellow-400">🔑</span> Auth required (Clerk Bearer token)
        </div>
        <div className="flex items-center gap-2">
          <span className="text-green-400">🌐</span> Public endpoint
        </div>
        <div className="flex items-center gap-2">
          <span className="text-orange-400">⏱️</span> Rate limited
        </div>
      </div>

      <div className="space-y-8">
        {ENDPOINTS.map((group) => (
          <section key={group.group}>
            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
              <span>{group.icon}</span>
              {group.group}
            </h2>
            <div className="space-y-2">
              {group.endpoints.map((ep) => {
                const key = `${ep.method}:${ep.path}`;
                const isOpen = openEndpoint === key;
                return (
                  <div key={key} className="border border-gray-800 rounded-xl overflow-hidden bg-gray-900">
                    {/* Header */}
                    <button
                      onClick={() => setOpenEndpoint(isOpen ? null : key)}
                      className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-800/50 transition-colors text-left"
                    >
                      <span className={`text-xs font-bold px-2.5 py-1 rounded font-mono ${METHOD_COLORS[ep.method]}`}>
                        {ep.method}
                      </span>
                      <code className="text-sm text-white flex-1">{ep.path}</code>
                      <div className="flex items-center gap-3">
                        {ep.auth
                          ? <span className="text-yellow-400 text-xs">🔑 Auth</span>
                          : <span className="text-emerald-400 text-xs">🌐 Public</span>
                        }
                        {ep.rateLimit && <span className="text-orange-400 text-xs">⏱️</span>}
                        <span className="text-gray-500 text-xs">{isOpen ? '▲' : '▼'}</span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-gray-800 p-5 space-y-5">
                        <p className="text-gray-300 text-sm">{ep.description}</p>

                        {ep.rateLimit && (
                          <div className="flex items-center gap-2 text-xs text-orange-400 bg-orange-900/10 border border-orange-800/30 rounded-lg px-3 py-2">
                            <span>⏱️</span>
                            <span>Rate limit: {ep.rateLimit}</span>
                          </div>
                        )}

                        {ep.params && (
                          <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Path Params</p>
                            {ep.params.map((p) => (
                              <div key={p} className="text-xs text-gray-300 font-mono bg-gray-800 px-3 py-1.5 rounded">
                                {p}
                              </div>
                            ))}
                          </div>
                        )}

                        {ep.query && (
                          <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Query Params</p>
                            <div className="space-y-1">
                              {ep.query.map((q) => (
                                <div key={q} className="text-xs text-gray-300 font-mono bg-gray-800 px-3 py-1.5 rounded">
                                  {q}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {ep.body && (
                            <div>
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Request Body</p>
                              <CodeBlock code={ep.body} language="json" />
                            </div>
                          )}
                          {ep.response && (
                            <div>
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Response</p>
                              <CodeBlock code={ep.response} language="json" />
                            </div>
                          )}
                        </div>

                        {ep.notes && (
                          <div className="bg-blue-900/10 border border-blue-800/30 rounded-lg p-4">
                            <p className="text-xs font-semibold text-blue-400 mb-2">📝 Notes</p>
                            <ul className="space-y-1">
                              {ep.notes.map((note) => (
                                <li key={note} className="text-xs text-gray-400 flex gap-2">
                                  <span className="text-blue-500 shrink-0">•</span>
                                  {note}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
