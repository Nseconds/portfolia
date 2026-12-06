import React from 'react';
import { motion } from 'framer-motion';
import { SKILLS_DATA, SKILL_USAGE } from '../data/portfolioData';
import { SkillIcon, CATEGORY_ICONS } from '../data/skillIcons';

export const Skills: React.FC = () => {
  return (
    <section id="skills" className="py-16 md:py-20 px-4 md:px-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-12 pb-4 border-b-2 border-ink/20 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-handwriting text-2xl md:text-3xl font-bold text-crayon-blue block transform -rotate-1">
            what I actually use
          </span>
          <h2 className="font-sans text-4xl sm:text-5xl font-black uppercase text-ink mt-1">
            SKILLS & TOOLING
          </h2>
        </div>
        <div className="font-mono text-xs text-ink/60">
          // HOVER OR TAP A SKILL TO SEE WHERE I USED IT.
        </div>
      </div>

      {/* Categorized Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        {SKILLS_DATA.map((cat, idx) => (
          <div
            key={cat.categoryName}
            className="relative p-6 sm:p-8 bg-paper-surface border-2 border-ink rounded-sm shadow-brutal"
          >

            {/* Category Title */}
            <div className="mb-6 pb-3 border-b border-ink/15 flex items-center gap-4">
              {(() => {
                const CatIcon = CATEGORY_ICONS[idx % CATEGORY_ICONS.length];
                return (
                  <motion.div
                    whileHover={{ rotate: -10, scale: 1.1 }}
                    className={`shrink-0 w-14 h-14 rounded-xl border-2 border-ink shadow-brutal-sm flex items-center justify-center ${cat.accentColor}`}
                  >
                    <CatIcon className="w-7 h-7 text-ink" aria-hidden="true" />
                  </motion.div>
                );
              })()}
              <div>
                <span className="font-mono text-xs uppercase font-bold text-ink/60 tracking-wider">
                  {cat.skills.length} SKILLS //
                </span>
                <h3 className="font-sans text-2xl font-black uppercase text-ink mt-0.5">
                  {cat.categoryName}
                </h3>
              </div>
            </div>

            {/* Skills Pills / Tags */}
            <div className="flex flex-wrap gap-2.5">
              {cat.skills.map((skill, sIdx) => (
                <motion.button
                  type="button"
                  key={skill}
                  initial={{ opacity: 0, scale: 0.6, y: 10 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18, delay: sIdx * 0.06 }}
                  whileHover={{ scale: 1.08, y: -3, rotate: sIdx % 2 ? 1.5 : -1.5 }}
                  whileTap={{ scale: 0.95 }}
                  className={`group relative px-3.5 py-1.5 rounded-sm border-2 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-brutal-sm select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-crayon-yellow ${cat.accentColor}`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <SkillIcon name={skill} className="w-4 h-4 shrink-0" />
                    {skill}
                  </span>
                  {SKILL_USAGE[skill] && (
                    <span className="pointer-events-none absolute left-0 sm:left-1/2 sm:-translate-x-1/2 bottom-[calc(100%+8px)] w-52 max-w-[70vw] bg-ink text-paper-surface rounded-sm px-3 py-2 normal-case tracking-normal font-sans text-xs font-medium leading-snug text-left shadow-brutal-sm opacity-0 scale-90 translate-y-1 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 group-focus:opacity-100 group-focus:scale-100 group-focus:translate-y-0 transition-all duration-200 z-30">
                      <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-crayon-yellow">used in</span>
                      {SKILL_USAGE[skill]}
                    </span>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Bottom Annotation */}
            <div className="mt-6 pt-3 border-t border-dashed border-ink/20 flex items-center justify-between font-mono text-[10px] text-ink/50 uppercase">
              <span>USED IN REAL WORK</span>
              <span>NO FILLER</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
