import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Send, X, Sparkles } from 'lucide-react';
import portrait from '../assets/images/feros_portrait.webp';

type Source = { n: number; repo: string; path: string; heading: string; url: string };
type Msg = { role: 'user' | 'assistant'; content: string; sources?: Source[] };

const SUGGESTIONS = [
  'What did Feros build at Synosys?',
  'How does SynoHub work?',
  'What ML has he done with GPS data?',
  'Is he open to new roles?',
  'Paste a job description: is he a fit?',
];

const GREETING: Msg = {
  role: 'assistant',
  content:
    "Hi! I'm Virtual Feros, an AI assistant. I answer only from Feros's real profile and project docs, and I show my sources. Ask about his work, projects or skills.",
};

export const VirtualFeros: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    const next = [...messages, { role: 'user' as const, content: q }];
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: next.filter((m) => m !== GREETING).map(({ role, content }) => ({ role, content })) }),
      });
      const data = await r.json().catch(() => ({}));
      setMessages([
        ...next,
        { role: 'assistant', content: String(data.reply ?? data.error ?? 'Something went wrong.').replace(/\*\*(.+?)\*\*/g, '$1'), sources: Array.isArray(data.sources) ? data.sources : [] },
      ]);
    } catch {
      setMessages([...next, { role: 'assistant', content: 'I could not reach the server. Please try again.' }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* launcher */}
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Chat with Virtual Feros (AI assistant)"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-ink text-paper-surface border-2 border-ink rounded-full p-1.5 sm:pr-4 shadow-brutal"
      >
        <span className="relative">
          <img src={portrait} alt="" className="w-9 h-9 rounded-full object-cover object-top bg-crayon-yellow border-2 border-paper-surface" />
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#22C55E] border-2 border-ink" />
        </span>
        <span className="hidden sm:inline font-mono text-[11px] font-bold uppercase tracking-wider">Ask Virtual Feros</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="fixed z-50 bottom-20 right-3 sm:right-5 w-[calc(100vw-24px)] sm:w-[380px] h-[min(560px,calc(100vh-120px))] flex flex-col bg-paper-surface border-2 border-ink rounded-md shadow-brutal-lg overflow-hidden"
            role="dialog"
            aria-label="Virtual Feros chat"
          >
            {/* header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b-2 border-ink bg-crayon-yellow">
              <img src={portrait} alt="" className="w-10 h-10 rounded-full object-cover object-top bg-paper-surface border-2 border-ink" />
              <div className="flex-1 min-w-0">
                <div className="font-sans font-black uppercase text-ink leading-tight">Virtual Feros</div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink/70 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> AI assistant · answers cite his project docs
                </div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close chat" className="text-ink hover:rotate-90 transition-transform">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* messages */}
            <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3" aria-live="polite">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 border-2 border-ink rounded-md font-sans text-sm leading-relaxed ${
                      m.role === 'user' ? 'bg-ink text-paper-surface' : 'bg-paper text-ink shadow-brutal-sm'
                    }`}
                  >
                    {m.content}
                    {!!m.sources?.length && (
                      <div className="mt-2 pt-2 border-t border-ink/20 space-y-0.5">
                        {m.sources.map((s) => (
                          <a
                            key={s.n}
                            href={s.url}
                            target="_blank"
                            rel="noreferrer"
                            className="block font-mono text-[10px] text-ink/70 hover:text-ink underline truncate"
                            title={`${s.repo}/${s.path}${s.heading ? ' > ' + s.heading : ''}`}
                          >
                            [{s.n}] {s.repo === 'profile' ? 'Profile' : s.repo}
                            {s.heading ? ` · ${s.heading.split(' > ').pop()}` : ''}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {busy && (
                <div className="flex gap-1 px-2" aria-label="Virtual Feros is typing">
                  {[0, 1, 2].map((d) => (
                    <motion.span
                      key={d}
                      className="w-2 h-2 rounded-full bg-ink/50"
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: d * 0.12 }}
                    />
                  ))}
                </div>
              )}
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="px-2.5 py-1.5 border border-ink/40 rounded-sm bg-paper-surface font-sans text-xs text-ink hover:bg-crayon-yellow hover:border-ink transition-colors text-left"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2 p-3 border-t-2 border-ink"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={3000}
                placeholder="Ask about Feros's work…"
                aria-label="Your question"
                className="flex-1 bg-paper border-2 border-ink rounded-sm px-3 py-2 font-sans text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-crayon-yellow"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Send"
                className="p-2.5 bg-crayon-pink border-2 border-ink rounded-sm shadow-brutal-sm disabled:opacity-40"
              >
                <Send className="w-4 h-4 text-ink" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
