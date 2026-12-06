import React from 'react';
import { motion } from 'framer-motion';
import { Award, CalendarDays, Presentation, BookOpen, ArrowUpRight } from 'lucide-react';
import { CERTIFICATES_DATA } from '../data/portfolioData';

const ICONS = { certificate: Award, workshop: Presentation, event: CalendarDays, course: BookOpen };

export const Certificates: React.FC = () => (
  <section id="learning" className="py-12 md:py-16 px-4 md:px-8 max-w-6xl mx-auto">
    <div className="mb-10 pb-4 border-b-2 border-ink/20">
      <span className="font-handwriting text-2xl md:text-3xl font-bold text-crayon-blue block transform -rotate-1">
        always levelling up
      </span>
      <h2 className="font-sans text-4xl sm:text-5xl font-black uppercase text-ink mt-1">CERTIFICATES &amp; EVENTS</h2>
    </div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {CERTIFICATES_DATA.map((c, i) => {
        const Icon = ICONS[c.kind];
        const Card = c.link ? motion.a : motion.div;
        return (
          <Card
            key={c.title}
            {...(c.link ? { href: c.link, target: '_blank', rel: 'noopener noreferrer' } : {})}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="group block bg-paper-surface border-2 border-ink rounded-sm shadow-brutal-sm hover:shadow-brutal p-5"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider bg-crayon-yellow border border-ink px-2 py-0.5 rounded-sm">
                <Icon className="w-3.5 h-3.5" /> {c.kind}
              </span>
              {c.link && <ArrowUpRight className="w-4 h-4 text-ink/50 group-hover:text-ink" />}
            </div>
            <h3 className="mt-3 font-sans text-lg font-black text-ink leading-tight">{c.title}</h3>
            <div className="mt-1 font-mono text-xs text-ink/60">{c.issuer} · {c.date}</div>
          </Card>
        );
      })}
    </div>
  </section>
);
