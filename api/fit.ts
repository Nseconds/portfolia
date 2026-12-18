// POST /api/fit  {"jd": "<job description text>"}
// Scores how well Feros fits a job description, with evidence from his public project docs.
// Used by the n8n Job-Hunt Copilot (github.com/Nseconds/job-hunt-copilot).
//
// Optional: set COPILOT_TOKEN in Vercel and send it as the "x-copilot-token" header,
// so only your own n8n can spend the Gemini quota.

import { fit, type Index } from './_rag.js';
import { INDEX } from './_rag_index.js';

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (process.env.COPILOT_TOKEN && req.headers['x-copilot-token'] !== process.env.COPILOT_TOKEN) {
    return res.status(401).json({ error: 'Missing or wrong x-copilot-token header.' });
  }
  const ip = String(req.headers['x-forwarded-for'] ?? 'unknown').split(',')[0].trim();
  if (limited(ip)) return res.status(429).json({ error: 'Too many requests. Try again in a few minutes.' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body ?? {};
  const jd = String(body.jd ?? '').trim();
  if (jd.length < 40) return res.status(400).json({ error: 'Send the job description as {"jd": "..."} (at least 40 characters).' });

  try {
    return res.status(200).json(await fit(INDEX as Index, jd, process.env));
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: 'Fit scoring failed. Please try again.' });
  }
}
