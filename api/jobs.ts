// POST /api/jobs: fetch live jobs from free sources, score them against a profile.
// Body: { role: string, skills: string[], location: 'india'|'uae'|'remote'|'any', city?: string }
//
// Sources (all legal, official APIs):
//   Remotive   - no key needed (remote jobs)
//   Jobicy     - no key needed (remote jobs)
//   Arbeitnow  - no key needed (EU + remote)
//   Adzuna     - free key: ADZUNA_APP_ID + ADZUNA_APP_KEY (India, UK, US, ...)
//   Jooble     - free key: JOOBLE_API_KEY (60+ countries incl. UAE)
// We never scrape LinkedIn/Naukri/Indeed: their terms forbid it and they block bots.

import { findSkills } from './_skills.js';
import { limited, clientIp, readBody } from './_llm.js';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  remote: boolean;
  url: string;
  description: string;
  salary?: string;
  posted?: string;
  source: string;
}

const decode = (t: string) =>
  t
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&nbsp;/g, ' ').replace(/&ndash;|&mdash;/g, '-').replace(/&amp;/g, '&');
// decode first (some feeds double-encode their HTML), then drop tags
const strip = (html = '') => decode(decode(html)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// Skip postings that are not in English (several EU boards post in German/French/Dutch).
const NON_EN = /\b(und|der|die|das|wir|sie|mit|für|nous|vous|avec|pour|les|une|des|wij|zijn|voor|het)\b/gi;
const EN = /\b(the|and|you|with|for|our|will|are|your|we)\b/gi;
const isEnglish = (t: string) => (t.match(EN)?.length ?? 0) >= 1.5 * (t.match(NON_EN)?.length ?? 0);

// Generic words that say nothing about the field.
const GENERIC = new Set(['engineer', 'developer', 'senior', 'junior', 'lead', 'staff', 'principal', 'sr', 'jr', 'the', 'and', 'of', 'for', 'intern', 'specialist']);

const withTimeout = async (url: string, init: RequestInit = {}, ms = 8000) => {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal, headers: { 'user-agent': 'feros-job-finder/1.0', ...(init.headers || {}) } });
  } finally {
    clearTimeout(t);
  }
};

async function remotive(terms: string[]): Promise<Job[]> {
  const pages = await Promise.all(
    terms.map(async (q) => {
      const r = await withTimeout(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(q)}&limit=50`);
      if (!r.ok) throw new Error(`remotive ${r.status}`);
      return ((await r.json()).jobs ?? []) as any[];
    })
  );
  return pages.flat().map((j: any) => ({
    id: `remotive-${j.id}`,
    title: j.title,
    company: j.company_name,
    location: j.candidate_required_location || 'Remote',
    remote: true,
    url: j.url,
    description: strip(j.description).slice(0, 4000),
    salary: j.salary || undefined,
    posted: j.publication_date,
    source: 'Remotive',
  }));
}

async function arbeitnow(q: string): Promise<Job[]> {
  const r = await withTimeout('https://www.arbeitnow.com/api/job-board-api');
  if (!r.ok) throw new Error(`arbeitnow ${r.status}`);
  const d = await r.json();
  const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1 && !GENERIC.has(w));
  if (!words.length) words.push(q.toLowerCase());
  return (d.data ?? [])
    .filter((j: any) => {
      const t = `${j.title} ${(j.tags || []).join(' ')}`.toLowerCase();
      return words.some((w) => t.includes(w));
    })
    .map((j: any) => ({
      id: `arbeitnow-${j.slug}`,
      title: j.title,
      company: j.company_name,
      location: j.remote ? `Remote · ${j.location}` : j.location,
      remote: !!j.remote,
      url: j.url,
      description: strip(j.description).slice(0, 4000),
      posted: j.created_at ? new Date(j.created_at * 1000).toISOString() : undefined,
      source: 'Arbeitnow',
    }));
}

async function jobicy(terms: string[]): Promise<Job[]> {
  const pages = await Promise.all(
    terms.map(async (tag) => {
      const r = await withTimeout(`https://jobicy.com/api/v2/remote-jobs?count=50&tag=${encodeURIComponent(tag)}`);
      if (!r.ok) throw new Error(`jobicy ${r.status}`);
      return ((await r.json()).jobs ?? []) as any[];
    })
  );
  return pages.flat().map((j: any) => ({
    id: `jobicy-${j.id}`,
    title: strip(j.jobTitle),
    company: j.companyName,
    location: j.jobGeo || 'Remote',
    remote: true,
    url: j.url,
    description: strip(j.jobDescription || j.jobExcerpt).slice(0, 4000),
    salary: j.annualSalaryMin ? `${j.salaryCurrency || ''} ${j.annualSalaryMin}${j.annualSalaryMax ? `–${j.annualSalaryMax}` : ''}`.trim() : undefined,
    posted: j.pubDate,
    source: 'Jobicy',
  }));
}

/** Search terms for boards with weak search: the role itself plus its field. */
function searchTerms(role: string): string[] {
  const r = role.toLowerCase();
  const terms = [role];
  if (/\b(ai|ml|machine learning|llm|genai|artificial)\b/.test(r)) terms.push('machine learning', 'AI engineer');
  else if (/data scien/.test(r)) terms.push('data science', 'machine learning');
  else if (/analyst|analytics|bi\b/.test(r)) terms.push('data analyst');
  else if (/python/.test(r)) terms.push('python');
  return Array.from(new Set(terms.map((t) => t.toLowerCase()))).slice(0, 3);
}

const ADZUNA_COUNTRY: Record<string, string> = { india: 'in', any: 'in', remote: 'gb' };

async function adzuna(q: string, location: string, city?: string): Promise<Job[]> {
  const id = process.env.ADZUNA_APP_ID;
  const key = process.env.ADZUNA_APP_KEY;
  const country = ADZUNA_COUNTRY[location];
  if (!id || !key || !country) return [];
  const params = new URLSearchParams({
    app_id: id,
    app_key: key,
    results_per_page: '50',
    what: q,
    max_days_old: '45',
    'content-type': 'application/json',
  });
  if (city) params.set('where', city);
  const r = await withTimeout(`https://api.adzuna.com/v1/api/jobs/${country}/search/1?${params}`);
  if (!r.ok) throw new Error(`adzuna ${r.status}`);
  const d = await r.json();
  return (d.results ?? []).map((j: any) => ({
    id: `adzuna-${j.id}`,
    title: strip(j.title),
    company: j.company?.display_name ?? 'Unknown',
    location: j.location?.display_name ?? '',
    remote: /remote|work from home|wfh/i.test(`${j.title} ${j.description}`),
    url: j.redirect_url,
    description: strip(j.description).slice(0, 4000),
    salary: j.salary_min ? `${Math.round(j.salary_min).toLocaleString()}${j.salary_max ? `–${Math.round(j.salary_max).toLocaleString()}` : ''}` : undefined,
    posted: j.created,
    source: 'Adzuna',
  }));
}

const JOOBLE_LOCATION: Record<string, string> = { india: 'India', uae: 'United Arab Emirates', remote: 'Remote', any: '' };

async function jooble(q: string, location: string, city?: string): Promise<Job[]> {
  const key = process.env.JOOBLE_API_KEY;
  if (!key) return [];
  const r = await withTimeout(`https://jooble.org/api/${key}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ keywords: q, location: city || JOOBLE_LOCATION[location] || '', page: 1 }),
  });
  if (!r.ok) throw new Error(`jooble ${r.status}`);
  const d = await r.json();
  return (d.jobs ?? []).map((j: any) => ({
    id: `jooble-${j.id}`,
    title: strip(j.title),
    company: j.company || 'Unknown',
    location: j.location || '',
    remote: /remote/i.test(`${j.title} ${j.location} ${j.type}`),
    url: j.link,
    description: strip(j.snippet).slice(0, 2000),
    salary: j.salary || undefined,
    posted: j.updated,
    source: 'Jooble',
  }));
}

const LOCATION_WORDS: Record<string, RegExp> = {
  india: /india|bengaluru|bangalore|kochi|cochin|kozhikode|calicut|trivandrum|thiruvananthapuram|chennai|hyderabad|pune|mumbai|delhi|gurgaon|gurugram|noida|kolkata|ahmedabad|kerala|asia|apac|worldwide|anywhere|global/i,
  uae: /uae|united arab emirates|dubai|abu dhabi|sharjah|middle east|mena|gcc|worldwide|anywhere|global/i,
  remote: /./,
  any: /./,
};

function locationOk(job: Job, location: string) {
  if (location === 'any') return true;
  if (location === 'remote') return job.remote;
  return LOCATION_WORDS[location].test(job.location) || (job.remote && /worldwide|anywhere|global|asia|apac|emea|mena/i.test(job.location));
}

// Words that mean roughly the same role, so "AI Engineer" also matches "ML Engineer".
const ROLE_SYNONYMS: string[][] = [
  ['ai', 'ml', 'machine learning', 'artificial intelligence', 'llm', 'genai', 'generative ai', 'applied scientist'],
  ['data scientist', 'data science', 'ml scientist'],
  ['data analyst', 'analytics', 'bi analyst', 'business intelligence'],
  ['mlops', 'ml platform', 'ml infrastructure'],
];

function titleScore(role: string, title: string) {
  const r = role.toLowerCase();
  const t = title.toLowerCase();
  if (t.includes(r)) return 1;
  let hits = 0;
  let groups = 0;
  for (const group of ROLE_SYNONYMS) {
    if (group.some((w) => r.includes(w))) {
      groups++;
      if (group.some((w) => new RegExp(`\\b${w}\\b`).test(t))) hits++;
    }
  }
  const words = r.split(/\s+/).filter((w) => w.length > 1 && !GENERIC.has(w));
  const wordHits = words.length ? words.filter((w) => new RegExp(`\\b${w}\\b`).test(t)).length / words.length : 0;
  const domain = Math.max(groups ? hits / groups : 0, wordHits);
  const generic = /engineer|developer|scientist|analyst/.test(r) && /engineer|developer|scientist|analyst/.test(t) ? 1 : 0;
  return 0.85 * domain + 0.15 * generic;
}

function recency(posted?: string) {
  if (!posted) return 0.5;
  const days = (Date.now() - new Date(posted).getTime()) / 86_400_000;
  if (Number.isNaN(days)) return 0.5;
  return days <= 7 ? 1 : days <= 21 ? 0.75 : days <= 45 ? 0.5 : 0.2;
}

export function scoreJob(job: Job, role: string, skills: string[]) {
  const have = new Set(skills.map((s) => s.toLowerCase()));
  const needed = findSkills(`${job.title} ${job.description}`);
  const matched = needed.filter((s) => have.has(s.toLowerCase()));
  const missing = needed.filter((s) => !have.has(s.toLowerCase()));
  // at least 4 in the denominator, so matching 1 of 1 detected skill is not a 'perfect' fit
  const skillFit = needed.length ? matched.length / Math.min(Math.max(needed.length, 4), 10) : 0.15;
  const titleFit = titleScore(role, job.title);
  const score = Math.round(100 * (0.55 * Math.min(skillFit, 1) + 0.35 * titleFit + 0.1 * recency(job.posted)));
  return { score: Math.min(score, 99), matched, missing: missing.slice(0, 8), titleFit };
}

const cache = new Map<string, { at: number; jobs: Job[]; sources: Record<string, string> }>();

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST' && req.method !== 'GET') return res.status(405).json({ error: 'GET or POST only' });
  if (limited(clientIp(req), 30)) return res.status(429).json({ error: 'Too many searches. Please wait a few minutes.' });

  // GET /api/jobs?role=AI%20Engineer&location=india&skills=Python,SQL  (handy for sharing and testing)
  const body =
    req.method === 'GET'
      ? { role: req.query?.role, location: req.query?.location, city: req.query?.city, skills: String(req.query?.skills || '').split(',').filter(Boolean) }
      : readBody(req);
  const role = String(body.role || 'AI Engineer').slice(0, 80);
  const skills: string[] = (Array.isArray(body.skills) ? body.skills : []).map(String).slice(0, 60);
  const location = ['india', 'uae', 'remote', 'any'].includes(body.location) ? body.location : 'any';
  const city = body.city ? String(body.city).slice(0, 40) : undefined;

  const key = `${role}|${location}|${city ?? ''}`.toLowerCase();
  let entry = cache.get(key);
  if (!entry || Date.now() - entry.at > 15 * 60_000) {
    const sources: Record<string, string> = {};
    const terms = searchTerms(role);
    const runs: [string, Promise<Job[]>][] = [
      ['Remotive', remotive(terms)],
      ['Jobicy', jobicy(terms.map((t) => t.replace(/\s+/g, '-')))],
      ['Arbeitnow', arbeitnow(role)],
      ['Adzuna', adzuna(role, location, city)],
      ['Jooble', jooble(role, location, city)],
    ];
    const settled = await Promise.allSettled(runs.map(([, p]) => p));
    let jobs: Job[] = [];
    settled.forEach((s, i) => {
      const name = runs[i][0];
      if (s.status === 'fulfilled') {
        sources[name] = s.value.length ? `${s.value.length} jobs` : name === 'Adzuna' || name === 'Jooble' ? 'not connected' : '0 jobs';
        jobs = jobs.concat(s.value);
      } else {
        sources[name] = 'unavailable';
        console.error(name, s.reason);
      }
    });
    // de-duplicate the same role posted on several boards
    const seen = new Set<string>();
    jobs = jobs.filter((j) => {
      const k = `${j.title}|${j.company}`.toLowerCase().replace(/\W+/g, '');
      if (seen.has(k) || !j.url) return false;
      seen.add(k);
      return true;
    });
    entry = { at: Date.now(), jobs, sources };
    cache.set(key, entry);
  }

  const results = entry.jobs
    .filter((j) => locationOk(j, location) && isEnglish(`${j.title} ${j.description}`))
    .map((j) => ({ ...j, description: j.description.slice(0, 600), ...scoreJob(j, role, skills) }))
    // relevance gate: the job must be in the field (title) or share real skills
    .filter((j) => j.titleFit >= 0.4 || j.matched.length >= 3)
    .map(({ titleFit, ...j }) => j)
    .sort((a, b) => b.score - a.score)
    .slice(0, 40);

  return res.status(200).json({ role, location, total: entry.jobs.length, sources: entry.sources, jobs: results });
}
