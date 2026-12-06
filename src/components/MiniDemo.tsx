import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { DemoKind } from '../data/flagship';

/** Small looping animations that show what each project does, at a glance. */

const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: 'easeInOut' as const });

const Screen: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <div
    className={`relative w-full aspect-[16/10] rounded-lg border-2 border-ink overflow-hidden ${dark ? 'bg-[#16141f]' : 'bg-paper-surface'}`}
    aria-hidden="true"
  >
    {children}
  </div>
);

export const MiniDemo: React.FC<{ kind: DemoKind }> = ({ kind }) => {
  const reduce = useReducedMotion();
  const a = (v: object) => (reduce ? {} : v);

  switch (kind) {
    case 'chat':
      return (
        <Screen>
          <div className="p-3 space-y-2">
            <motion.div {...a({ animate: { opacity: [1, 1, 1, 0.2, 1] }, transition: loop(5) })} className="ml-auto w-3/5 h-5 rounded-md bg-ink" style={{ opacity: 1 }} />
            <motion.div {...a({ animate: { opacity: [0.3, 1, 1, 1, 0.3] }, transition: loop(5) })} className="w-4/5 rounded-md border-2 border-ink bg-crayon-yellow/70 p-1.5 space-y-1">
              <div className="h-1.5 w-full bg-ink/40 rounded" />
              <div className="h-1.5 w-3/4 bg-ink/40 rounded" />
              <div className="h-1.5 w-1/2 bg-ink/40 rounded" />
            </motion.div>
            <motion.div {...a({ animate: { opacity: [0.2, 0.2, 1, 1, 0.2] }, transition: loop(5) })} className="inline-flex gap-1 font-mono text-[9px] font-bold">
              <span className="px-1.5 py-0.5 bg-crayon-mint border border-ink rounded">MATCH 8/10</span>
              <span className="px-1.5 py-0.5 bg-crayon-pink/70 border border-ink rounded">2 GAPS</span>
            </motion.div>
          </div>
        </Screen>
      );
    case 'vision':
      return (
        <Screen dark>
          {[18, 50, 78].map((x, i) => (
            <div key={x} className="absolute bottom-[22%] w-[16%] h-[22%] rounded-full bg-white/15" style={{ left: `${x - 8}%` }} />
          ))}
          <motion.div
            {...a({ animate: { opacity: [0, 1, 1, 0], scale: [1.1, 1, 1, 1] }, transition: loop(3) })}
            className="absolute left-[38%] bottom-[30%] w-[24%] h-[46%] border-2 border-[#ff4d8d] rounded-sm"
          >
            <span className="absolute -top-4 left-0 font-mono text-[8px] font-bold text-[#ff4d8d] whitespace-nowrap">HAND UP · T4 · 6m</span>
          </motion.div>
          <motion.div {...a({ animate: { top: ['0%', '100%'] }, transition: { duration: 2.4, repeat: Infinity, ease: 'linear' } })} className="absolute left-0 right-0 h-px bg-[#9de5c1]/70" />
          <motion.div {...a({ animate: { opacity: [0.3, 1, 0.3] }, transition: loop(1.2) })} className="absolute top-2 right-2 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#ff4d8d] text-white">
            TABLE 4 WAITING
          </motion.div>
        </Screen>
      );
    case 'jobs':
      return (
        <Screen>
          <div className="absolute left-3 top-3 w-[28%] h-[70%] border-2 border-ink rounded bg-paper p-1 space-y-1">
            {[1, 0.8, 0.9, 0.6, 0.7].map((w, i) => <div key={i} className="h-1 bg-ink/40 rounded" style={{ width: `${w * 100}%` }} />)}
          </div>
          <div className="absolute right-3 top-3 left-[38%] space-y-1.5">
            {[92, 81, 67].map((s, i) => (
              <div key={s} className="flex items-center gap-1.5">
                <div className="flex-1 h-3 border border-ink rounded-sm bg-paper overflow-hidden">
                  <motion.div {...a({ animate: { width: ['0%', `${s}%`, `${s}%`] }, transition: loop(4, i * 0.3) })} className="h-full bg-crayon-mint" style={reduce ? { width: `${s}%` } : undefined} />
                </div>
                <span className="font-mono text-[9px] font-bold w-7">{s}%</span>
              </div>
            ))}
          </div>
        </Screen>
      );
    case 'youtube':
      return (
        <Screen>
          <svg viewBox="0 0 100 50" className="absolute left-3 top-3 w-[45%]">
            <motion.polyline
              points="0,45 20,38 35,40 50,25 65,28 80,10 100,4"
              fill="none"
              stroke="#ff4d8d"
              strokeWidth="3"
              {...a({ initial: { pathLength: 0 }, animate: { pathLength: [0, 1, 1] }, transition: loop(4) })}
            />
          </svg>
          <span className="absolute left-3 bottom-3 font-mono text-[9px] font-bold">#GTA6 trending ↑</span>
          <div className="absolute right-3 top-3 w-[26%] aspect-[9/16] border-2 border-ink rounded bg-ink flex items-center justify-center">
            <motion.div {...a({ animate: { scale: [1, 1.15, 1] }, transition: loop(1.5) })} className="w-0 h-0 border-y-[7px] border-y-transparent border-l-[11px] border-l-white" />
          </div>
          <div className="absolute left-[50%] right-[32%] bottom-4 h-2 border border-ink rounded-sm overflow-hidden bg-paper">
            <motion.div {...a({ animate: { width: ['0%', '100%'] }, transition: { duration: 3, repeat: Infinity } })} className="h-full bg-[#ff0033]" />
          </div>
        </Screen>
      );
    case 'instagram':
      return (
        <Screen>
          <div className="absolute inset-y-3 left-1/2 -translate-x-1/2 w-[34%] border-2 border-ink rounded-xl bg-paper overflow-hidden">
            <motion.div {...a({ animate: { y: ['0%', '-50%'] }, transition: { duration: 4, repeat: Infinity, ease: 'linear' } })} className="space-y-1 p-1">
              {['#ffc6da', '#9de5c1', '#ffe55c', '#c7d7fe', '#ffc6da', '#9de5c1', '#ffe55c', '#c7d7fe'].map((c, i) => (
                <div key={i} className="aspect-square rounded border border-ink/40" style={{ background: c }} />
              ))}
            </motion.div>
          </div>
          <motion.span {...a({ animate: { y: [0, -8, 0], opacity: [0, 1, 0] }, transition: loop(2) })} className="absolute right-4 top-6 text-lg">♥</motion.span>
          <span className="absolute left-3 bottom-3 font-mono text-[9px] font-bold">auto-posted ✓</span>
        </Screen>
      );
    case 'map':
      return (
        <Screen>
          <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(#1815110f 1px, transparent 1px), linear-gradient(90deg, #1815110f 1px, transparent 1px)', backgroundSize: '14px 14px' }} />
          {[[25, 35], [62, 28], [45, 70]].map(([x, y]) => (
            <motion.div key={x} {...a({ animate: { scale: [1, 1.8, 1], opacity: [0.5, 0.15, 0.5] }, transition: loop(2.2, x / 50) })} className="absolute w-8 h-8 -ml-4 -mt-4 rounded-full bg-crayon-blue" style={{ left: `${x}%`, top: `${y}%` }} />
          ))}
          <motion.div
            {...a({ animate: { left: ['25%', '62%', '45%', '25%'], top: ['35%', '28%', '70%', '35%'] }, transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' } })}
            className="absolute w-3 h-3 -ml-1.5 -mt-1.5 rounded-full bg-[#ff4d8d] border-2 border-ink"
            style={{ left: '25%', top: '35%' }}
          />
          <span className="absolute right-2 bottom-2 font-mono text-[9px] font-bold bg-paper-surface border border-ink px-1 rounded">V12 @ 9am → Hub B (78%)</span>
        </Screen>
      );
    case 'sql':
      return (
        <Screen dark>
          <div className="p-3 font-mono text-[9px] leading-relaxed text-[#9de5c1]">
            <motion.div {...a({ animate: { opacity: [0, 1, 1] }, transition: loop(5) })} className="text-white">&gt; top 3 cities by revenue?</motion.div>
            <motion.div {...a({ animate: { opacity: [0, 0, 1, 1] }, transition: loop(5) })}>SELECT city, SUM(amount) …</motion.div>
            <div className="flex items-end gap-1.5 h-10 mt-2">
              {[80, 60, 45].map((h, i) => (
                <motion.div key={h} {...a({ animate: { height: ['0%', `${h}%`, `${h}%`] }, transition: loop(5, 1 + i * 0.15) })} className="w-5 bg-crayon-yellow rounded-t-sm" style={reduce ? { height: `${h}%` } : undefined} />
              ))}
            </div>
          </div>
        </Screen>
      );
    case 'bench':
      return (
        <Screen>
          <div className="p-3 space-y-1.5">
            {[['Model A', 88], ['Model B', 74], ['Model C', 61], ['Model D', 52]].map(([n, s], i) => (
              <div key={n as string} className="flex items-center gap-2">
                <span className="font-mono text-[9px] font-bold w-12">{n}</span>
                <div className="flex-1 h-2.5 border border-ink rounded-sm bg-paper overflow-hidden">
                  <motion.div {...a({ animate: { width: ['0%', `${s}%`, `${s}%`] }, transition: loop(4, i * 0.2) })} className={`h-full ${i === 0 ? 'bg-crayon-pink' : 'bg-ink/30'}`} style={reduce ? { width: `${s}%` } : undefined} />
                </div>
              </div>
            ))}
            <span className="font-mono text-[8px] text-ink/50">illustration · real scores published with the benchmark</span>
          </div>
        </Screen>
      );
  }
};
