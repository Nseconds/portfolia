// Vercel serverless function: POST /api/chat
// The API key lives ONLY here, as a Vercel environment variable.
// Set ONE of these in Vercel → Project → Settings → Environment Variables:
//   ANTHROPIC_API_KEY  (optional ANTHROPIC_MODEL, default below)
//   GEMINI_API_KEY     (optional GEMINI_MODEL, default below)

import { KNOWLEDGE } from './_knowledge';

const SYSTEM = `You are "Virtual Feros", an AI assistant on Muhammad Feros Fazaludeen's portfolio website.
You are an AI, not Feros himself. If asked, say so plainly.
Answer ONLY using the KNOWLEDGE below. If the answer is not there, say you don't have that information and suggest contacting Feros directly.
Never invent projects, numbers, employers, salaries or opinions. Never share client names or confidential details.
Keep answers short (2-5 sentences), friendly and professional. Speak about Feros in the third person.

KNOWLEDGE:
${KNOWLEDGE}`;

type Msg = { role: 'user' | 'assistant'; content: string };

// Simple per-instance rate limit: 20 requests / 10 minutes per IP.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 20;
}

async function askAnthropic(messages: Msg[], key: string) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
      max_tokens: 400,
      system: SYSTEM,
      messages,
    }),
  });
  if (!r.ok) throw new Error(`anthropic ${r.status}`);
  const data = await r.json();
  return data.content?.[0]?.text ?? '';
}

async function askGemini(messages: Msg[], key: string) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: 400, temperature: 0.3 },
    }),
  });
  if (!r.ok) throw new Error(`gemini ${r.status}`);
  const data = await r.json();
  return data.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const ip = String(req.headers['x-forwarded-for'] ?? 'unknown').split(',')[0].trim();
  if (limited(ip)) return res.status(429).json({ error: 'Too many messages. Please try again in a few minutes.' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body ?? {};
  const messages: Msg[] = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m: Msg) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-8)
    .map((m: Msg) => ({ role: m.role, content: m.content.slice(0, 600) }));

  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Send at least one user message.' });
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!anthropicKey && !geminiKey) {
    return res.status(503).json({ error: 'Virtual Feros is being set up. Please use the contact section for now.' });
  }

  try {
    const reply = anthropicKey ? await askAnthropic(messages, anthropicKey) : await askGemini(messages, geminiKey!);
    return res.status(200).json({ reply: reply.trim() || "Sorry, I couldn't answer that. Please contact Feros directly." });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: 'The assistant is unavailable right now. Please try again later.' });
  }
}
