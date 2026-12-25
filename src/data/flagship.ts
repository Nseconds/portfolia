// Flagship AI projects. status: 'live' = working on this site now,
// 'soon' = being built; the demo goes live here when it ships.
export type DemoKind = 'chat' | 'vision' | 'jobs' | 'youtube' | 'instagram' | 'map' | 'sql' | 'bench';

export interface Flagship {
  id: string;
  title: string;
  tagline: string;
  body: string;
  stack: string[];
  demo: DemoKind;
  status: 'live' | 'soon';
  tint: string;
  cta?: { label: string; action: string };
  repo?: string;
}

export const FLAGSHIP: Flagship[] = [
  {
    id: 'virtual-feros',
    title: 'Virtual Feros',
    tagline: 'An AI version of me that recruiters can interview',
    body: 'Answers only from my real profile, checks role fit against any job description, and says honestly when I am not the right fit.',
    stack: ['RAG', 'Gemini', 'Groq', 'Vercel Functions'],
    demo: 'chat',
    status: 'live',
    tint: '#FFF4D6',
    cta: { label: 'Try it now', action: 'chat' },
  },
  {
    id: 'job-finder',
    title: 'Job-Finder Agent',
    tagline: 'Upload a resume, get matched jobs with reasons',
    body: 'Reads a resume in the browser, pulls live jobs from 4 official job APIs, scores every match, shows missing skills, writes a tailored application note and tracks your applications.',
    stack: ['LLM', 'pdf.js', 'Job APIs', 'Vercel Functions'],
    demo: 'jobs',
    status: 'live',
    tint: '#E4EEFB',
    cta: { label: 'Try it now', action: '/jobs/' },
    repo: 'https://github.com/Nseconds/job-finder-agent',
  },
  {
    id: 'waiter-vision',
    title: 'Waiter Call Vision',
    tagline: 'CCTV alerts a free waiter when an order is not taken',
    body: 'Tells customers from staff on existing CCTV, times every table and alerts a free waiter of that section when an order is not taken within 5 minutes, with a Telegram accept button and escalation. A hand-raise classifier I trained on 6,881 labeled people (F1 0.66 vs 0.16 for a rule). Plus a Service Copilot: a LangGraph agent with RAG over Pinecone and tools over the CCTV events, served with FastAPI and Docker. The browser demo shows the hand-raise part.',
    stack: ['YOLOv8 Pose', 'LangGraph', 'Pinecone', 'FastAPI', 'Docker', 'n8n'],
    demo: 'vision',
    status: 'live',
    tint: '#E3F5DC',
    cta: { label: 'Try it now', action: '/waiter/' },
    repo: 'https://github.com/Nseconds/waiter-call-vision',
  },
  {
    id: 'youtube-agent',
    title: 'Trend-to-Shorts Agent',
    tagline: 'Gaming news Shorts, from trend to upload',
    body: 'Finds trending gaming topics (like GTA 6), writes an original script that separates facts from rumours, renders a 9:16 video with original graphics and voice, and uploads only after approval.',
    stack: ['YouTube API', 'LLM', 'TTS', 'FFmpeg'],
    demo: 'youtube',
    status: 'live',
    tint: '#FDE6EC',
    cta: { label: 'Try it now', action: '/shorts/' },
    repo: 'https://github.com/Nseconds/trend-to-shorts',
  },
  {
    id: 'instagram-agent',
    title: 'Instagram Content Agent',
    tagline: 'Trend research to published Reels',
    body: 'Researches trends, writes and renders 1080×1920 Reels, publishes through the official Instagram Graph API only after approval, and learns which hooks and posting times work best from each post’s insights.',
    stack: ['Instagram Graph API', 'Gemini', 'FFmpeg', 'n8n'],
    demo: 'instagram',
    status: 'soon',
    tint: '#EEE7FB',
    repo: 'https://github.com/Nseconds/instagram-content-agent',
  },
  {
    id: 'sql-agent',
    title: 'SQL Analyst Agent',
    tagline: 'Ask a database in plain English',
    body: 'Writes and self-corrects read-only SQL over a 99,441-order e-commerce database, behind a guard that blocks unsafe SQL, then picks a chart for the answer. 23 tests and a 25-question gold eval set.',
    stack: ['TypeScript', 'SQLite', 'Gemini', 'Evals'],
    demo: 'sql',
    status: 'soon',
    tint: '#FFF4D6',
    repo: 'https://github.com/Nseconds/sql-analyst-agent',
  },
  {
    id: 'bench',
    title: 'Manglish Extraction Benchmark',
    tagline: 'Which small LLM reads messy messages best?',
    body: '60 hand-labeled code-mixed English, Malayalam and Arabic business messages with 8 fields each, a scorer, a rule-based baseline and a leaderboard for small local LLMs on structured extraction.',
    stack: ['Python', 'Ollama', 'Gemini', 'Evals'],
    demo: 'bench',
    status: 'soon',
    tint: '#E3F5DC',
    repo: 'https://github.com/Nseconds/manglish-extraction-bench',
  },
];
