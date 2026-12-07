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
    tagline: 'CCTV spots tables waiting for service',
    body: 'YOLO pose plus a hand-raise classifier I trained on 6,881 labeled people from real CCTV (F1 0.66, up from 0.16 for a hand-written rule). Flags raised hands and long waits per table on a kitchen screen. Runs in your browser, plus a Python CCTV app with tracking and n8n alerts.',
    stack: ['YOLOv8 Pose', 'ONNX Web', 'OpenCV', 'Webhooks'],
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
    body: 'Researches trends, drafts and edits Reels with AI, publishes through the official Instagram API and learns from each post’s performance.',
    stack: ['Instagram API', 'LLM', 'AI video', 'n8n'],
    demo: 'instagram',
    status: 'soon',
    tint: '#EEE7FB',
  },
  {
    id: 'fleetsense',
    title: 'FleetSense MCP',
    tagline: '“Where will vehicle 12 be at 9am?”',
    body: 'An MCP server over synthetic GPS data: any AI assistant can ask about stopping hubs and predicted vehicle presence.',
    stack: ['MCP', 'LightGBM', 'DBSCAN', 'Leaflet'],
    demo: 'map',
    status: 'soon',
    tint: '#E4EEFB',
  },
  {
    id: 'sql-agent',
    title: 'SQL Analyst Agent',
    tagline: 'Ask a database in plain English',
    body: 'Plans, writes and self-corrects read-only SQL with guardrails, then explains the answer with a chart.',
    stack: ['LangGraph', 'PostgreSQL', 'FastAPI'],
    demo: 'sql',
    status: 'soon',
    tint: '#FFF4D6',
  },
  {
    id: 'bench',
    title: 'Manglish Extraction Benchmark',
    tagline: 'Which small LLM reads messy messages best?',
    body: 'An open dataset of code-mixed English, Malayalam and Arabic business messages, with a leaderboard of local LLMs on structured extraction.',
    stack: ['Ollama', 'Evals', 'Hugging Face', 'Python'],
    demo: 'bench',
    status: 'soon',
    tint: '#E3F5DC',
  },
];
