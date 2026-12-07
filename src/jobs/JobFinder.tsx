import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, Upload, Sparkles, MapPin, Search, X, Plus, ExternalLink, Bookmark, BookmarkCheck,
  PenLine, Copy, Check, ShieldCheck, Loader2, Download, Briefcase, Filter,
} from 'lucide-react';
import { readResume } from './resume';
import { ROLE_PRESETS } from '../../api/_skills';

// ---------- types ----------
interface Profile {
  name?: string;
  headline?: string;
  roles: string[];
  skills: string[];
  years: number;
  summary?: string;
}
interface Job {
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
  score: number;
  matched: string[];
  missing: string[];
}
type Status = 'saved' | 'applied' | 'interview' | 'offer' | 'rejected';
interface Tracked { job: Job; status: Status; at: string }

const LOCATIONS = [
  { id: 'india', label: 'India' },
  { id: 'uae', label: 'UAE' },
  { id: 'remote', label: 'Remote' },
  { id: 'any', label: 'Anywhere' },
];

// A real sample so recruiters can try it in one click.
const SAMPLE: Profile = {
  name: 'Muhammad Feros',
  headline: 'AI/ML Engineer',
  roles: ['AI Engineer', 'Machine Learning Engineer', 'Data Scientist'],
  skills: ['Python', 'SQL', 'MySQL', 'LLM', 'RAG', 'Ollama', 'LLM Evaluation', 'Machine Learning', 'scikit-learn', 'XGBoost', 'LightGBM', 'pandas', 'NumPy', 'Clustering', 'Geospatial Analytics', 'TensorFlow', 'Computer Vision', 'Flask', 'Node.js', 'React', 'Git'],
  years: 1.5,
  summary: 'Builds LLM pipelines that turn unstructured service messages into tickets, and ML over 6.7M+ GPS records.',
};

// ---------- small storage helpers (per-visitor, optional) ----------
const store = {
  get<T>(k: string, fallback: T): T {
    try {
      const v = localStorage.getItem(k);
      return v ? (JSON.parse(v) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(k: string, v: unknown) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {
      /* private mode etc. */
    }
  },
};

const ago = (iso?: string) => {
  if (!iso) return '';
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (Number.isNaN(d)) return '';
  return d <= 0 ? 'today' : d === 1 ? '1 day ago' : d < 30 ? `${d} days ago` : `${Math.floor(d / 30)} mo ago`;
};

const scoreColour = (s: number) => (s >= 70 ? '#16a34a' : s >= 50 ? '#d97706' : '#9ca3af');

// ---------- UI atoms ----------
const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-paper-surface border-2 border-ink rounded-lg shadow-brutal ${className}`}>{children}</div>
);

const Step: React.FC<{ n: number; title: string; done?: boolean }> = ({ n, title, done }) => (
  <div className="flex items-center gap-3 mb-4">
    <span className={`w-8 h-8 rounded-full border-2 border-ink flex items-center justify-center font-mono text-sm font-bold ${done ? 'bg-crayon-mint' : 'bg-crayon-yellow'}`}>
      {done ? <Check className="w-4 h-4" /> : n}
    </span>
    <h2 className="font-sans text-xl font-black uppercase text-ink">{title}</h2>
  </div>
);

const ScoreRing: React.FC<{ score: number }> = ({ score }) => {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative w-14 h-14 shrink-0" title={`Match score ${score}/100`}>
      <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="#18151122" strokeWidth="5" />
        <motion.circle
          cx="28" cy="28" r={r} fill="none" stroke={scoreColour(score)} strokeWidth="5" strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - score / 100) }} transition={{ duration: 0.8 }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-sm font-bold text-ink">{score}</span>
    </div>
  );
};

// ---------- main ----------
export const JobFinder: React.FC = () => {
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [engine, setEngine] = useState('');
  const [role, setRole] = useState('AI Engineer');
  const [location, setLocation] = useState('india');
  const [city, setCity] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [sources, setSources] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<'' | 'reading' | 'profile' | 'jobs'>('');
  const [error, setError] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [sort, setSort] = useState<'score' | 'newest'>('score');
  const [tracked, setTracked] = useState<Record<string, Tracked>>(() => store.get('jf-tracker', {}));
  const [showTracker, setShowTracker] = useState(false);
  const [pitchFor, setPitchFor] = useState<Job | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => store.set('jf-tracker', tracked), [tracked]);

  const onFile = async (f?: File | null) => {
    if (!f) return;
    setError('');
    setBusy('reading');
    try {
      const text = await readResume(f);
      setResumeText(text);
      setFileName(f.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that file.');
    } finally {
      setBusy('');
    }
  };

  const analyse = async () => {
    setError('');
    setBusy('profile');
    try {
      const r = await fetch('/api/profile', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ resumeText }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Could not analyse the resume.');
      setProfile(d.profile);
      setEngine(d.engine);
      if (d.profile.roles?.[0]) setRole(d.profile.roles[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setBusy('');
    }
  };

  const useSample = () => {
    setProfile(SAMPLE);
    setEngine('sample');
    setRole(SAMPLE.roles[0]);
    setFileName('');
  };

  const search = async () => {
    if (!profile) return;
    setError('');
    setBusy('jobs');
    try {
      const r = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role, skills: profile.skills, location, city: city || undefined }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Job search failed.');
      setJobs(d.jobs);
      setSources(d.sources || {});
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setBusy('');
    }
  };

  const shown = useMemo(() => {
    if (!jobs) return [];
    let list = jobs.filter((j) => j.score >= minScore && (!remoteOnly || j.remote));
    if (sort === 'newest') list = [...list].sort((a, b) => new Date(b.posted || 0).getTime() - new Date(a.posted || 0).getTime());
    return list;
  }, [jobs, minScore, remoteOnly, sort]);

  // most common missing skills across the top matches = what to learn next
  const learnNext = useMemo(() => {
    const counts: Record<string, number> = {};
    (jobs || []).slice(0, 20).forEach((j) => j.missing.forEach((m) => (counts[m] = (counts[m] || 0) + 1)));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [jobs]);

  const toggleSave = (j: Job) =>
    setTracked((t) => {
      const next = { ...t };
      if (next[j.id]) delete next[j.id];
      else next[j.id] = { job: j, status: 'saved', at: new Date().toISOString() };
      return next;
    });

  const apply = (j: Job) => {
    window.open(j.url, '_blank', 'noopener,noreferrer');
    setTracked((t) => ({ ...t, [j.id]: { job: j, status: t[j.id]?.status === 'saved' || !t[j.id] ? 'applied' : t[j.id].status, at: new Date().toISOString() } }));
  };

  const exportCsv = () => {
    const rows = [['Title', 'Company', 'Location', 'Status', 'Score', 'Link', 'Date']].concat(
      Object.values(tracked).map((t) => [t.job.title, t.job.company, t.job.location, t.status, String(t.job.score), t.job.url, t.at.slice(0, 10)])
    );
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'job-applications.csv';
    a.click();
  };

  const roleOptions = Array.from(new Set([...(profile?.roles || []), ...ROLE_PRESETS]));
  const trackedCount = Object.keys(tracked).length;

  return (
    <div className="min-h-screen" style={{ backgroundImage: 'radial-gradient(circle, rgba(24,21,17,0.07) 1.5px, transparent 1.5px)', backgroundSize: '22px 22px' }}>
      {/* top bar */}
      <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur border-b-2 border-ink">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <a href="/#flagship" className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-ink hover:text-crayon-pink">
            <ArrowLeft className="w-4 h-4" /> Portfolio
          </a>
          <div className="font-sans font-black uppercase text-ink text-sm sm:text-base truncate">🎯 Job-Finder Agent</div>
          <button
            onClick={() => setShowTracker(true)}
            className="inline-flex items-center gap-1.5 bg-crayon-yellow border-2 border-ink rounded-sm px-2.5 py-1 font-mono text-[11px] font-bold uppercase shadow-brutal-sm"
          >
            <Briefcase className="w-3.5 h-3.5" /> <span className="hidden sm:inline">My applications</span> ({trackedCount})
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
        {/* hero */}
        <section className="text-center max-w-2xl mx-auto">
          <span className="font-handwriting text-2xl text-crayon-pink -rotate-1 inline-block">upload · match · apply</span>
          <h1 className="font-sans text-4xl sm:text-5xl font-black uppercase text-ink leading-none mt-1">Find jobs that fit your resume</h1>
          <p className="mt-3 font-clean text-ink-light">
            Live jobs from open job APIs, scored against your real skills, with what you match, what you&apos;re missing, and a tailored
            application note. Free.
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-ink/70 bg-paper-surface border border-ink/30 rounded-full px-3 py-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#16a34a]" /> Your resume is read in your browser and never stored.
          </div>
        </section>

        {/* step 1 */}
        <Card className="p-5 sm:p-7">
          <Step n={1} title="Your resume" done={!!profile} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                onFile(e.dataTransfer.files?.[0]);
              }}
              className="min-w-0 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-ink/50 rounded-lg p-6 cursor-pointer hover:bg-crayon-yellowLight/40 transition-colors text-center min-h-[160px]"
            >
              {busy === 'reading' ? <Loader2 className="w-8 h-8 animate-spin" /> : <Upload className="w-8 h-8 text-ink" />}
              <span className="font-sans font-bold text-ink break-all">{fileName || 'Drop your PDF here or click to upload'}</span>
              <span className="font-mono text-[11px] text-ink/60">PDF or .txt · max 8 MB</span>
              <input type="file" accept=".pdf,.txt,.md" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="…or paste your resume text here"
              className="min-w-0 min-h-[160px] w-full bg-paper border-2 border-ink rounded-lg p-3 font-clean text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-crayon-yellow"
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-3 items-center">
            <button
              onClick={analyse}
              disabled={resumeText.trim().length < 80 || !!busy}
              className="inline-flex items-center gap-2 bg-ink text-paper-surface border-2 border-ink rounded-sm px-4 py-2 font-mono text-xs font-bold uppercase shadow-brutal-sm disabled:opacity-40"
            >
              {busy === 'profile' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Analyse resume
            </button>
            <button onClick={useSample} className="font-mono text-xs font-bold uppercase underline text-ink/70 hover:text-ink">
              or try with Feros&apos;s profile
            </button>
          </div>
        </Card>

        {/* step 2 */}
        <AnimatePresence>
          {profile && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="p-5 sm:p-7">
                <Step n={2} title="Check your profile" done={!!jobs} />
                {profile.summary && <p className="font-clean text-sm text-ink-light mb-4">{profile.summary}</p>}
                <div className="grid md:grid-cols-3 gap-4">
                  <label className="block">
                    <span className="font-mono text-[11px] font-bold uppercase text-ink/60">Target role</span>
                    <input
                      list="roles"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="mt-1 w-full bg-paper border-2 border-ink rounded-sm px-3 py-2 font-clean text-sm"
                    />
                    <datalist id="roles">{roleOptions.map((r) => <option key={r} value={r} />)}</datalist>
                  </label>
                  <div>
                    <span className="font-mono text-[11px] font-bold uppercase text-ink/60">Where</span>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {LOCATIONS.map((l) => (
                        <button
                          key={l.id}
                          onClick={() => setLocation(l.id)}
                          className={`px-3 py-2 border-2 border-ink rounded-sm font-mono text-[11px] font-bold uppercase ${location === l.id ? 'bg-ink text-paper-surface' : 'bg-paper-surface'}`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="block">
                    <span className="font-mono text-[11px] font-bold uppercase text-ink/60">City (optional)</span>
                    <div className="mt-1 flex items-center gap-2 bg-paper border-2 border-ink rounded-sm px-3">
                      <MapPin className="w-4 h-4 text-ink/50" />
                      <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Bengaluru, Kochi, Dubai" className="w-full bg-transparent py-2 font-clean text-sm focus:outline-none" />
                    </div>
                  </label>
                </div>

                <div className="mt-5">
                  <span className="font-mono text-[11px] font-bold uppercase text-ink/60">
                    Skills ({profile.skills.length}) {engine === 'rules' && '· detected by keyword rules'}
                    {engine === 'llm' && '· extracted by AI'}
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {profile.skills.map((s) => (
                      <span key={s} className="inline-flex items-center gap-1 bg-crayon-mint/40 border border-ink rounded-full pl-2.5 pr-1 py-0.5 font-mono text-[11px] font-bold">
                        {s}
                        <button aria-label={`Remove ${s}`} onClick={() => setProfile({ ...profile, skills: profile.skills.filter((x) => x !== s) })} className="hover:text-crayon-pink">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const v = newSkill.trim();
                        if (v && !profile.skills.includes(v)) setProfile({ ...profile, skills: [...profile.skills, v] });
                        setNewSkill('');
                      }}
                      className="inline-flex items-center gap-1 border border-dashed border-ink/60 rounded-full pl-2.5 pr-1 py-0.5"
                    >
                      <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="add skill" className="w-20 bg-transparent font-mono text-[11px] focus:outline-none" />
                      <button aria-label="Add skill"><Plus className="w-3 h-3" /></button>
                    </form>
                  </div>
                </div>

                <button
                  onClick={search}
                  disabled={!!busy || !role.trim()}
                  className="mt-6 inline-flex items-center gap-2 bg-crayon-pink border-2 border-ink rounded-sm px-5 py-2.5 font-mono text-sm font-bold uppercase shadow-brutal disabled:opacity-40"
                >
                  {busy === 'jobs' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />} Find matching jobs
                </button>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div role="alert" className="bg-crayon-pink/30 border-2 border-ink rounded-sm px-4 py-3 font-clean text-sm text-ink">
            {error}
          </div>
        )}

        {/* step 3 */}
        {jobs && (
          <div ref={resultsRef} className="space-y-4 scroll-mt-20">
            <Step n={3} title={`${shown.length} matches`} />
            <div className="flex flex-wrap gap-2 font-mono text-[10px] font-bold uppercase">
              {Object.entries(sources).map(([k, v]) => (
                <span key={k} className="px-2 py-0.5 border border-ink/40 rounded-full bg-paper-surface">{k}: {v}</span>
              ))}
            </div>

            {learnNext.length > 0 && (
              <Card className="p-4">
                <div className="font-mono text-[11px] font-bold uppercase text-ink/60 mb-2">Learn next: most requested skills you don&apos;t list yet</div>
                <div className="flex flex-wrap gap-1.5">
                  {learnNext.map(([s, n]) => (
                    <span key={s} className="bg-crayon-yellow border border-ink rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold">
                      {s} · in {n} jobs
                    </span>
                  ))}
                </div>
              </Card>
            )}

            {/* filters */}
            <div className="flex flex-wrap items-center gap-4 bg-paper-surface border-2 border-ink rounded-sm px-4 py-2.5">
              <Filter className="w-4 h-4" />
              <label className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase">
                Min score {minScore}
                <input type="range" min={0} max={90} step={10} value={minScore} onChange={(e) => setMinScore(+e.target.value)} />
              </label>
              <label className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase">
                <input type="checkbox" checked={remoteOnly} onChange={(e) => setRemoteOnly(e.target.checked)} /> Remote only
              </label>
              <select value={sort} onChange={(e) => setSort(e.target.value as 'score' | 'newest')} className="bg-paper border border-ink rounded-sm px-2 py-1 font-mono text-[11px] font-bold uppercase">
                <option value="score">Best match</option>
                <option value="newest">Newest</option>
              </select>
            </div>

            {shown.length === 0 && (
              <Card className="p-6 text-center font-clean text-ink-light">
                No jobs match these filters. Try a broader role (e.g. &quot;Machine Learning&quot;), &quot;Anywhere&quot;, or a lower minimum score.
              </Card>
            )}

            <div className="space-y-4">
              {shown.map((j, i) => (
                <motion.article
                  key={j.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i, 10) * 0.03 }}
                  className="bg-paper-surface border-2 border-ink rounded-lg shadow-brutal-sm hover:shadow-brutal transition-shadow p-4 sm:p-5"
                >
                  <div className="flex gap-4">
                    <ScoreRing score={j.score} />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-sans text-lg font-black text-ink leading-tight">{j.title}</h3>
                      <div className="font-clean text-sm text-ink-light">
                        {j.company} · {j.location}
                        {j.salary && ` · ${j.salary}`}
                      </div>
                      <div className="font-mono text-[10px] text-ink/50 mt-0.5">
                        {j.source} {j.posted && `· ${ago(j.posted)}`} {j.remote && '· remote'}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {j.matched.map((s) => (
                      <span key={s} className="bg-crayon-mint/50 border border-ink/50 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold">✓ {s}</span>
                    ))}
                    {j.missing.map((s) => (
                      <span key={s} className="bg-crayon-pink/25 border border-ink/30 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold text-ink/70">+ {s}</span>
                    ))}
                  </div>
                  <p className="mt-3 font-clean text-sm text-ink-light line-clamp-3">{j.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button onClick={() => apply(j)} className="inline-flex items-center gap-1.5 bg-ink text-paper-surface border-2 border-ink rounded-sm px-3 py-1.5 font-mono text-[11px] font-bold uppercase">
                      Apply <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setPitchFor(j)} className="inline-flex items-center gap-1.5 bg-crayon-yellow border-2 border-ink rounded-sm px-3 py-1.5 font-mono text-[11px] font-bold uppercase">
                      <PenLine className="w-3.5 h-3.5" /> Write my note
                    </button>
                    <button onClick={() => toggleSave(j)} className="inline-flex items-center gap-1.5 bg-paper-surface border-2 border-ink rounded-sm px-3 py-1.5 font-mono text-[11px] font-bold uppercase">
                      {tracked[j.id] ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      {tracked[j.id] ? tracked[j.id].status : 'Save'}
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        )}

        <footer className="pt-6 pb-10 text-center font-mono text-[11px] text-ink/60 space-y-1">
          <div>Jobs from Remotive, Jobicy, Arbeitnow, Adzuna and Jooble official APIs. Scores are estimates; always read the full posting.</div>
          <div>
            Built by <a href="https://mhdferos.vercel.app/" className="underline">Muhammad Feros</a> ·{' '}
            <a href="https://github.com/Nseconds/job-finder-agent" target="_blank" rel="noopener noreferrer" className="underline">source code</a>
          </div>
        </footer>
      </main>

      <PitchModal job={pitchFor} profile={profile} onClose={() => setPitchFor(null)} />
      <Tracker
        open={showTracker}
        tracked={tracked}
        onClose={() => setShowTracker(false)}
        onStatus={(id, status) => setTracked((t) => ({ ...t, [id]: { ...t[id], status } }))}
        onRemove={(id) => setTracked((t) => { const n = { ...t }; delete n[id]; return n; })}
        onExport={exportCsv}
      />
    </div>
  );
};

// ---------- pitch modal ----------
const PitchModal: React.FC<{ job: Job | null; profile: Profile | null; onClose: () => void }> = ({ job, profile, onClose }) => {
  const [data, setData] = useState<{ note: string; tips: string[]; engine: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setData(null);
    setCopied(false);
    if (!job) return;
    fetch('/api/pitch', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ profile, job }) })
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData({ note: 'Could not write the note right now. Please try again.', tips: [], engine: 'error' }));
  }, [job, profile]);

  return (
    <AnimatePresence>
      {job && (
        <motion.div className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            initial={{ scale: 0.95, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[85vh] overflow-y-auto bg-paper-surface border-2 border-ink rounded-lg shadow-brutal-lg p-6"
            role="dialog"
            aria-label="Application note"
          >
            <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3"><X className="w-5 h-5" /></button>
            <div className="font-handwriting text-xl text-crayon-pink">your application note</div>
            <h3 className="font-sans text-xl font-black text-ink">{job.title} · {job.company}</h3>
            {!data ? (
              <div className="py-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>
            ) : (
              <>
                <pre className="mt-4 whitespace-pre-wrap font-clean text-sm text-ink bg-paper border border-ink/30 rounded p-4">{data.note}</pre>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(data.note).then(() => setCopied(true)).catch(() => {});
                    }}
                    className="inline-flex items-center gap-1.5 bg-ink text-paper-surface rounded-sm px-3 py-1.5 font-mono text-[11px] font-bold uppercase"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copied ? 'Copied' : 'Copy'}
                  </button>
                  <a href={job.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-crayon-yellow border-2 border-ink rounded-sm px-3 py-1.5 font-mono text-[11px] font-bold uppercase">
                    Open job <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                {data.tips?.length > 0 && (
                  <div className="mt-5">
                    <div className="font-mono text-[11px] font-bold uppercase text-ink/60 mb-1.5">To close the gaps</div>
                    <ul className="list-disc pl-5 space-y-1 font-clean text-sm text-ink-light">
                      {data.tips.map((t) => <li key={t}>{t}</li>)}
                    </ul>
                  </div>
                )}
                <div className="mt-4 font-mono text-[10px] text-ink/50">
                  {data.engine === 'llm' ? 'Written by AI from your profile. Edit before sending.' : 'Template note. Edit before sending.'}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ---------- tracker drawer ----------
const STATUSES: Status[] = ['saved', 'applied', 'interview', 'offer', 'rejected'];

const Tracker: React.FC<{
  open: boolean;
  tracked: Record<string, Tracked>;
  onClose: () => void;
  onStatus: (id: string, s: Status) => void;
  onRemove: (id: string) => void;
  onExport: () => void;
}> = ({ open, tracked, onClose, onStatus, onRemove, onExport }) => {
  const items = Object.entries(tracked).sort((a, b) => b[1].at.localeCompare(a[1].at));
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 bg-ink/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 top-0 h-full w-full sm:w-[420px] bg-paper-surface border-l-2 border-ink p-5 overflow-y-auto"
            aria-label="My applications"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-sans text-xl font-black uppercase">My applications</h2>
              <button onClick={onClose} aria-label="Close"><X className="w-5 h-5" /></button>
            </div>
            <p className="font-mono text-[10px] text-ink/60 mb-4">Saved only in this browser.</p>
            {items.length === 0 && <p className="font-clean text-sm text-ink-light">Nothing saved yet. Click Save or Apply on a job.</p>}
            <div className="space-y-3">
              {items.map(([id, t]) => (
                <div key={id} className="border-2 border-ink rounded-md p-3">
                  <a href={t.job.url} target="_blank" rel="noopener noreferrer" className="font-sans font-bold text-ink hover:underline">{t.job.title}</a>
                  <div className="font-clean text-xs text-ink-light">{t.job.company} · score {t.job.score}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <select value={t.status} onChange={(e) => onStatus(id, e.target.value as Status)} className="bg-paper border border-ink rounded-sm px-2 py-1 font-mono text-[11px] font-bold uppercase">
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={() => onRemove(id)} className="font-mono text-[10px] underline text-ink/60">remove</button>
                  </div>
                </div>
              ))}
            </div>
            {items.length > 0 && (
              <button onClick={onExport} className="mt-5 inline-flex items-center gap-1.5 bg-crayon-yellow border-2 border-ink rounded-sm px-3 py-1.5 font-mono text-[11px] font-bold uppercase">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
