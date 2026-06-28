# Floorplan AI — Backend

Production-grade Express + TypeScript REST API for AI-powered floorplan generation.

## Tech Stack

| Package | Purpose |
|---|---|
| Express + TypeScript | HTTP server |
| MongoDB + Mongoose | Database + ODM |
| OpenAI SDK (GPT-4o) | AI floorplan generation |
| @clerk/express | JWT authentication |
| Zod | Request validation |
| helmet + cors | Security |
| express-rate-limit | Per-user throttling |

## Quick Start

```bash
# 1. Copy environment file
cp .env.example .env
# Fill in MONGODB_URI, OPENAI_API_KEY, CLERK keys

# 2. Install dependencies (from project root)
npm install

# 3. Start dev server
npx tsx watch backend/server.ts
```

Server starts on `http://localhost:3001`

## API Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /api/generate | ✅ | AI floorplan from prompt |
| POST | /api/generate/validate | ✅ | Validate room layout |
| GET | /api/floorplans | ✅ | List user's plans |
| GET | /api/floorplans/:id | ✅ | Get specific plan |
| PUT | /api/floorplans/:id | ✅ | Update plan |
| DELETE | /api/floorplans/:id | ✅ | Delete plan |
| POST | /api/floorplans/:id/fork | ✅ | Clone to your account |
| POST | /api/rate | ✅ | Rate a public plan |
| GET | /api/rate/:id | 🌐 | Get ratings |
| GET | /api/gallery | 🌐 | Public top-rated plans |
| GET | /api/templates | 🌐 | Pre-built templates |
| GET | /health | 🌐 | Health check |

## Validation Pipeline

1. **Zod schema** — type safety, enums, ranges
2. **Minimum sizes** — bedroom ≥ 10×10, bathroom ≥ 5×7, etc.
3. **Bounds check** — x + width ≤ 100, y + height ≤ 100
4. **AABB overlap** — pairwise room collision detection
5. **Door validation** — position 0–100
6. **Window validation** — exterior walls only

## AI Retry Logic

- Max **3 attempts** with GPT-4o
- On failure: error messages injected back into next prompt
- If all attempts fail: **best-matching template** returned
- `isFallback: true` in response when template is used

## Rate Limits

| Endpoint | Limit | Window |
|---|---|---|
| AI Generation | 10 requests | Per hour per user |
| Rating submit | 30 requests | Per hour per user |
| General API | 200 requests | Per 15 minutes |

Keys by Clerk `userId` for authenticated users, IP for anonymous.
