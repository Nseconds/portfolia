import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Hand, Candy, Gamepad2, X } from 'lucide-react';

/** A small "things to try here" card shown once per session after the intro. */

const TIPS = [
  { icon: Bot, title: 'Ask Virtual Feros', body: 'An AI version of me. Paste a job description to see if I fit.', action: 'chat' },
  { icon: Hand, title: 'Browse with your hand', body: 'Turn on gesture control and scroll with one finger.', action: 'gesture' },
  { icon: Candy, title: 'Shake the Tool Jar', body: 'Drag my tools around and see where I used each one.', action: '#tools' },
  { icon: Gamepad2, title: 'Play the dino', body: 'Press space in the About section. Beat my score.', action: '#about' },
];

export const WelcomeTour: React.FC<{ ready: boolean }> = ({ ready }) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem('feros-tour') === '1';
    } catch {
      /* ignore */
    }
    if (seen) return;
    const t = setTimeout(() => setOpen(true), 900);
    return () => clearTimeout(t);
  }, [ready]);

  const close = () => {
    setOpen(false);
    try {
      sessionStorage.setItem('feros-tour', '1');
    } catch {
      /* ignore */
    }
  };

  const run = (action: string) => {
    close();
    if (action === 'chat') document.querySelector<HTMLButtonElement>('[aria-label^="Chat with Virtual Feros"]')?.click();
    else if (action === 'gesture') document.querySelector<HTMLButtonElement>('[data-gesture-launcher]')?.click();
    else document.querySelector(action)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ opacity: 0, y: 30, rotate: 2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="fixed z-50 bottom-20 left-3 right-3 sm:left-auto sm:right-5 sm:w-[340px] bg-paper-surface border-2 border-ink rounded-md shadow-brutal-lg p-4"
          aria-label="Things to try on this site"
        >
          <button onClick={close} aria-label="Close" className="absolute top-2.5 right-2.5 text-ink/60 hover:text-ink">
            <X className="w-4 h-4" />
          </button>
          <div className="font-handwriting text-xl font-bold text-crayon-pink -rotate-1">psst, try these</div>
          <div className="font-sans font-black uppercase text-ink text-sm mb-3">this portfolio is interactive</div>
          <ul className="space-y-2">
            {TIPS.map(({ icon: Icon, title, body, action }, i) => (
              <motion.li key={title} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.07 }}>
                <button
                  onClick={() => run(action)}
                  className="w-full text-left flex gap-3 items-start p-2 rounded-sm border border-transparent hover:border-ink hover:bg-crayon-yellowLight/60 transition-colors"
                >
                  <span className="shrink-0 w-8 h-8 rounded-full border-2 border-ink bg-crayon-yellow flex items-center justify-center">
                    <Icon className="w-4 h-4 text-ink" />
                  </span>
                  <span>
                    <span className="block font-sans text-sm font-bold text-ink">{title}</span>
                    <span className="block font-sans text-xs text-ink-light leading-snug">{body}</span>
                  </span>
                </button>
              </motion.li>
            ))}
          </ul>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
