// Vercel serverless function: POST /api/chat  ("Virtual Feros")
// Retrieval-augmented: every answer is built from Feros's public project docs and cites them.
// Code and evaluation: github.com/Nseconds/portfolio-rag
//
// API keys live ONLY here, as Vercel environment variables (never in the browser):
//   GEMINI_API_KEY  (free, Google AI Studio)   optional GEMINI_MODEL
//   GROQ_API_KEY    (free, console.groq.com)    optional GROQ_MODEL
// With no key the assistant still works: it answers extractively from the retrieved sources.

import { answer, type Index } from './_rag.js';
import { INDEX } from './_rag_index.js';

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

  try {
    const a = await answer(INDEX as Index, messages, process.env);
    return res.status(200).json(a);
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: 'The assistant is busy right now. Please try again in a minute.' });
  }
}
