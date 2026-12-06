import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SquareArrowOutUpRight } from 'lucide-react';
import { FEATURED_PROJECTS, FeaturedProject } from '../data/featuredProjects';
import { HandDrawnCircle } from './common/HandDoodles';
import { ChipIcon } from './featured/ChipIcon';
import { FeaturedVisual } from './featured/FeaturedVisual';
import './featured/featured-works.css';

const ProjectCardItem: React.FC<{
  project: FeaturedProject;
  shouldReduceMotion: boolean | null;
}> = ({ project, shouldReduceMotion }) => {
  return (
    <motion.article
      className="fw-card"
      style={{
        background: `linear-gradient(135deg, ${project.tintA}, ${project.tintB})`,
      }}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      whileHover={
        shouldReduceMotion
          ? undefined
          : {
              x: -3,
              y: -3,
              boxShadow: '9px 10px 0px #1a1a1a',
              transition: { duration: 0.18 },
            }
      }
    >
      {/* Floating Tab Straddling Top Border */}
      <motion.div
        className="fw-tab"
        style={{ backgroundColor: project.tabColor }}
        initial={shouldReduceMotion ? { rotate: -2 } : { rotate: -6, opacity: 0 }}
        whileInView={{ rotate: -2, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.08, ease: 'easeOut' }}
      >
        {project.tab}
      </motion.div>

      {/* Left Edge Spark Dashes */}
      <svg
        className="fw-card-sparks"
        viewBox="0 0 20 26"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 6L5 3M11 13L3 13M12 20L5 23"
          stroke={project.sparkColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Thin Vertical Divider (cards 2, 4, 5 only) */}
      {project.hasDivider && <div className="fw-divider" aria-hidden="true" />}

      {/* Visual Column */}
      <div
        className={`fw-visual ${
          project.visual === 'whatsapp-phone' ? 'fw-visual--phone' : ''
        }`}
      >
        <FeaturedVisual project={project} />
      </div>

      {/* Text Column */}
      <div className="fw-text">
        <div className="fw-title-row">
          <h3 className="fw-title">
            <span className="fw-title-hl">{project.title}</span>
          </h3>
          {project.href !== '#' && (
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${project.title} on GitHub`}
              className="fw-ext-link"
            >
              <SquareArrowOutUpRight size={26} strokeWidth={2} aria-hidden="true" />
            </a>
          )}
        </div>

        <p className="fw-desc">{project.desc}</p>

        <div className="fw-chips">
          {project.chips.map((chip) => (
            <span key={chip} className="fw-chip">
              <ChipIcon name={chip} />
              <span>{chip}</span>
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
};

export const FeaturedWork: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="work">
      <div className="fw-container">

        {/* Section Header */}
        <header className="fw-head">
          {/* Left: Eyebrow + FEATURED WORKS Heading */}
          <div className="fw-head-left">
            <div className="fw-eyebrow-row">
              <span className="fw-eyebrow">explore my work!</span>
              <svg
                className="fw-eyebrow-arrow"
                viewBox="0 0 54 18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 10 Q27 4 49 10 M43 5 L50 10 L42 14"
                  stroke="#1a1a1a"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="fw-heading-wrap">
              <h2 className="fw-heading">
                FEATURED{' '}
                <span className="fw-works-wrap">
                  <span className="fw-works-text">WORKS</span>
                  <HandDrawnCircle className="fw-works-oval" color="#FFD60A" />
                </span>
              </h2>
              <svg
                className="fw-heading-sparks"
                viewBox="0 0 30 30"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M5 17L12 10"
                  stroke="#FFD60A"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M12 21L21 12"
                  stroke="#FF2E7E"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M16 26L25 22"
                  stroke="#FFD60A"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Middle: Sticky Note Card */}
          <div className="fw-note">
            <div className="fw-note-tape" aria-hidden="true" />
            <p className="fw-note-text">
              A few builds that turn AI, data, and ideas into real, usable products.
            </p>
            <svg
              className="fw-note-arrow"
              viewBox="0 0 46 46"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 10 C22 10, 32 18, 30 36 M23 30 L30 37 L37 29"
                stroke="#FFD60A"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Right: Yellow CTA Button */}
          <div className="fw-head-right">
            <a href="https://github.com/Nseconds" target="_blank" rel="noopener noreferrer" className="fw-cta">
              ALL CODE ON GITHUB ↗
            </a>
            <svg
              className="fw-cta-sparks"
              viewBox="0 0 26 26"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 12L10 4M11 16L19 9M14 22L23 19"
                stroke="#1a1a1a"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </header>

        {/* Six Stacked Project Cards */}
        <div className="fw-list">
          {FEATURED_PROJECTS.slice(0, 3).map((project) => (
            <ProjectCardItem
              key={project.id}
              project={project}
              shouldReduceMotion={shouldReduceMotion}
            />
          ))}
        </div>

        {/* Earlier learning projects: compact cards */}
        <div className="mt-16">
          <div className="font-mono text-xs font-bold uppercase tracking-widest text-ink/60 mb-5">
            [ earlier learning projects ]
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FEATURED_PROJECTS.slice(3).map((p) => (
              <motion.a
                key={p.id}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -5, rotate: -0.5 }}
                className="group block rounded-2xl border-2 border-ink p-5 shadow-brutal-sm hover:shadow-brutal transition-shadow"
                style={{ background: `linear-gradient(135deg, ${p.tintA}, ${p.tintB})` }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md border border-ink" style={{ background: p.tabColor }}>
                    {p.tab}
                  </span>
                  <SquareArrowOutUpRight size={18} className="text-ink/60 group-hover:text-ink" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-sans text-lg font-black text-ink leading-tight">{p.title}</h3>
                <p className="mt-2 font-sans text-sm text-ink-light leading-relaxed">{p.desc}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.chips.map((c) => (
                    <span key={c} className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-paper-surface border border-ink/50 rounded-full">
                      {c}
                    </span>
                  ))}
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
