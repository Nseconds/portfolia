import React from 'react';
import { HandDrawnCircle } from './common/HandDoodles';
import { DinoRunner } from './about/DinoRunner';
import {
  SparkDoodles,
  ThickYellowMarkerArrow,
  LineArtHandIcon,
  FilledMapPin,
  PythonIcon,
  SwirlIcon,
  MLChartIcon,
  FilledZapIcon,
  CodeApiIcon,
  FilledCarIcon,
  FilledChatIcon,
  FilledWhatsAppIcon,
  FilledDocumentIcon,
} from './about/AboutDoodles';
import workspaceSetup from '../assets/workspace-setup.webp';
import './about-fix.css';

export const About: React.FC = () => {
  React.useEffect(() => {
    if (window.location.hash) {
      setTimeout(() => {
        const target = document.querySelector(window.location.hash);
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
      }, 150);
    }
  }, []);

  return (
    <section id="about" className="overflow-visible">
      {/* Header Band: about me! + WHAT'S UP + Playable Dino Runner */}
      <div className="ab-head px-4 sm:px-6 md:px-8">
        <div className="ab-head-title">
          <div className="ab-eyebrow-row">
            <span className="ab-eyebrow">about me!</span>
            <svg
              className="ab-eyebrow-arrow"
              viewBox="0 0 34 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M 2 10 Q 17 3 30 10 M 24 5 L 31 10 L 23 14"
                stroke="#1a1a1a"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h2 className="ab-heading">
            WHAT&apos;S{' '}
            <span className="ab-up-wrap">
              <span className="ab-up-text">UP</span>
              <HandDrawnCircle className="ab-up-oval" color="#FFD60A" />
            </span>
          </h2>
        </div>

        <div className="ab-scene">
          <DinoRunner />
        </div>
      </div>

      {/* Main Grid scoped under #about with dedicated classes */}
      <div className="ab-grid px-4 sm:px-6 md:px-8">
        {/* LEFT: Card */}
        <div className="ab-card">
          <div className="ab-hello">
            <span>HELLO!</span>
            <LineArtHandIcon className="w-5 h-5 text-[#1A1A1A]" />
          </div>

          <h2 className="ab-title">
            <span className="ab-title-1">
              <span>I'm an AI/ML Engineer who enjoys turning</span>
              <SparkDoodles
                color="#FFE45E"
                size={28}
                strokeWidth={3}
                className="absolute -top-3.5 -right-8 pointer-events-none"
              />
            </span>
            <span className="ab-title-2">
              complicated problems into useful, <mark className="ab-hl">real-world products.</mark>
            </span>
          </h2>

          <hr className="ab-rule ab-rule-1" />

          <p className="ab-p">
            At <strong>Synosys Technologies</strong>, I build AI-powered systems that connect models with real business workflows — from conversational database interfaces and fleet intelligence to WhatsApp automation and automated business-document generation.
          </p>

          <p className="ab-p">
            I like working at the intersection of AI and product engineering: taking an idea, figuring out how it should actually work, and turning it into something people can use.
          </p>

          <hr className="ab-rule ab-rule-2" />

          <div className="ab-foot">
            <div className="ab-foot-loc">
              <FilledMapPin className="w-[18px] h-[18px]" />
              <span>Based in Kozhikode, India</span>
            </div>

            <span className="ab-foot-sep" aria-hidden="true" />

            <div className="ab-foot-status">
              <span className="relative flex h-[14px] w-[14px] shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-60"></span>
                <span className="relative inline-flex rounded-full h-[14px] w-[14px] bg-[#22C55E]"></span>
              </span>
              <span>Open to new opportunities</span>
            </div>
          </div>
        </div>

        {/* RIGHT: Polaroid + Currently Building */}
        <div className="ab-right">
          <figure className="ab-polaroid">
            <div className="ab-tape-pink" aria-hidden="true" />

            <SparkDoodles
              color="#1A1A1A"
              size={36}
              strokeWidth={3.5}
              className="absolute -top-7 -right-7 pointer-events-none"
            />

            <img
              src={workspaceSetup}
              alt="My workspace: curved monitor, laptop and warm lighting"
              className="ab-photo"
            />

            <figcaption className="ab-caption">
              <span>my creative setup & tools</span>
              <ThickYellowMarkerArrow className="translate-y-1" />
            </figcaption>

            {/* Direct children of .ab-polaroid */}
            <div className="ab-chip ab-float ab-c-python">
              <PythonIcon />
              <span>Python</span>
            </div>

            <div className="ab-chip ab-float ab-c-llm">
              <SwirlIcon />
              <span>LLM / RAG</span>
            </div>

            <div className="ab-chip ab-float ab-c-ml">
              <MLChartIcon />
              <span>ML</span>
            </div>

            <div className="ab-chip ab-float ab-c-auto">
              <FilledZapIcon />
              <span>Automation</span>
            </div>

            <div className="ab-chip ab-float ab-c-api">
              <CodeApiIcon />
              <span>APIs</span>
            </div>
          </figure>

          <div className="ab-building">
            <div className="relative shrink-0">
              <SparkDoodles
                color="#F06292"
                size={24}
                strokeWidth={3}
                className="absolute -top-3.5 -left-1 pointer-events-none"
              />
              <div className="ab-building-tape">
                <span>CURRENTLY</span>
                <span>BUILDING →</span>
              </div>
            </div>

            <div className="ab-building-chips">
              <div className="ab-chip">
                <FilledCarIcon />
                <span>Fleet Intelligence</span>
              </div>
              <div className="ab-chip">
                <FilledChatIcon />
                <span>Conversational AI</span>
              </div>
              <div className="ab-chip">
                <FilledWhatsAppIcon />
                <span>WhatsApp Automation</span>
              </div>
              <div className="ab-chip">
                <FilledDocumentIcon />
                <span>Document Automation</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
