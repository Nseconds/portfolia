import React from 'react';
import { CurvedArrow, HandDrawnCircle } from './common/HandDoodles';
import { PixelDinoScene } from './common/PixelDinoScene';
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
import workspaceSetup from '../assets/workspace-setup.png';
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
      {/* Header Composition: Upper Row (about me! + Dino Scene), Lower Row (WHAT'S UP) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-3 lg:gap-y-2 lg:gap-x-8 items-center mb-8 md:mb-12 max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8">
        {/* 1. Left Upper: about me! */}
        <div className="order-1 lg:col-span-5 flex items-center space-x-3 pt-1">
          <span className="font-handwriting text-2xl md:text-3xl text-crayon-pink font-bold transform -rotate-3">
            about me!
          </span>
          <CurvedArrow direction="right" className="w-10 h-6 text-ink/60" />
        </div>

        {/* 2. Right Upper: Dino Game Scene */}
        <div className="order-3 lg:order-2 lg:col-span-7 w-full flex justify-center lg:justify-end pointer-events-none sm:pointer-events-auto">
          <PixelDinoScene className="w-full max-w-[540px]" height={135} />
        </div>

        {/* 3. Left Lower: WHAT'S UP Main Title */}
        <div className="order-2 lg:order-3 lg:col-span-12">
          <h2 className="font-sans text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-ink select-none">
            WHAT'S{' '}
            <span className="relative inline-block">
              <span className="relative z-10">UP</span>
              <HandDrawnCircle
                className="absolute -top-2 sm:-top-2.5 md:-top-3 -left-3.5 sm:-left-4 md:-left-5 w-20 sm:w-24 md:w-28 h-12 sm:h-14 md:h-16 pointer-events-none z-0"
                color="#FFE55C"
              />
            </span>
          </h2>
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
