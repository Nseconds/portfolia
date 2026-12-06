import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Github, Loader2, Pause, Play, ShieldCheck, Sparkles, Wand2 } from 'lucide-react';

interface Beat { text: string; caption: string }
interface Script { title: string; hook: string; beats: Beat[]; cta: string; hashtags: string[]; by?: string }

const TRENDS = [
  'GTA 6 release date and what is confirmed so far',
  'GTA 6 Vice City map size compared to GTA 5',
  'GTA 6 trailer details most fans missed',
  'Lucia and Jason: what we know about the GTA 6 protagonists',
];
const PALETTES: [string, string][] = [['#ff5fa2', '#ffa600'], ['#00c2ff', '#8c52ff'], ['#ff3d71', '#4f1787'], ['#20e3b2', '#2980fe']];
const REPO = 'https://github.com/Nseconds/portfolia/tree/main/projects/trend-to-shorts';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

/** Same original "city at sunset" frame the Python renderer makes, at 1/4 scale. */
function drawFrame(c: HTMLCanvasElement, i: number, n: number, caption: string, sub: string, pal: [string, string]) {
  const W = 270, H = 480, ctx = c.getContext('2d')!;
  c.width = W; c.height = H;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,230,120,0.65)';
  ctx.beginPath(); ctx.arc(W / 2, 157, 82, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.45; ctx.fillStyle = pal[1];
  for (let k = 0; k < 9; k++) ctx.fillRect(0, 140 + k * 11.5, W, 3.5);
  ctx.globalAlpha = 1;
  let x = 0, seed = i * 9301 + 49297;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  ctx.fillStyle = 'rgba(20,12,40,0.92)';
  while (x < W) { const bw = 15 + rnd() * 20, bh = 45 + rnd() * 85; ctx.fillRect(x, 275 - bh, bw, bh); x += bw + 1 + rnd() * 3; }
  ctx.fillStyle = '#100a20'; ctx.fillRect(0, 275, W, H);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(15, 290, W - 30, 160, 10); ctx.fill();
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0a0a14'; ctx.lineJoin = 'round';
  const cap = caption.toUpperCase();
  const size = cap.length <= 32 ? 21 : cap.length <= 60 ? 16 : 13;
  ctx.font = `900 ${size}px "Plus Jakarta Sans", sans-serif`; ctx.lineWidth = 3;
  let y = 312;
  for (const l of wrap(ctx, cap, W - 50)) { ctx.strokeText(l, W / 2, y); ctx.fillText(l, W / 2, y); y += size * 1.2; }
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif'; ctx.fillStyle = '#ececf5';
  for (const l of wrap(ctx, sub, W - 50).slice(0, 6)) { y += 2; ctx.fillText(l, W / 2, y + 6); y += 13; }
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(15, 30, W - 30, 3);
  ctx.fillStyle = '#fff'; ctx.fillRect(15, 30, ((W - 30) * (i + 1)) / n, 3);
  ctx.textAlign = 'left'; ctx.font = '800 8.5px "Plus Jakarta Sans", sans-serif'; ctx.fillText('ORIGINAL COMMENTARY', 15, 46);
}

function Frame(props: { i: number; n: number; caption: string; sub: string; pal: [string, string]; active?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) drawFrame(ref.current, props.i, props.n, props.caption, props.sub, props.pal); }, [props.i, props.n, props.caption, props.sub, props.pal]);
  return <canvas ref={ref} className={`w-full aspect-[9/16] rounded-md border-2 ${props.active ? 'border-crayon-pink ring-4 ring-crayon-pink/40' : 'border-ink'}`} />;
}

export function TrendShorts() {
  const [topic, setTopic] = useState(TRENDS[0]);
  const [script, setScript] = useState<Script | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [playing, setPlaying] = useState(-1);
  const stopRef = useRef(false);

  const lines = script ? [{ text: script.hook, caption: script.title }, ...script.beats, { text: script.cta, caption: 'Follow for more' }] : [];
  const pal = PALETTES[[...topic].reduce((a, ch) => a + ch.charCodeAt(0), 0) % PALETTES.length];

  async function generate() {
    setBusy(true); setErr(''); stop();
    try {
      const r = await fetch('/api/shorts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Failed');
      setScript(j);
    } catch (e: any) { setErr(e.message || 'Something went wrong'); }
    setBusy(false);
  }

  function stop() { stopRef.current = true; window.speechSynthesis?.cancel(); setPlaying(-1); }

  async function play() {
    if (!lines.length) return;
    stopRef.current = false;
    for (let i = 0; i < lines.length && !stopRef.current; i++) {
      setPlaying(i);
      await new Promise<void>((done) => {
        if (!('speechSynthesis' in window)) return setTimeout(done, 2500);
        const u = new SpeechSynthesisUtterance(lines[i].text);
        u.rate = 1.05; u.onend = () => done(); u.onerror = () => done();
        window.speechSynthesis.speak(u);
      });
    }
    setPlaying(-1);
  }

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  return (
    <div className="min-h-screen" style={{ backgroundImage: 'radial-gradient(circle, rgba(24,21,17,0.07) 1.5px, transparent 1.5px)', backgroundSize: '22px 22px' }}>
      <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur border-b-2 border-ink">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <a href="/#flagship" className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-ink hover:text-crayon-pink"><ArrowLeft className="w-4 h-4" /> Portfolio</a>
          <div className="font-sans font-black uppercase text-ink text-sm sm:text-base">🎬 Trend-to-Shorts</div>
          <a href={REPO} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-ink/70 hover:text-ink"><Github className="w-4 h-4" /> <span className="hidden sm:inline">Code</span></a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <section className="text-center max-w-2xl mx-auto">
          <span className="font-handwriting text-2xl text-crayon-pink -rotate-1 inline-block">trend in · original short out</span>
          <h1 className="font-sans text-4xl sm:text-5xl font-black uppercase text-ink leading-none mt-1">Turn a trend into a Short</h1>
          <p className="mt-3 font-clean text-ink-light">
            The agent picks what gamers are talking about, writes an original script that separates confirmed facts from rumours,
            and renders a 9:16 video. Nothing is uploaded until a human approves it. Try the script and storyboard step here.
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-ink/70 bg-paper-surface border border-ink/30 rounded-full px-3 py-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#16a34a]" /> No re-uploads. Original script, graphics and voice only.
          </div>
        </section>

        <div className="bg-paper-surface border-2 border-ink rounded-lg shadow-brutal p-4 space-y-3">
          <div className="font-mono text-[11px] font-bold uppercase text-ink/70 flex items-center gap-1.5"><Sparkles className="w-4 h-4" /> Trending topics (sample)</div>
          <div className="flex flex-wrap gap-2">
            {TRENDS.map((t) => (
              <button key={t} onClick={() => setTopic(t)} className={`text-left border-2 border-ink rounded-sm px-2.5 py-1.5 font-clean text-xs ${topic === t ? 'bg-crayon-yellow' : 'bg-paper hover:bg-crayon-yellow/40'}`}>{t}</button>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={140} className="flex-1 min-w-0 border-2 border-ink rounded-sm px-3 py-2 font-clean text-sm bg-paper" placeholder="Or type any gaming topic" />
            <button onClick={generate} disabled={busy || topic.trim().length < 3} className="inline-flex items-center justify-center gap-1.5 bg-ink text-paper-surface border-2 border-ink rounded-sm px-4 py-2 font-mono text-[11px] font-bold uppercase disabled:opacity-50">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />} Write the short
            </button>
          </div>
          {err && <p className="font-mono text-xs text-crayon-pink">{err}</p>}
        </div>

        {script && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-sans text-xl font-black text-ink break-words">{script.title}</h2>
                <p className="font-mono text-[11px] text-ink/60">{lines.length} scenes · about {Math.round(lines.reduce((a, l) => a + l.text.split(' ').length, 0) / 2.6)} s · {script.by === 'ai' ? 'AI-written' : 'template script (AI key not set yet)'} · {script.hashtags?.join(' ')}</p>
              </div>
              <button onClick={playing >= 0 ? stop : play} className="inline-flex items-center gap-1.5 bg-crayon-pink text-white border-2 border-ink rounded-sm px-4 py-2 font-mono text-[11px] font-bold uppercase shadow-brutal">
                {playing >= 0 ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />} {playing >= 0 ? 'Stop' : 'Play with voice'}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {lines.map((l, i) => (
                <div key={i} className="space-y-1.5">
                  <Frame i={i} n={lines.length} caption={l.caption} sub={l.text} pal={pal} active={playing === i} />
                  <p className="font-clean text-[11px] text-ink-light leading-snug">{l.text}</p>
                </div>
              ))}
            </div>
          </>
        )}

        <section className="grid md:grid-cols-3 gap-4">
          {[
            ['1 · Find', 'YouTube Data API and Reddit show what is trending in the last 72 hours. Trends only choose the topic.'],
            ['2 · Write & render', 'A free LLM chain (Gemini → Groq → Claude) writes the script. Pillow draws original frames, TTS adds voice, ffmpeg renders 1080×1920.'],
            ['3 · Human approves', 'The video waits in a review folder. One command uploads it as private, marked as AI-generated, and only then can it go public.'],
          ].map(([h, p]) => (
            <div key={h} className="bg-paper-surface border-2 border-ink rounded-lg p-4">
              <div className="font-sans font-black uppercase text-ink">{h}</div>
              <p className="font-clean text-sm text-ink-light mt-1">{p}</p>
            </div>
          ))}
        </section>
        <footer className="text-center font-mono text-[11px] text-ink/60 pb-6">
          Python agent and full pipeline: <a className="underline" href={REPO} target="_blank" rel="noreferrer">projects/trend-to-shorts</a> · built by Muhammad Feros
        </footer>
      </main>
    </div>
  );
}
