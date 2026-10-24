'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import AboutSection from '@/components/home/About';
import Blogs from '@/components/home/blogs/blogs';
import Contact from '@/components/home/Contact';
import ProfessionalExperiences from '@/components/home/professionalExperiences/ProfessionalExperiences';
import ProjectShowcase from '@/components/home/projects/ProjectShowcase';
import SkillSet from '@/components/home/skills/SkillSet';
import { Globe2, LayoutList } from 'lucide-react';

const UniverseCanvas = dynamic(
  () => import('@/components/canvas/UniverseCanvas'),
  {
    ssr: false,
    loading: () => (
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-[#020208] text-cyan-400 font-mono text-sm gap-3">
        <div className="w-10 h-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <span className="tracking-widest uppercase text-xs">
          Initializing Universe Engine...
        </span>
      </div>
    ),
  }
);

export default function Home() {
  const [viewMode, setViewMode] = useState<'universe' | 'classic'>('universe');

  return (
    <main className="relative min-h-screen bg-[#020208]">
      {/* View Switcher Floating Action Toggle */}
      <div className="fixed bottom-6 right-6 z-30 flex items-center bg-slate-950/80 border border-slate-800 backdrop-blur-xl p-1 rounded-full shadow-2xl">
        <button
          onClick={() => setViewMode('universe')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono transition-all ${
            viewMode === 'universe'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Switch to 3D Universe Navigation"
        >
          <Globe2 className="w-3.5 h-3.5" />
          <span>3D Universe</span>
        </button>
        <button
          onClick={() => setViewMode('classic')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono transition-all ${
            viewMode === 'classic'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Switch to Flat Portfolio View"
        >
          <LayoutList className="w-3.5 h-3.5" />
          <span>Classic View</span>
        </button>
      </div>

      {viewMode === 'universe' ? (
        <section className="w-screen h-screen overflow-hidden">
          <UniverseCanvas />
        </section>
      ) : (
        <section className="max-w-7xl mx-auto px-4 py-8">
          <div id="experience">
            <ProfessionalExperiences />
          </div>
          <div id="about">
            <AboutSection />
          </div>
          <div id="skills">
            <SkillSet />
          </div>
          <div id="projects">
            <ProjectShowcase />
          </div>
          <div id="blogs">
            <Blogs />
          </div>
          <div id="contact">
            <Contact />
          </div>
        </section>
      )}
    </main>
  );
}
