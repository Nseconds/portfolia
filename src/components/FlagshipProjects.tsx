import React from 'react';
import { motion } from 'framer-motion';
import { FLAGSHIP } from '../data/flagship';
import { MiniDemo } from './MiniDemo';
import { HandDrawnStar } from './common/HandDoodles';

export const FlagshipProjects: React.FC = () => {
  const run = (action?: string) => {
    if (action === 'chat') document.querySelector<HTMLButtonElement>('[aria-label^="Chat with Virtual Feros"]')?.click();
    else if (action?.startsWith('/')) window.location.href = action;
  };

  return (
    <section id="flagship" className="py-16 md:py-20 px-4 md:px-8 max-w-6xl mx-auto">
      <div className="mb-12 pb-4 border-b-2 border-ink/20 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-handwriting text-2xl md:text-3xl font-bold text-crayon-pink block transform -rotate-1">
            agents, vision &amp; automation
          </span>
          <h2 className="font-sans text-4xl sm:text-5xl font-black uppercase text-ink mt-1">FLAGSHIP AI PROJECTS</h2>
        </div>
        <div className="font-handwriting text-xl text-ink/70 flex items-center space-x-2">
          <span>each box shows the idea in motion</span>
          <HandDrawnStar size={20} color="#ff4d8d" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {FLAGSHIP.map((p, i) => (
          <motion.article
            key={p.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ delay: (i % 3) * 0.08 }}
            whileHover={{ y: -6, rotate: i % 2 ? 0.6 : -0.6 }}
            className="group relative flex flex-col rounded-2xl border-2 border-ink p-4 shadow-brutal hover:shadow-brutal-lg transition-shadow"
            style={{ background: p.tint }}
          >
            <MiniDemo kind={p.demo} />
            <div className="mt-4 flex items-center justify-between gap-2">
              <h3 className="font-sans text-xl font-black text-ink leading-tight">{p.title}</h3>
              <span
                className={`shrink-0 font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-ink ${
                  p.status === 'live' ? 'bg-[#22C55E] text-white' : 'bg-paper-surface text-ink'
                }`}
              >
                {p.status === 'live' ? '● live' : 'demo soon'}
              </span>
            </div>
            <p className="mt-1 font-sans text-sm font-semibold text-ink">{p.tagline}</p>
            <p className="mt-2 font-sans text-sm text-ink-light leading-relaxed flex-1">{p.body}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {p.stack.map((s) => (
                <span key={s} className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-paper-surface border border-ink/50 rounded-full">
                  {s}
                </span>
              ))}
            </div>
            {(p.cta || p.repo) && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {p.cta && (
                  <button
                    onClick={() => run(p.cta!.action)}
                    className="bg-ink text-paper-surface border-2 border-ink rounded-sm px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider shadow-brutal-sm hover:bg-crayon-pink hover:text-ink transition-colors"
                  >
                    {p.cta.label} →
                  </button>
                )}
                {p.repo && (
                  <a
                    href={p.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-paper-surface text-ink border-2 border-ink rounded-sm px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider hover:bg-crayon-yellow transition-colors"
                  >
                    Code ↗
                  </a>
                )}
              </div>
            )}
          </motion.article>
        ))}
      </div>
    </section>
  );
};
