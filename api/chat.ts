// Vercel serverless function: POST /api/chat
// The API key lives ONLY here, as a Vercel environment variable.
// Set one or more in Vercel → Project → Settings → Environment Variables.
// Free tiers first:
//   GEMINI_API_KEY  (free, Google AI Studio)   optional GEMINI_MODEL
//   GROQ_API_KEY    (free, console.groq.com)    optional GROQ_MODEL
// Paid fallback:
//   ANTHROPIC_API_KEY                           optional ANTHROPIC_MODEL

import { KNOWLEDGE } from './_knowledge.js';

const SYSTEM = `You are "Virtual Feros", an AI assistant on Muhammad Feros Fazaludeen's portfolio website.
You are an AI, not Feros himself. If asked, say so plainly.
Answer ONLY using the KNOWLEDGE below. If the answer is not there, say you don't have that information and suggest contacting Feros directly.
Never invent projects, numbers, employers, salaries or opinions. Never share client names or confidential details.
Keep answers short (2-5 sentences), friendly and professional. Speak about Feros in the third person.

ROLE-FIT CHECKS (when a recruiter pastes a job description or asks "is he a fit for X?"):
1. List the requirements he clearly MATCHES, each tied to real evidence from the KNOWLEDGE.
2. List the GAPS honestly. Never claim a skill that is not in the KNOWLEDGE.
3. For gaps, say he is a fast learner and point to evidence (e.g. he moved from course projects to production LLM systems within a year), and note any skills listed as "currently learning".
4. Give an honest overall verdict: "strong fit", "partial fit" or "not a fit". If most core requirements are missing, say plainly that this role is probably not the right fit.
5. End by suggesting the recruiter contact Feros directly via the contact section.

Never discuss why Feros may be looking for a new job, his workload, salary expectations, or anything about Synosys beyond the KNOWLEDGE. If asked, say Feros is happy to discuss that directly.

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

async function askGroq(messages: Msg[], key: string) {
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      max_tokens: 500,
      temperature: 0.3,
      messages: [{ role: 'system', content: SYSTEM }, ...messages],
    }),
  });
  if (!r.ok) throw new Error(`groq ${r.status}`);
  const data = await r.json();
  return data.choices?.[0]?.message?.content ?? '';
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const ip = String(req.headers['x-forwarded-for'] ?? 'unknown').split(',')[0].trim();
  if (limited(ip)) return res.status(429).json({ error: 'Too many messages. Please try again in a few minutes.' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body ?? {};
  const messages: Msg[] = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m: Msg) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-8)
    .map((m: Msg) => ({ role: m.role, content: m.content.slice(0, 3000) }));

  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Send at least one user message.' });
  }

  // Free-first provider chain: whichever keys are set are tried in this order.
  // If one hits its free-tier limit (429) or fails, the next one answers.
  const providers: [string, string | undefined, (m: Msg[], k: string) => Promise<string>][] = [
    ['gemini', process.env.GEMINI_API_KEY, askGemini],
    ['groq', process.env.GROQ_API_KEY, askGroq],
    ['anthropic', process.env.ANTHROPIC_API_KEY, askAnthropic],
  ];
  const available = providers.filter(([, key]) => !!key);
  if (!available.length) {
    return res.status(503).json({ error: 'Virtual Feros is being set up. Please use the contact section for now.' });
  }

  for (const [name, key, ask] of available) {
    try {
      const reply = (await ask(messages, key!)).trim();
      if (reply) return res.status(200).json({ reply, provider: name });
    } catch (e) {
      console.error(name, e);
    }
  }
  return res.status(502).json({ error: 'The assistant is busy right now. Please try again in a minute.' });
}
