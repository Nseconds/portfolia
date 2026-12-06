import React from 'react';
import { motion } from 'framer-motion';
import { JOURNEY_DATA, LESSONS_DATA } from '../data/portfolioData';
import { HandDrawnStar } from './common/HandDoodles';

export const Journey: React.FC = () => (
  <section id="journey" className="py-20 md:py-28 px-4 md:px-8 max-w-6xl mx-auto">
    <div className="mb-12 pb-4 border-b-2 border-ink/20 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="font-handwriting text-2xl md:text-3xl font-bold text-crayon-pink block transform -rotate-1">
          build · break · learn
        </span>
        <h2 className="font-sans text-4xl sm:text-5xl font-black uppercase text-ink mt-1">THE BUILDER&apos;S LOG</h2>
      </div>
      <div className="font-handwriting text-xl text-ink/70 flex items-center space-x-2">
        <span>the road to my own startup</span>
        <HandDrawnStar size={20} color="#ff4d8d" />
      </div>
    </div>

    <div className="grid lg:grid-cols-12 gap-10">
      {/* timeline */}
      <ol className="lg:col-span-7 relative border-l-[3px] border-dashed border-ink/30 ml-3 space-y-7">
        {JOURNEY_DATA.map((j, i) => (
          <motion.li
            key={j.title}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ delay: i * 0.06 }}
            className="relative pl-8"
          >
            <span
              className={`absolute -left-[11px] top-1.5 w-5 h-5 rounded-full border-[3px] border-ink ${
                j.when === 'NEXT' ? 'bg-crayon-pink' : j.when.includes('→') ? 'bg-crayon-yellow' : 'bg-paper-surface'
              }`}
            />
            <div className="font-mono text-[11px] font-bold tracking-widest text-ink/50">{j.when}</div>
            <h3 className="font-sans text-xl font-black uppercase text-ink">{j.title}</h3>
            <p className="font-sans text-sm text-ink-light leading-relaxed max-w-lg">{j.body}</p>
          </motion.li>
        ))}
      </ol>

      {/* what broke → what I built */}
      <div className="lg:col-span-5 space-y-5">
        <div className="font-mono text-xs font-bold uppercase tracking-widest text-ink/60">[ what broke → what I built ]</div>
        {LESSONS_DATA.map((l, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16, rotate: i % 2 ? 1 : -1 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4, rotate: 0 }}
            viewport={{ once: true }}
            className="bg-paper-surface border-2 border-ink rounded-sm shadow-brutal p-5"
          >
            <div className="flex gap-2 items-start">
              <span className="shrink-0 font-mono text-[10px] font-bold bg-crayon-pink/80 border border-ink px-1.5 py-0.5 rounded-sm">BROKE</span>
              <p className="font-sans text-sm text-ink">{l.broke}</p>
            </div>
            <div className="flex gap-2 items-start mt-3 pt-3 border-t border-dashed border-ink/25">
              <span className="shrink-0 font-mono text-[10px] font-bold bg-crayon-mint border border-ink px-1.5 py-0.5 rounded-sm">BUILT</span>
              <p className="font-sans text-sm text-ink-light">{l.fixed}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);
