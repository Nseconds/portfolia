import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * First-impression boot screen: a short "AI system starting up" sequence
 * (about 2.6 s). Shown once per browser session, skippable, and skipped
 * for visitors who prefer reduced motion.
 */

const LINES = [
  { text: '> booting feros.ai', ok: false },
  { text: 'loading LLM pipelines', ok: true },
  { text: 'loading 6.7M+ GPS records', ok: true },
  { text: 'warming up Virtual Feros', ok: true },
  { text: 'calibrating hand tracking', ok: true },
];

const seen = () => {
  try {
    return sessionStorage.getItem('feros-intro') === '1';
  } catch {
    return false;
  }
};
const markSeen = () => {
  try {
    sessionStorage.setItem('feros-intro', '1');
  } catch {
    /* storage unavailable: fine */
  }
};

export const IntroLoader: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(() => !seen() && !reduce);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!show) {
      onDone();
      return;
    }
    document.body.style.overflow = 'hidden';
    const timers = LINES.map((_, i) => setTimeout(() => setStep(i + 1), 280 + i * 330));
    const end = setTimeout(() => finish(), 280 + LINES.length * 330 + 700);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(end);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  const finish = () => {
    markSeen();
    document.body.style.overflow = '';
    setShow(false);
  };

  const progress = Math.min(100, Math.round((step / LINES.length) * 100));

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] bg-paper flex items-center justify-center px-6"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(24, 21, 17, 0.08) 1.5px, transparent 1.5px)',
            backgroundSize: '22px 22px',
          }}
          exit={{ clipPath: 'circle(0% at 50% 50%)', transition: { duration: 0.7, ease: [0.7, 0, 0.3, 1] } }}
          initial={{ clipPath: 'circle(150% at 50% 50%)' }}
        >
          <div className="w-full max-w-md">
            <motion.div
              initial={{ y: 20, opacity: 0, rotate: -2 }}
              animate={{ y: 0, opacity: 1, rotate: -1 }}
              className="bg-paper-surface border-[3px] border-ink rounded-md shadow-brutal-lg overflow-hidden"
            >
              {/* terminal bar */}
              <div className="flex items-center gap-1.5 px-3 py-2 border-b-2 border-ink bg-crayon-yellow">
                <span className="w-3 h-3 rounded-full bg-crayon-pink border border-ink" />
                <span className="w-3 h-3 rounded-full bg-paper-surface border border-ink" />
                <span className="w-3 h-3 rounded-full bg-crayon-mint border border-ink" />
                <span className="ml-2 font-mono text-[11px] font-bold text-ink">feros@portfolio:~</span>
              </div>
              <div className="p-5 font-mono text-[13px] text-ink space-y-1.5 min-h-[180px]">
                {LINES.slice(0, step).map((l) => (
                  <motion.div key={l.text} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex justify-between gap-3">
                    <span className={l.ok ? 'text-ink/75' : 'font-bold'}>{l.text}</span>
                    {l.ok && <span className="text-[#16a34a] font-bold">✓</span>}
                  </motion.div>
                ))}
                {step < LINES.length && <span className="inline-block w-2 h-4 bg-ink animate-pulse align-middle" />}
              </div>
              <div className="px-5 pb-5">
                <div className="h-3 border-2 border-ink rounded-sm bg-paper overflow-hidden">
                  <motion.div className="h-full bg-crayon-pink" animate={{ width: `${progress}%` }} transition={{ ease: 'easeOut' }} />
                </div>
                <div className="mt-2 flex justify-between font-mono text-[10px] font-bold text-ink/60">
                  <span>{progress}%</span>
                  <button onClick={finish} className="uppercase tracking-wider hover:text-ink underline">skip</button>
                </div>
              </div>
            </motion.div>
            <AnimatePresence>
              {step >= LINES.length && (
                <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="mt-6 text-center">
                  <div className="font-handwriting text-2xl text-crayon-pink -rotate-1">hello, I&apos;m</div>
                  <div className="font-sans font-black text-3xl sm:text-4xl uppercase text-ink tracking-tight">Muhammad Feros</div>
                  <div className="font-mono text-xs font-bold text-ink/60 tracking-widest mt-1">AI / ML ENGINEER</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
