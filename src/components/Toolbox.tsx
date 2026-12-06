import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { TOOLS, TOOL_GROUPS, Tool, ToolGroup } from '../data/tools';
import { TapeStrip } from './common/TapeStrip';
import { HandDrawnStar } from './common/HandDoodles';

// Deterministic pseudo-random so the layout is the same on every visit.
const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

// Very dark brand colours (e.g. GitHub, Vercel) read as ink on paper.
const isDark = (hex = '000000') => {
  const n = parseInt(hex, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 40;
};

const Candy: React.FC<{
  tool: Tool;
  index: number;
  dimmed: boolean;
  scatter: boolean;
  bounds: React.RefObject<HTMLDivElement>;
}> = ({ tool, index, dimmed, scatter, bounds }) => {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const colour = `#${tool.hex ?? '181511'}`;
  const iconColour = isDark(tool.hex) ? '#181511' : colour;

  const cols = 9;
  const col = index % cols;
  const row = Math.floor(index / cols);
  // Position lives on a plain wrapper div (not on the motion element), so it
  // never gets frozen at 0,0 when the page is resized from small to large.
  const style: React.CSSProperties = scatter
    ? {
        position: 'absolute',
        left: `calc(${((col + 0.5) / cols) * 100}% - 34px + ${(rand(index) - 0.5) * 36}px)`,
        top: `${row * 132 + 34 + (col % 2) * 40 + rand(index + 7) * 22}px`,
      }
    : {};

  return (
    <div style={{ ...style, zIndex: open ? 60 : 10 }} className={scatter ? '' : 'relative'}>
    <motion.div
      className="group relative"
      drag={scatter && !reduce}
      dragConstraints={bounds}
      dragElastic={0.35}
      dragSnapToOrigin
      whileDrag={{ scale: 1.2, zIndex: 50, rotate: 8 }}
      animate={
        reduce
          ? undefined
          : { y: [0, -7 - rand(index) * 6, 0], rotate: [0, rand(index) > 0.5 ? 4 : -4, 0] }
      }
      transition={{ duration: 3.2 + rand(index + 3) * 2.4, repeat: Infinity, ease: 'easeInOut', delay: rand(index + 1) * 2 }}
      onHoverStart={() => setOpen(true)}
      onHoverEnd={() => setOpen(false)}
    >
      <motion.button
        type="button"
        aria-label={`${tool.name}: ${tool.usedIn}`}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.16 }}
        whileTap={{ scale: 0.9 }}
        animate={{ opacity: dimmed ? 0.22 : 1, filter: dimmed ? 'grayscale(1)' : 'grayscale(0)' }}
        className="relative w-14 h-14 lg:w-[68px] lg:h-[68px] rounded-full border-2 border-ink shadow-brutal-sm flex items-center justify-center cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-4 focus-visible:ring-crayon-yellow"
        style={{
          // glossy "boiled sweet": brand-tinted body + white highlight
          background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95) 0 14%, transparent 15%),
                       radial-gradient(circle at 50% 50%, #fffdf8 0 52%, ${colour}33 53% 100%)`,
        }}
      >
        {tool.path ? (
          <svg viewBox="0 0 24 24" className="w-6 h-6 lg:w-7 lg:h-7" fill={iconColour} aria-hidden="true">
            <path d={tool.path} />
          </svg>
        ) : (
          <span className="font-mono text-[13px] font-black" style={{ color: iconColour }}>
            {tool.mono}
          </span>
        )}
      </motion.button>

      {/* name label under the sweet */}
      <div className="mt-1.5 text-center font-mono text-[9px] lg:text-[10px] font-bold uppercase tracking-wider text-ink/70 whitespace-nowrap">
        {tool.name}
      </div>

      {/* pop-up "where I used it" */}
      {open && !dimmed && (
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[calc(100%+6px)] w-44 lg:w-48 max-w-[60vw] bg-ink text-paper-surface rounded-sm px-3 py-2 shadow-brutal-sm z-50"
        >
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-crayon-yellow">used in</div>
          <div className="font-sans text-xs leading-snug">{tool.usedIn}</div>
        </motion.div>
      )}
    </motion.div>
    </div>
  );
};

const useIsWide = () => {
  const query = '(min-width: 1024px)';
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide;
};

export const Toolbox: React.FC = () => {
  const [group, setGroup] = useState<'all' | ToolGroup>('all');
  const wide = useIsWide();
  const jarRef = useRef<HTMLDivElement>(null);

  return (
    <section id="tools" className="py-16 md:py-20 px-4 md:px-8 max-w-6xl mx-auto">
      <div className="mb-10 pb-4 border-b-2 border-ink/20 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-handwriting text-2xl md:text-3xl font-bold text-crayon-pink block transform -rotate-1">
            my everyday toolkit
          </span>
          <h2 className="font-sans text-4xl sm:text-5xl font-black uppercase text-ink mt-1">THE TOOL JAR</h2>
        </div>
        <div className="font-handwriting text-xl text-ink/70 flex items-center space-x-2">
          <span>hover a sweet · drag it around</span>
          <HandDrawnStar size={20} color="#ff4d8d" />
        </div>
      </div>

      {/* filter chips */}
      <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Filter tools">
        {TOOL_GROUPS.map((g) => (
          <button
            key={g.id}
            role="tab"
            aria-selected={group === g.id}
            onClick={() => setGroup(g.id)}
            className={`px-3.5 py-1.5 rounded-sm border-2 border-ink font-mono text-xs font-bold uppercase tracking-wider shadow-brutal-sm transition-colors ${
              group === g.id ? 'bg-ink text-paper-surface' : 'bg-paper-surface text-ink hover:bg-crayon-yellow'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* the jar */}
      <div className="relative">
        <TapeStrip color="mint" position="top-left" rotation="-rotate-3" label="DAILY DRIVERS" className="!z-0" />
        <div
          ref={jarRef}
          className="relative z-10 bg-paper-surface border-2 border-ink rounded-[28px] shadow-brutal overflow-visible"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(24, 21, 17, 0.07) 1.5px, transparent 1.5px)',
            backgroundSize: '20px 20px',
          }}
        >
          {/* desktop: floating scatter */}
          {wide && (
          <div data-jar="scatter" className="relative" style={{ height: Math.ceil(TOOLS.length / 9) * 132 + 96 }}>
            {TOOLS.map((t, idx) => (
              <Candy key={t.name} tool={t} index={idx} scatter bounds={jarRef} dimmed={group !== 'all' && t.group !== group} />
            ))}
          </div>
          )}
          {/* tablet / phone: tidy grid */}
          {!wide && (
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-x-2 gap-y-6 p-4 sm:p-6 pt-10 justify-items-center">
            {TOOLS.filter((t) => group === 'all' || t.group === group).map((t, idx) => (
              <Candy key={t.name} tool={t} index={idx} scatter={false} bounds={jarRef} dimmed={false} />
            ))}
          </div>
          )}
        </div>
      </div>
      <p className="mt-4 font-mono text-[11px] text-ink/50">
        // hover any sweet to see where it fits in my work.
      </p>
    </section>
  );
};
