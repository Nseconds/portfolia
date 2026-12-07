// POST /api/score - score jobs that came from somewhere else (e.g. LinkedIn / Naukri / Indeed alert emails
// read by n8n) with the same scoring as /api/jobs.
// Body: { role?: string, roles?: string[] (best match wins), skills?: string[], jobs: [{ title, company?, location?, description?, url?, source?, posted? }] }
import { scoreJob, type Job } from './jobs.js';
import { clientIp, limited, readBody } from './_llm.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (limited(clientIp(req), 30)) return res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
  const body = readBody(req);
  const roles: string[] = (Array.isArray(body.roles) && body.roles.length ? body.roles : [body.role || 'AI Engineer']).map((r: any) => String(r).slice(0, 80)).slice(0, 6);
  const skills: string[] = (Array.isArray(body.skills) ? body.skills : []).map(String).slice(0, 60);
  const input: any[] = Array.isArray(body.jobs) ? body.jobs.slice(0, 200) : [];
  const jobs = input
    .filter((j) => j && typeof j.title === 'string' && j.title.trim())
    .map((j, i) => {
      const job: Job = {
        id: String(j.id ?? `ext-${i}`),
        title: String(j.title).slice(0, 200),
        company: String(j.company ?? '').slice(0, 120),
        location: String(j.location ?? '').slice(0, 120),
        remote: /remote|work from home|wfh/i.test(`${j.location ?? ''} ${j.title}`),
        url: String(j.url ?? ''),
        description: String(j.description ?? '').slice(0, 4000),
        posted: j.posted ? String(j.posted) : undefined,
        source: String(j.source ?? 'external').slice(0, 40),
      };
      const s = roles.map((r) => scoreJob(job, r, skills)).sort((a, b) => b.titleFit - a.titleFit || b.score - a.score)[0];
      // alert emails carry little description, so also report a title-led score
      const alertScore = Math.round(100 * (0.7 * s.titleFit + 0.3 * Math.min(1, s.matched.length / 3)));
      return { ...job, score: s.score, alertScore, titleFit: Math.round(s.titleFit * 100) / 100, matched: s.matched, missing: s.missing };
    })
    .sort((a, b) => b.alertScore - a.alertScore);
  return res.status(200).json({ roles, count: jobs.length, jobs });
}
