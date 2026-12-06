import React, { useState } from 'react';
import { CursorGridBackground } from './components/common/CursorGridBackground';
import { CustomCursor } from './components/common/CustomCursor';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Capabilities } from './components/Capabilities';
import { FeaturedWork } from './components/FeaturedWork';
import { Toolbox } from './components/Toolbox';
import { Journey } from './components/Journey';
import { FlagshipProjects } from './components/FlagshipProjects';
import { Certificates } from './components/Certificates';
import { VirtualFeros } from './components/VirtualFeros';
import { IntroLoader } from './components/IntroLoader';
import { WelcomeTour } from './components/WelcomeTour';
import { GestureControl } from './components/GestureControl';
import { Skills } from './components/Skills';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';

export const App: React.FC = () => {
  const [introDone, setIntroDone] = useState(false);
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* First-impression boot screen (once per session) */}
      <IntroLoader onDone={() => setIntroDone(true)} />
      <WelcomeTour ready={introDone} />

      {/* Interactive Cursor-Reactive Full-Page Background Grid */}
      <CursorGridBackground />

      {/* Desktop Spring Custom Cursor */}
      <CustomCursor />

      {/* Floating Compact Navigation Bar */}
      <Navbar />

      {/* Main Portfolio Sections */}
      <main className="relative z-10">
        <Hero />
        <About />
        <Capabilities />
        <FeaturedWork />
        <FlagshipProjects />
        <Journey />
        <Toolbox />
        <Skills />
        <Certificates />
        <Contact />
      </main>

      {/* Minimal Editorial Footer */}
      <Footer />

      {/* Opt-in camera hand-gesture navigation (runs fully on-device) */}
      <GestureControl />

      {/* AI assistant grounded only in api/_knowledge.ts */}
      <VirtualFeros />
    </div>
  );
};

export default App;
