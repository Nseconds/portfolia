// Free-first LLM chain shared by the Job-Finder endpoints.
// Tries whichever keys exist, in order: Gemini (free) -> Groq (free) -> Anthropic (paid).
// Returns null when no key is set or every provider fails, so callers can fall back
// to the rule-based logic and the app keeps working without any paid service.

type Msg = { role: 'user' | 'assistant'; content: string };

async function gemini(system: string, messages: Msg[], key: string, json: boolean) {
  // Fast Flash-Lite first, then 3.8 Flash as a fallback; retry on overload (503) and rate limits (429).
  const models = [...new Set([process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite', 'gemini-3.8-flash'])];
  let last = '';
  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
          generationConfig: { maxOutputTokens: 1500, temperature: 0.2, thinkingConfig: { thinkingLevel: 'low' }, ...(json ? { responseMimeType: 'application/json' } : {}) },
        }),
        signal: AbortSignal.timeout(20_000),
      }).catch((e) => ({ ok: false, status: 504, text: async () => String(e), json: async () => ({}) }) as unknown as Response);
      if (r.ok) {
        const d = await r.json();
        return d.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
      }
      last = `gemini ${model} ${r.status}`;
      if (![429, 500, 503, 504].includes(r.status)) break;
      await new Promise((ok) => setTimeout(ok, 800 * (attempt + 1)));
    }
  }
  throw new Error(last);
}

async function groq(system: string, messages: Msg[], key: string, json: boolean) {
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      max_tokens: 1200,
      temperature: 0.2,
      ...(json ? { response_format: { type: 'json_object' } } : {}),
      messages: [{ role: 'system', content: system }, ...messages],
    }),
  });
  if (!r.ok) throw new Error(`groq ${r.status}`);
  const d = await r.json();
  return d.choices?.[0]?.message?.content ?? '';
}

async function anthropic(system: string, messages: Msg[], key: string) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5', max_tokens: 1200, system, messages }),
  });
  if (!r.ok) throw new Error(`anthropic ${r.status}`);
  const d = await r.json();
  return d.content?.[0]?.text ?? '';
}

export async function askLLM(system: string, user: string, json = false): Promise<string | null> {
  const messages: Msg[] = [{ role: 'user', content: user }];
  const chain: [string | undefined, () => Promise<string>][] = [
    [process.env.GEMINI_API_KEY, () => gemini(system, messages, process.env.GEMINI_API_KEY!, json)],
    [process.env.GROQ_API_KEY, () => groq(system, messages, process.env.GROQ_API_KEY!, json)],
    [process.env.ANTHROPIC_API_KEY, () => anthropic(system, messages, process.env.ANTHROPIC_API_KEY!)],
  ];
  for (const [key, run] of chain) {
    if (!key) continue;
    try {
      const out = (await run()).trim();
      if (out) return out;
    } catch (e) {
      console.error(e);
    }
  }
  return null;
}

/** Pull the first JSON object out of a model reply (handles ```json fences). */
export function parseJSON<T>(text: string | null): T | null {
  if (!text) return null;
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

export const llmAvailable = () => !!(process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY || process.env.ANTHROPIC_API_KEY);

/** Tiny per-instance rate limiter. */
const hits = new Map<string, number[]>();
export function limited(ip: string, max: number, windowMs = 10 * 60_000) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > max;
}

export const clientIp = (req: any) => String(req.headers['x-forwarded-for'] ?? 'unknown').split(',')[0].trim();
export const readBody = (req: any) => (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body ?? {});
