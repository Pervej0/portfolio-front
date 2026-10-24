'use client';

import { useUniverseStore } from '@/store/useUniverseStore';
import { Compass, RotateCcw, X, ExternalLink } from 'lucide-react';

export default function UniverseHUD() {
  const { activeSection, isZoomed, activeMarker, resetToOrbit } = useUniverseStore();

  return (
    <div className="fixed inset-0 pointer-events-none z-20 p-4 md:p-8 flex flex-col justify-between">
      {/* Top Header / Orbit Status Bar */}
      <header className="flex justify-between items-center pointer-events-auto">
        <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800/80 backdrop-blur-xl px-4 py-2 rounded-full shadow-2xl">
          <Compass
            className="w-4 h-4 text-cyan-400 animate-spin"
            style={{ animationDuration: '14s' }}
          />
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono font-medium tracking-widest text-slate-200 uppercase">
              {isZoomed ? `Station // ${activeSection}` : 'Earth Orbit // Deep Space Navigation'}
            </span>
          </div>
        </div>

        {/* Back to Orbit Action Button */}
        {isZoomed && (
          <button
            onClick={resetToOrbit}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono font-bold text-xs rounded-full shadow-lg shadow-cyan-500/25 transition-all transform hover:scale-105 pointer-events-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Return to Orbit
          </button>
        )}
      </header>

      {/* Floating Instructions when in Orbit View */}
      {!isZoomed && (
        <div className="self-center bg-slate-950/70 border border-slate-800 backdrop-blur-md px-5 py-2.5 rounded-full text-slate-300 text-xs font-mono tracking-wider animate-bounce pointer-events-none mb-4">
          Click any glowing beacon or section tag on the globe to explore
        </div>
      )}

      {/* Glassmorphic Section Drawer Overlay when Zoomed */}
      {isZoomed && (
        <aside className="self-end w-full max-w-lg bg-slate-950/90 border border-cyan-500/30 backdrop-blur-2xl p-6 md:p-8 rounded-2xl text-slate-100 pointer-events-auto shadow-2xl shadow-cyan-950/50 animate-in slide-in-from-right duration-300">
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 block mb-1">
                Coordinates: {activeMarker?.city} ({activeMarker?.lat.toFixed(2)}°, {activeMarker?.lon.toFixed(2)}°)
              </span>
              <h2 className="text-2xl font-bold font-mono text-white tracking-tight">
                {activeMarker?.title}
              </h2>
            </div>
            <button
              onClick={resetToOrbit}
              className="p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed mb-6 font-sans">
            You have arrived at the {activeSection} hub. In the upcoming phases, your full interactive content (tech skills, career timeline, project demos, and contact form) will seamlessly load into this station drawer.
          </p>

          <div className="flex gap-3">
            <button
              onClick={resetToOrbit}
              className="flex-1 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-xs font-mono font-medium rounded-xl border border-slate-700 transition-colors text-slate-200"
            >
              Back to World View
            </button>
            <button
              onClick={() => {
                const element = document.getElementById(activeSection.toLowerCase());
                if (element) element.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-mono font-medium rounded-xl border border-cyan-500/30 transition-colors"
            >
              <span>Explore Content</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
