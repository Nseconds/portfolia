// POST /api/pitch: a tailored application note + a learning plan for the gaps.
// Body: { profile: {name?, skills[], years, summary?}, job: {title, company, description, matched[], missing[]} }
// Free LLM when available; otherwise a solid template, so it always returns something useful.

import { askLLM, parseJSON, limited, clientIp, readBody } from './_llm.js';

interface Pitch {
  note: string;
  tips: string[];
}

const SYSTEM = `You help a job seeker apply. Reply with ONLY JSON: {"note": string, "tips": string[]}.
"note": a 110-150 word application message in first person for this exact job. Mention 2-3 MATCHED skills with concrete
evidence from the profile summary when available. Honest: never claim missing skills; if relevant say they are learning them.
Plain, warm, professional English. No placeholders like [Company] - use the real company name.
"tips": 3 short, specific actions to close the MISSING skills for this job (a mini-project or resource type, 1 line each).`;

const LEARN: Record<string, string> = {
  AWS: 'Deploy one of your ML models on AWS (Lambda or SageMaker free tier) and add it to GitHub.',
  Docker: 'Containerise an existing project with a Dockerfile and docker compose; mention it in your README.',
  Kubernetes: 'Run your Docker image on a local Kubernetes cluster (kind or minikube) and document the steps.',
  LangChain: 'Rebuild a small RAG chatbot with LangChain and compare it with your current version.',
  LangGraph: 'Build a 3-step LangGraph agent with a human approval step.',
  PostgreSQL: 'Move one MySQL project to PostgreSQL and use pgvector for semantic search.',
  'Vector Databases': 'Add a vector store (pgvector, Qdrant or Chroma) to a RAG demo and measure retrieval quality.',
  MLOps: 'Track experiments with MLflow and add a GitHub Actions workflow that tests and deploys your model.',
  'CI/CD': 'Add a GitHub Actions workflow that runs tests and lints on every push.',
  PyTorch: 'Re-implement a small classifier in PyTorch and publish the notebook.',
  'Power BI': 'Build one Power BI dashboard from a public dataset and publish screenshots plus the .pbix file.',
  Tableau: 'Publish one Tableau Public story with 3-4 charts on a dataset you care about.',
  Spark: 'Process a large public dataset with PySpark on Databricks Community Edition.',
};

function template(profile: any, job: any): Pitch {
  const matched: string[] = (job.matched || []).slice(0, 3);
  const missing: string[] = job.missing || [];
  const name = profile?.name ? `I'm ${profile.name}, ` : "I'm ";
  const years = profile?.years ? `${profile.years}+ years of hands-on experience` : 'hands-on project experience';
  const note =
    `Hello ${job.company} team,\n\n${name}applying for the ${job.title} role. I bring ${years}` +
    (matched.length ? ` with ${matched.join(', ')}` : '') +
    `, and I enjoy turning messy real-world data into working products.` +
    (profile?.summary ? ` ${profile.summary}` : '') +
    (missing.length ? ` I'm actively building my skills in ${missing.slice(0, 2).join(' and ')} as well.` : '') +
    `\n\nI'd love to talk about how I can contribute. Thank you for your time.`;
  const tips = missing.slice(0, 3).map((m) => LEARN[m] || `Build a small public project that uses ${m} and link it on your resume.`);
  return { note, tips: tips.length ? tips : ['Tailor your resume bullets to this job description.', 'Add a live demo link for your best project.', 'Prepare a 2-minute story about a problem you solved end to end.'] };
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (limited(clientIp(req), 30)) return res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
  const { profile, job } = readBody(req);
  if (!job?.title) return res.status(400).json({ error: 'Missing job.' });

  const user = JSON.stringify({
    profile: { name: profile?.name, years: profile?.years, skills: (profile?.skills || []).slice(0, 30), summary: profile?.summary },
    job: { title: job.title, company: job.company, description: String(job.description || '').slice(0, 2500), matched: job.matched, missing: job.missing },
  });
  const out = parseJSON<Pitch>(await askLLM(SYSTEM, user, true));
  if (out?.note) return res.status(200).json({ ...out, engine: 'llm' });
  return res.status(200).json({ ...template(profile, job), engine: 'template' });
}
