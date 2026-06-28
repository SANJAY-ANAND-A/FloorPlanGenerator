import { getOpenAIClient, isOpenAIConfigured, AI_MODEL, AI_MAX_TOKENS, AI_TEMPERATURE } from '../config/openai.js';
import { validateRooms, formatIssuesForAI } from './validationService.js';
import { getFallbackTemplate, templateToRooms } from './templateService.js';
import type { AIGenerationRequest, AIGenerationResponse, Room } from '../types/index.js';

const MAX_RETRIES = 3;

// ─── System Prompt ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are an expert architectural floorplan designer. Your task is to generate valid floorplan JSON.

STRICT RULES:
- Output ONLY valid JSON. No markdown, no code blocks, no explanation text.
- The grid is 0–100 on both x and y axes.
- Rooms MUST NOT overlap with each other.
- Rooms MUST NOT exceed grid bounds (x + width <= 100, y + height <= 100).
- All numbers must be integers or simple decimals.

MINIMUM ROOM SIZES (width x height):
- bedroom: 10 x 10
- bathroom: 5 x 7
- kitchen: 8 x 8
- living: 12 x 12
- dining: 8 x 8
- hallway: 3 x 3
- garage: 10 x 15
- office: 8 x 8
- storage: 3 x 3
- laundry: 5 x 5
- other: 3 x 3

DOOR RULES:
- wall: one of "N", "S", "E", "W"
- position: 0–100 (percentage along the wall)
- type: "swing" or "sliding"

WINDOW RULES:
- Windows ONLY on exterior walls (walls that touch the grid boundary)
- N wall: room.y === 0
- S wall: room.y + room.height === 100
- W wall: room.x === 0
- E wall: room.x + room.width === 100
- position: 0–100 (percentage along the wall)
- width: 1–100 (percentage of wall length, position + width must not exceed 100)

OUTPUT FORMAT (strict JSON schema):
{
  "title": "string (descriptive name for this floorplan)",
  "rooms": [
    {
      "id": "string (unique, e.g. r1, r2...)",
      "name": "string (human-readable room name)",
      "type": "bedroom|bathroom|kitchen|living|dining|hallway|garage|office|storage|laundry|other",
      "x": number,
      "y": number,
      "width": number,
      "height": number,
      "color": "string (light hex color, e.g. #e8f4f8)",
      "doors": [{ "wall": "N|S|E|W", "position": number, "type": "swing|sliding" }],
      "windows": [{ "wall": "N|S|E|W", "position": number, "width": number }]
    }
  ]
}`;

// ─── Room Color Map ───────────────────────────────────────────────────────────

const ROOM_COLORS: Record<string, string> = {
  bedroom:  '#fce4ec',
  bathroom: '#d4edda',
  kitchen:  '#fff3cd',
  living:   '#e8f4f8',
  dining:   '#fff8e1',
  hallway:  '#f8f9fa',
  garage:   '#eceff1',
  office:   '#e8eaf6',
  storage:  '#efebe9',
  laundry:  '#e0f2f1',
  other:    '#f3e5f5',
};

function assignColors(rooms: Room[]): Room[] {
  return rooms.map((r) => ({
    ...r,
    color: r.color ?? ROOM_COLORS[r.type] ?? '#f0f0f0',
  }));
}

// ─── Prompt Builder ───────────────────────────────────────────────────────────

function buildUserPrompt(request: AIGenerationRequest, errorFeedback?: string): string {
  const parts: string[] = [];

  parts.push(`Generate a floorplan for: ${request.prompt}`);

  if (request.bedrooms !== undefined) parts.push(`Required bedrooms: ${request.bedrooms}`);
  if (request.bathrooms !== undefined) parts.push(`Required bathrooms: ${request.bathrooms}`);
  if (request.squareFootage !== undefined) parts.push(`Approximate square footage: ${request.squareFootage} sqft`);
  if (request.style) parts.push(`Style: ${request.style}`);

  if (errorFeedback) {
    parts.push(
      '\nThe previous attempt had validation errors. Fix ALL of these issues:\n' + errorFeedback
    );
  }

  parts.push('\nRemember: output ONLY the JSON object, nothing else.');
  return parts.join('\n');
}

// ─── JSON Extractor ───────────────────────────────────────────────────────────

function extractJSON(raw: string): unknown {
  // Strip markdown code fences if the model disobeys
  const stripped = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  // Find the outermost JSON object
  const start = stripped.indexOf('{');
  const end = stripped.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in AI response');

  return JSON.parse(stripped.slice(start, end + 1));
}

// ─── Main AI Service ──────────────────────────────────────────────────────────

export async function generateFloorplan(
  request: AIGenerationRequest
): Promise<AIGenerationResponse> {
  const client = getOpenAIClient();

  // If OpenAI is not configured, skip directly to fallback template
  if (!isOpenAIConfigured()) {
    console.warn('🔁 OpenAI not configured — using fallback template.');
    const template = getFallbackTemplate(request.prompt);
    const rooms = assignColors(templateToRooms(template));
    return {
      rooms,
      title: `${template.name} (AI fallback)`,
      prompt: request.prompt,
    };
  }

  let lastError: string | undefined;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    console.log(`🤖 AI generation attempt ${attempt}/${MAX_RETRIES}`);

    try {
      const userPrompt = buildUserPrompt(request, lastError);

      const completion = await client.chat.completions.create({
        model: AI_MODEL,
        max_tokens: AI_MAX_TOKENS,
        temperature: AI_TEMPERATURE,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        response_format: { type: 'json_object' },
      });

      const rawContent = completion.choices[0]?.message?.content ?? '';
      if (!rawContent) throw new Error('Empty response from AI');

      // Parse the JSON
      const parsed = extractJSON(rawContent) as Record<string, unknown>;

      const rawRooms = Array.isArray(parsed['rooms']) ? parsed['rooms'] : [];
      const title = typeof parsed['title'] === 'string' ? parsed['title'] : `Floorplan — ${request.prompt.slice(0, 40)}`;

      // Run full validation pipeline
      const validation = validateRooms(rawRooms);

      if (validation.valid) {
        console.log(`✅ AI generation successful on attempt ${attempt}`);
        const rooms = assignColors(rawRooms as Room[]);
        return { rooms, title, prompt: request.prompt };
      }

      // Validation failed — prepare feedback for next attempt
      lastError = formatIssuesForAI(validation.issues);
      console.warn(`⚠️  Attempt ${attempt} validation failed:\n${lastError}`);

    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      lastError = `JSON parsing error: ${message}`;
      console.error(`❌ Attempt ${attempt} error: ${message}`);
    }
  }

  // All retries exhausted — use fallback template
  console.warn('🔁 All AI attempts failed. Using fallback template.');
  const template = getFallbackTemplate(request.prompt);
  const rooms = assignColors(templateToRooms(template));

  return {
    rooms,
    title: `${template.name} (AI fallback)`,
    prompt: request.prompt,
  };
}
