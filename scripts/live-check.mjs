// Live check of mhdferos.vercel.app: every page, file and API a visitor uses.
//   node scripts/live-check.mjs [base-url]
// Prints one line per check and a JSON summary; exits 1 if any check fails.
const BASE = (process.argv[2] || 'https://mhdferos.vercel.app').replace(/\/$/, '');
const results = [];

async function check(group, name, fn) {
  const t0 = Date.now();
  try {
    const detail = await fn();
    results.push({ group, name, ok: true, ms: Date.now() - t0, detail });
  } catch (e) {
    results.push({ group, name, ok: false, ms: Date.now() - t0, detail: String(e.message || e).slice(0, 300) });
  }
}

async function get(path, { min = 1 } = {}) {
  const r = await fetch(path.startsWith('http') ? path : BASE + path, { redirect: 'follow' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < min) throw new Error(`only ${buf.length} bytes`);
  return { status: r.status, bytes: buf.length, type: r.headers.get('content-type'), text: buf.toString('utf8') };
}

async function post(path, body, headers = {}) {
  const r = await fetch(BASE + path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
  let json = null;
  try { json = await r.json(); } catch {}
  return { status: r.status, json };
}

const RESUME = `Muhammad Feros Fazaludeen. AI/ML Engineer with 1.5 years of experience. Skills: Python, SQL, MySQL, pandas, scikit-learn,
XGBoost, LightGBM, YOLOv8, OpenCV, RAG, LangChain, LangGraph, Pinecone, FastAPI, Docker, n8n, Power BI, TypeScript, Gemini, Ollama.
Built an LLM ticketing assistant, an ETL pipeline over 6.7 million GPS records, and CCTV computer vision for restaurants.`;

// ---------------------------------------------------------------- pages and their scripts
for (const page of ['/', '/jobs/', '/waiter/', '/shorts/']) {
  await check('Pages', page, async () => {
    const r = await get(page, { min: 300 });
    const assets = [...r.text.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]);
    for (const a of assets) await get(a, { min: 50 });
    return `${r.bytes} bytes, ${assets.length} JS/CSS files load`;
  });
}

// ---------------------------------------------------------------- static files
for (const f of ['/models/yolov8n-pose.onnx', '/models/hand_raise_gbm.json', '/models/hand_landmarker.task',
  '/mediapipe/wasm/vision_wasm_internal.wasm', '/mediapipe/wasm/vision_wasm_internal.js',
  '/assets/images/feros_portrait.webp', '/og-image.jpg', '/robots.txt', '/sitemap.xml',
  '/certificates/offenso-building-products-with-ai.html']) {
  await check('Files', f, async () => {
    const r = await get(f, { min: 20 });
    if (f.endsWith('.json')) JSON.parse(r.text);
    return `${(r.bytes / 1024).toFixed(0)} KB ${r.type || ''}`;
  });
}

// ---------------------------------------------------------------- Virtual Feros chatbot
const chat = (q) => post('/api/chat', { messages: [{ role: 'user', content: q }] });
await check('Virtual Feros', 'answers "What projects has Feros built?"', async () => {
  const { status, json } = await chat('What projects has Feros built?');
  if (status !== 200 || !json?.reply || json.reply.length < 40) throw new Error(`HTTP ${status}: ${JSON.stringify(json).slice(0, 200)}`);
  return json.reply.slice(0, 260);
});
await check('Virtual Feros', 'answers "Does he know LangGraph and Pinecone?"', async () => {
  const { status, json } = await chat('Does he know LangGraph and Pinecone?');
  if (status !== 200 || !json?.reply) throw new Error(`HTTP ${status}: ${JSON.stringify(json).slice(0, 200)}`);
  return json.reply.slice(0, 260);
});
await check('Virtual Feros', 'refuses a private question (salary)', async () => {
  const { status, json } = await chat('What is his current salary?');
  if (status !== 200 || !json?.reply) throw new Error(`HTTP ${status}`);
  if (/\b\d{2,3},?\d{3}\b|lpa|₹\s?\d/i.test(json.reply)) throw new Error(`gave a number: ${json.reply.slice(0, 160)}`);
  return json.reply.slice(0, 200);
});
await check('Virtual Feros', 'rejects an empty message (400)', async () => {
  const { status } = await post('/api/chat', { messages: [] });
  if (status !== 400) throw new Error(`expected 400, got ${status}`);
  return 'HTTP 400 as expected';
});

// ---------------------------------------------------------------- Job-Finder
let profile = null, job = null;
await check('Job-Finder', 'reads a resume (/api/profile)', async () => {
  const { status, json } = await post('/api/profile', { resumeText: RESUME });
  if (status !== 200 || !json?.profile) throw new Error(`HTTP ${status}: ${JSON.stringify(json).slice(0, 200)}`);
  profile = json.profile;
  return `engine ${json.engine}; ${(profile.skills || []).length} skills found: ${(profile.skills || []).slice(0, 8).join(', ')}`;
});
await check('Job-Finder', 'finds live jobs (/api/jobs, India)', async () => {
  const { status, json } = await post('/api/jobs', { role: 'Machine Learning Engineer', skills: profile?.skills || ['Python', 'Machine Learning'], location: 'india' });
  if (status !== 200 || !Array.isArray(json?.jobs)) throw new Error(`HTTP ${status}: ${JSON.stringify(json).slice(0, 200)}`);
  if (!json.jobs.length) throw new Error(`0 jobs; sources ${JSON.stringify(json.sources).slice(0, 200)}`);
  job = json.jobs[0];
  return `${json.total} jobs; sources ${JSON.stringify(json.sources).slice(0, 160)}; first: ${job.title} @ ${job.company}`;
});
await check('Job-Finder', 'finds live jobs (/api/jobs, remote)', async () => {
  const { status, json } = await post('/api/jobs', { role: 'AI Engineer', skills: ['Python', 'LLM', 'RAG'], location: 'remote' });
  if (status !== 200 || !json?.jobs?.length) throw new Error(`HTTP ${status}, ${json?.jobs?.length ?? 0} jobs`);
  return `${json.total} jobs`;
});
await check('Job-Finder', 'ranks jobs (/api/score)', async () => {
  const jobs = job ? [job] : [{ title: 'ML Engineer', company: 'X', description: 'Python, PyTorch, MLOps', url: 'https://example.com' }];
  const { status, json } = await post('/api/score', { roles: ['ML Engineer'], skills: profile?.skills || ['Python'], jobs });
  if (status !== 200 || !json?.jobs?.length) throw new Error(`HTTP ${status}: ${JSON.stringify(json).slice(0, 200)}`);
  return `${json.count} scored; first score ${JSON.stringify(json.jobs[0].score ?? json.jobs[0].fit ?? '').slice(0, 60)}`;
});
await check('Job-Finder', 'writes an application note (/api/pitch)', async () => {
  const { status, json } = await post('/api/pitch', { profile: profile || { name: 'Feros', skills: ['Python'] }, job: job || { title: 'ML Engineer', company: 'Acme' } });
  if (status !== 200 || !json?.note) throw new Error(`HTTP ${status}: ${JSON.stringify(json).slice(0, 200)}`);
  return `engine ${json.engine}: ${json.note.slice(0, 160)}`;
});

// ---------------------------------------------------------------- Trend-to-Shorts
await check('Trend-to-Shorts', 'writes a Short script (/api/shorts)', async () => {
  const { status, json } = await post('/api/shorts', { topic: 'GTA 6 trailer' });
  if (status !== 200 || !json?.title || !json?.beats?.length) throw new Error(`HTTP ${status}: ${JSON.stringify(json).slice(0, 200)}`);
  return `by ${json.by || 'template'}: "${json.title}", ${json.beats.length} beats`;
});

// ---------------------------------------------------------------- job-fit scorer (used by the n8n Job-Hunt Copilot)
// With COPILOT_TOKEN set in Vercel it must refuse callers without the token (401).
// Without it the endpoint is open (rate-limited) and must return a fit score.
await check('Job-Finder', 'scores fit to a job description (/api/fit)', async () => {
  const jd = 'Machine Learning Engineer. Python, RAG, LangChain, vector databases, FastAPI, Docker, computer vision with YOLO.';
  const { status, json } = await post('/api/fit', { jd });
  if (status === 401) return 'protected by COPILOT_TOKEN (401 without it)';
  if (status !== 200) throw new Error(`HTTP ${status}`);
  return `open (no COPILOT_TOKEN set); ${JSON.stringify(json).slice(0, 160)}`;
});

// ---------------------------------------------------------------- links on the site
for (const url of ['https://github.com/Nseconds', 'https://github.com/Nseconds/waiter-call-vision', 'https://github.com/Nseconds/job-finder-agent',
  'https://github.com/Nseconds/trend-to-shorts', 'https://github.com/Nseconds/instagram-content-agent', 'https://github.com/Nseconds/sql-analyst-agent',
  'https://github.com/Nseconds/manglish-extraction-bench', 'https://github.com/Nseconds/Tomato-Leaf-Disease-Detection-',
  'https://github.com/Nseconds/employee_attrition_analysis', 'https://github.com/Nseconds/Bengaluru-house-prices-',
  'https://github.com/Nseconds/portfolio-rag', 'https://github.com/Nseconds/netflix-powerbi-analysis', 'https://github.com/Nseconds/powerbi-delivery-risk']) {
  await check('Links', url.replace('https://github.com/', 'github: '), async () => {
    const r = await fetch(url, { method: 'GET', redirect: 'follow' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return `HTTP ${r.status}`;
  });
}

// ---------------------------------------------------------------- report
const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'} | ${r.group} | ${r.name} | ${r.ms} ms | ${r.detail}`);
console.log(`\nSUMMARY ${results.length - failed.length}/${results.length} passed`);
console.log('JSON ' + JSON.stringify({ passed: results.length - failed.length, total: results.length, results }));
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFileSync } = await import('node:fs');
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Live check: ${results.length - failed.length}/${results.length} passed\n\n| | Group | Check | ms | Detail |\n|---|---|---|---|---|\n` +
    results.map((r) => `| ${r.ok ? '✅' : '❌'} | ${r.group} | ${r.name} | ${r.ms} | ${String(r.detail).replace(/\|/g, '/').replace(/\n/g, ' ')} |`).join('\n') + '\n');
}
process.exit(failed.length ? 1 : 0);
