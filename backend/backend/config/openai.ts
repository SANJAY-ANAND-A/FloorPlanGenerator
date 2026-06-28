import OpenAI from 'openai';

let _client: OpenAI | null = null;
let _isConfigured = false;

export function isOpenAIConfigured(): boolean {
  return _isConfigured;
}

export function getOpenAIClient(): OpenAI {
  if (_client) return _client;

  const apiKey = process.env['OPENAI_API_KEY'];

  if (!apiKey || apiKey.startsWith('sk-...') || apiKey === '') {
    _isConfigured = false;
    console.warn('⚠️  OPENAI_API_KEY not configured — AI generation will use fallback templates');
    // Return a dummy client that will throw on use
    _client = new OpenAI({
      apiKey: 'demo-key-not-configured',
      maxRetries: 0,
      timeout: 1000,
    });
    return _client;
  }

  _client = new OpenAI({
    apiKey,
    maxRetries: 2,
    timeout: 60_000,
  });

  _isConfigured = true;
  console.log('✅ OpenAI client initialized');
  return _client;
}

// Supported model config
export const AI_MODEL = process.env['OPENAI_MODEL'] ?? 'gpt-4o';
export const AI_MAX_TOKENS = 4096;
export const AI_TEMPERATURE = 0.3; // Lower = more deterministic JSON output
