import { useState } from 'react';
import CodeBlock from '../CodeBlock';

const VALIDATION_STAGES = [
  {
    step: 1,
    name: 'Zod Schema Parse',
    icon: '📋',
    color: 'from-blue-500 to-blue-700',
    border: 'border-blue-700/40',
    bg: 'bg-blue-900/10',
    desc: 'Validates types, enums, and ranges for every field. Rejects malformed input before any geometry checks.',
    checks: ['Field types match TypeScript interfaces', 'Enums: type, wall, doorType', 'Number ranges: x/y 0–100, score 1–5', 'String lengths within limits'],
    errorCode: 'SCHEMA_ERROR',
  },
  {
    step: 2,
    name: 'Minimum Size Check',
    icon: '📏',
    color: 'from-emerald-500 to-green-700',
    border: 'border-emerald-700/40',
    bg: 'bg-emerald-900/10',
    desc: 'Enforces minimum room dimensions per room type. Different room types have different requirements.',
    checks: ['bedroom ≥ 10×10', 'bathroom ≥ 5×7', 'kitchen ≥ 8×8', 'living ≥ 12×12', 'All other types have custom minimums'],
    errorCode: 'ROOM_TOO_SMALL',
  },
  {
    step: 3,
    name: 'Bounds Check',
    icon: '🔲',
    color: 'from-yellow-500 to-amber-700',
    border: 'border-amber-700/40',
    bg: 'bg-amber-900/10',
    desc: 'Verifies that every room fits within the 0–100 grid. Both position and size are validated.',
    checks: ['x >= 0, y >= 0', 'x + width <= 100', 'y + height <= 100', 'All four corners within bounds'],
    errorCode: 'OUT_OF_BOUNDS',
  },
  {
    step: 4,
    name: 'AABB Overlap Detection',
    icon: '🔍',
    color: 'from-red-500 to-rose-700',
    border: 'border-red-700/40',
    bg: 'bg-red-900/10',
    desc: 'Axis-Aligned Bounding Box test for every pair of rooms. O(n²) pairwise check — strict inequality means touching edges are allowed.',
    checks: ['All room pairs checked (n² comparisons)', 'a.x < b.x + b.width', 'a.x + a.width > b.x', 'Symmetric on Y axis'],
    errorCode: 'ROOM_OVERLAP',
  },
  {
    step: 5,
    name: 'Door Validation',
    icon: '🚪',
    color: 'from-violet-500 to-purple-700',
    border: 'border-violet-700/40',
    bg: 'bg-violet-900/10',
    desc: 'Validates all door positions are within the 0–100 range along their wall.',
    checks: ['position in [0, 100]', 'Wall side is N/S/E/W', 'Door type is swing or sliding', 'Position is a valid number'],
    errorCode: 'INVALID_DOOR_POSITION',
  },
  {
    step: 6,
    name: 'Window Validation',
    icon: '🪟',
    color: 'from-cyan-500 to-teal-700',
    border: 'border-cyan-700/40',
    bg: 'bg-cyan-900/10',
    desc: 'Windows must be on exterior walls only. Exterior = wall touches the grid boundary (y=0, y+h=100, x=0, x+w=100).',
    checks: ['N wall exterior: room.y === 0', 'S wall exterior: room.y + height === 100', 'W wall exterior: room.x === 0', 'E wall exterior: room.x + width === 100', 'position + width must not exceed 100'],
    errorCode: 'INTERIOR_WINDOW',
  },
];

const AI_PIPELINE_CODE = `// services/aiService.ts — generateFloorplan()

export async function generateFloorplan(
  request: AIGenerationRequest
): Promise<AIGenerationResponse> {
  const client = getOpenAIClient();
  let lastError: string | undefined;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    // 1. Build prompt (inject error feedback on retries)
    const userPrompt = buildUserPrompt(request, lastError);

    // 2. Call OpenAI with response_format: json_object
    const completion = await client.chat.completions.create({
      model: 'gpt-4o',
      temperature: 0.3,       // deterministic JSON output
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user',   content: userPrompt },
      ],
    });

    // 3. Extract & parse JSON (strips markdown fences if needed)
    const parsed = extractJSON(completion.choices[0].message.content);

    // 4. Run full 6-stage validation pipeline
    const validation = validateRooms(parsed.rooms);

    if (validation.valid) {
      return { rooms: assignColors(parsed.rooms), title: parsed.title };
    }

    // 5. Format errors → feed back to AI on next attempt
    lastError = formatIssuesForAI(validation.issues);
  }

  // 6. All retries exhausted → best-match template fallback
  const template = getFallbackTemplate(request.prompt);
  return { rooms: templateToRooms(template), title: template.name + ' (fallback)' };
}`;

const ERROR_FEEDBACK_CODE = `// Error feedback injected into retry prompt

"The previous attempt had validation errors. Fix ALL of these issues:

- [ROOM_OVERLAP] Room "Living Room" overlaps with "Kitchen"
- [ROOM_TOO_SMALL] Room "Bathroom" (bathroom) is 4x6 but minimum is 5x7
- [OUT_OF_BOUNDS] Room "Garage" exceeds the 0-100 grid (x:90 y:0 w:20 h:30)
- [INTERIOR_WINDOW] Room "Kitchen" has a window on wall E, which is not an exterior wall

Remember: output ONLY the JSON object, nothing else."`;

const SYSTEM_PROMPT_SNIPPET = `// Key rules injected in system prompt

"STRICT RULES:
- Output ONLY valid JSON. No markdown, no code blocks.
- Grid is 0–100 on both axes.
- Rooms MUST NOT overlap.
- Rooms MUST NOT exceed bounds (x+width <= 100, y+height <= 100).

MINIMUM SIZES (width x height):
- bedroom: 10 x 10    - bathroom: 5 x 7
- kitchen: 8 x 8      - living: 12 x 12

WINDOW RULES:
- Windows ONLY on exterior walls:
  N: room.y === 0
  S: room.y + height === 100
  W: room.x === 0
  E: room.x + width === 100"`;

export default function PipelineTab() {
  const [activeStage, setActiveStage] = useState<number | null>(null);

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-10">
      <div>
        <h1 className="text-xl font-bold text-white mb-1">AI & Validation Pipeline</h1>
        <p className="text-gray-400 text-sm">How floorplans are generated, validated, and corrected</p>
      </div>

      {/* AI Loop overview */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-5">AI Generation Loop</h2>

        {/* Flow diagram */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <div className="flex flex-col items-center gap-0">
            {/* Start */}
            <FlowNode color="bg-violet-600" label="User Prompt" icon="💬" />
            <FlowArrow />

            {/* Attempt box */}
            <div className="border border-dashed border-gray-600 rounded-xl p-4 w-full max-w-lg bg-gray-800/30">
              <p className="text-xs text-gray-500 text-center mb-4">Retry Loop (max 3 attempts)</p>
              <div className="flex flex-col items-center gap-0">
                <FlowNode color="bg-blue-600" label="Build Prompt + Error Feedback" icon="📝" small />
                <FlowArrow small />
                <FlowNode color="bg-gray-600" label="Call GPT-4o (json_object mode)" icon="🤖" small />
                <FlowArrow small />
                <FlowNode color="bg-amber-600" label="Parse JSON Response" icon="📋" small />
                <FlowArrow small />
                <FlowNode color="bg-orange-600" label="6-Stage Validation Pipeline" icon="✅" small />
              </div>
            </div>

            {/* Branch */}
            <div className="w-full max-w-lg mt-0">
              <div className="flex items-center justify-center gap-0 mt-3">
                <div className="w-px h-4 bg-gray-600 mx-auto" />
              </div>
              <div className="flex justify-between px-4">
                <div className="flex flex-col items-center gap-2">
                  <div className="px-3 py-1.5 rounded-lg bg-emerald-900/40 border border-emerald-700/50 text-xs text-emerald-400">✓ Valid</div>
                  <FlowArrow small />
                  <FlowNode color="bg-emerald-600" label="Save to MongoDB" icon="🗄️" small />
                  <FlowArrow small />
                  <FlowNode color="bg-emerald-500" label="Return 201 Success" icon="🎉" small />
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="px-3 py-1.5 rounded-lg bg-red-900/40 border border-red-700/50 text-xs text-red-400">✗ Invalid</div>
                  <FlowArrow small />
                  <FlowNode color="bg-orange-700" label="Format Errors → Retry" icon="🔁" small />
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <div className="h-px w-16 bg-gray-700" />
              <span className="text-xs text-gray-500">If all 3 attempts fail</span>
              <div className="h-px w-16 bg-gray-700" />
            </div>
            <FlowArrow />
            <FlowNode color="bg-indigo-600" label="Template Fallback (keyword match)" icon="📁" />
          </div>
        </div>
      </section>

      {/* Validation pipeline */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-5">Validation Pipeline (6 Stages)</h2>
        <div className="space-y-3">
          {VALIDATION_STAGES.map((stage) => (
            <div key={stage.step} className={`border ${stage.border} rounded-xl overflow-hidden ${stage.bg}`}>
              <button
                onClick={() => setActiveStage(activeStage === stage.step ? null : stage.step)}
                className="w-full flex items-center gap-4 px-5 py-4 hover:bg-white/5 transition-colors text-left"
              >
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stage.color} flex items-center justify-center text-xs font-bold text-white shrink-0`}>
                  {stage.step}
                </div>
                <span className="text-lg shrink-0">{stage.icon}</span>
                <span className="text-white text-sm font-semibold flex-1">{stage.name}</span>
                <code className="text-xs text-gray-500 font-mono">{stage.errorCode}</code>
                <span className="text-gray-500 text-xs ml-2">{activeStage === stage.step ? '▲' : '▼'}</span>
              </button>
              {activeStage === stage.step && (
                <div className="border-t border-white/10 px-5 py-4">
                  <p className="text-gray-300 text-sm mb-4">{stage.desc}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {stage.checks.map((check) => (
                      <div key={check} className="flex items-start gap-2 text-xs text-gray-400">
                        <span className="text-emerald-400 shrink-0 mt-0.5">✓</span>
                        {check}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Code samples */}
      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">AI Service Implementation</h2>
        <CodeBlock code={AI_PIPELINE_CODE} language="typescript" title="services/aiService.ts" />
      </section>

      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">System Prompt Rules</h2>
        <CodeBlock code={SYSTEM_PROMPT_SNIPPET} language="typescript" title="SYSTEM_PROMPT excerpt" />
      </section>

      <section>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Error Feedback to AI</h2>
        <CodeBlock code={ERROR_FEEDBACK_CODE} language="text" title="Retry prompt injection" />
      </section>
    </div>
  );
}

function FlowNode({ color, label, icon, small = false }: { color: string; label: string; icon: string; small?: boolean }) {
  return (
    <div className={`flex items-center gap-2 px-4 ${small ? 'py-2' : 'py-3'} rounded-lg ${color} text-white ${small ? 'text-xs' : 'text-sm'} font-semibold max-w-xs w-full justify-center`}>
      <span>{icon}</span>
      <span>{label}</span>
    </div>
  );
}

function FlowArrow({ small = false }: { small?: boolean }) {
  return (
    <div className={`flex flex-col items-center ${small ? 'my-1' : 'my-2'}`}>
      <div className={`w-px ${small ? 'h-4' : 'h-6'} bg-gray-600`} />
      <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-600" />
    </div>
  );
}
