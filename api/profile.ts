// POST /api/profile: turn resume text into a structured profile.
// Uses a free LLM when a key is set; otherwise a rule-based extractor,
// so the Job-Finder still works with zero paid services.
// The resume is processed in memory only and never stored.

import { askLLM, parseJSON, llmAvailable, limited, clientIp, readBody } from './_llm.js';
import { findSkills, findYears, ROLE_PRESETS } from './_skills.js';

interface Profile {
  name?: string;
  headline?: string;
  roles: string[];
  skills: string[];
  years: number;
  location?: string;
  summary?: string;
}

const SYSTEM = `You extract a job-search profile from a resume. Reply with ONLY a JSON object:
{"name": string|null, "headline": string, "roles": string[] (2-4 job titles this person should search for, most suitable first),
 "skills": string[] (max 30, concrete tools and techniques actually present in the resume),
 "years": number (total professional experience in years, internships count as 0.25 each, 0 if fresher),
 "location": string|null, "summary": string (2 sentences, third person)}
Never invent skills or experience that are not in the resume.`;

function guessRoles(skills: string[]): string[] {
  const s = new Set(skills);
  const roles: string[] = [];
  if (s.has('LLM') || s.has('RAG') || s.has('AI Agents')) roles.push('AI Engineer');
  if (s.has('Machine Learning') || s.has('scikit-learn') || s.has('XGBoost')) roles.push('Machine Learning Engineer');
  if (s.has('pandas') || s.has('Statistics')) roles.push('Data Scientist');
  if (s.has('Power BI') || s.has('Tableau') || s.has('Excel')) roles.push('Data Analyst');
  if (s.has('Python') && roles.length === 0) roles.push('Python Developer');
  return roles.length ? roles.slice(0, 3) : [ROLE_PRESETS[0]];
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (limited(clientIp(req), 20)) return res.status(429).json({ error: 'Too many uploads. Please wait a few minutes.' });

  const text = String(readBody(req).resumeText || '').slice(0, 20000);
  if (text.trim().length < 80) return res.status(400).json({ error: 'The resume text is too short. Paste more of it, or upload a text-based PDF.' });

  const ruleSkills = findSkills(text);
  let profile: Profile | null = null;
  let engine = 'rules';

  if (llmAvailable()) {
    const out = parseJSON<Profile>(await askLLM(SYSTEM, text, true));
    if (out && Array.isArray(out.skills)) {
      // merge LLM skills with dictionary matches, so nothing obvious is missed
      const merged = Array.from(new Set([...out.skills.map(String), ...ruleSkills])).slice(0, 40);
      profile = { ...out, skills: merged, roles: (out.roles || []).slice(0, 4), years: Number(out.years) || 0 };
      engine = 'llm';
    }
  }

  if (!profile) {
    profile = {
      roles: guessRoles(ruleSkills),
      skills: ruleSkills,
      years: findYears(text),
      summary: undefined,
    };
  }

  return res.status(200).json({ profile, engine });
}
