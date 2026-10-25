'use client';

import { useEffect, useRef, useState } from 'react';
import { useUniverseStore } from '@/store/useUniverseStore';
import {
  Compass,
  RotateCcw,
  X,
  ExternalLink,
  Github,
  Linkedin,
  Twitter,
  Mail,
  Phone,
  MapPin,
  Code2,
  Briefcase,
  FolderGit2,
  Send,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import ProjectData from '@/asset/projectsData.json';

// Core Skills Data with Percentages
const coreSkills = [
  { name: 'JavaScript / TypeScript', percentage: 88, level: 'Specialty', color: 'bg-amber-400' },
  { name: 'React / Next.js 14', percentage: 90, level: 'Specialty', color: 'bg-cyan-400' },
  { name: 'SQL / PostgreSQL / MongoDB', percentage: 78, level: 'Intermediate', color: 'bg-emerald-400' },
  { name: 'PHP / Laravel', percentage: 65, level: 'Intermediate', color: 'bg-indigo-400' },
  { name: 'C / C++', percentage: 55, level: 'Elementary', color: 'bg-blue-400' },
  { name: 'Java', percentage: 45, level: 'Beginner', color: 'bg-rose-400' },
];

// Experiences Data
const experiencesData = [
  {
    company: 'Cubix Technology',
    role: 'Junior Software Developer',
    year: '2025 - Present',
    location: 'Banasree, Dhaka',
    categories: ['PHP/Laravel', 'ERP System', 'Frontend', 'REST API'],
    desc: [
      'Engineered and upgraded core web modules for CubixSMB, an enterprise ERP-based Hotel Management System.',
      'Resolved mission-critical UI/UX bugs and designed highly responsive, fluid operational layouts.',
      'Integrated APIs to stream live operational data and developed custom administrative control panels.',
    ],
  },
  {
    company: 'Genex Infosys Limited',
    role: 'Software Integration Engineer (Intern)',
    year: '2024',
    location: 'Gulshan, Dhaka, Bangladesh',
    categories: ['SQLite', 'Node.js', 'Device Integration', 'Automation'],
    desc: [
      'Assisted in the deployment and maintenance of the NBR VAT collection system using EFDMs and SDC devices.',
      'Engineered localized database persistence routines with SQLite for hardware-embedded device applications.',
      'Developed an automated data-transformation utility to parse and convert NBR telemetry into structured Excel reports.',
    ],
  },
  {
    company: 'TunicaLabs Media Pvt Ltd',
    role: 'Software Developer (Intern)',
    year: '2022',
    location: 'Mumbai, India',
    categories: ['React', 'Next.js', 'Agile Methodology', 'Frontend'],
    desc: [
      'Collaborated on the enterprise James Hardie international web portal utilizing Next.js.',
      'Built modular, reusable UI components and streamlined client-side API integrations.',
      'Active participant in agile sprint cycles, daily standups, and ticket resolution via Jira.',
    ],
  },
];

export default function UniverseHUD() {
  const { activeSection, isZoomed, activeMarker, resetToOrbit } = useUniverseStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Contact Form State
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSent, setIsSent] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Reset scroll position and handle ESC key listener
  useEffect(() => {
    if (isZoomed) {
      document.body.style.overflow = 'hidden';
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    } else {
      document.body.style.overflow = 'auto';
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isZoomed) {
        resetToOrbit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isZoomed, activeSection, resetToOrbit]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setIsSent(true);
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setIsSent(false), 5000);
    }, 800);
  };

  return (
    <>
      {/* ========================================================= */}
      {/* 1. ORBIT HUD BAR (Visible when in wide orbit view) */}
      {/* ========================================================= */}
      {!isZoomed && (
        <div className="fixed inset-0 pointer-events-none z-20 p-4 md:p-8 flex flex-col justify-between">
          <header className="flex justify-between items-center pointer-events-auto">
            <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800/80 backdrop-blur-xl px-4 py-2 rounded-full shadow-2xl">
              <Compass
                className="w-4 h-4 text-cyan-400 animate-spin"
                style={{ animationDuration: '14s' }}
              />
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-mono font-medium tracking-widest text-slate-200 uppercase">
                  Earth Orbit // Deep Space Navigation
                </span>
              </div>
            </div>
          </header>

          <div className="self-center bg-slate-950/80 border border-slate-800 backdrop-blur-md px-5 py-2.5 rounded-full text-slate-300 text-xs font-mono tracking-wider animate-bounce pointer-events-none mb-4 shadow-xl">
            Click any beacon or section text on the globe to explore
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. FULL-SCREEN DEDICATED CONTENT VIEW PAGE (Zoomed state) */}
      {/* ========================================================= */}
      {isZoomed && (
        <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-3xl flex flex-col pointer-events-auto text-slate-100 overflow-hidden animate-in fade-in duration-300">
          
          {/* Top Sticky Bar */}
          <nav className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <div className="text-xs font-mono">
                <span className="text-cyan-400 font-bold uppercase tracking-wider">
                  Station // {activeMarker?.city || activeSection}
                </span>
                {activeMarker && (
                  <span className="text-slate-500 hidden sm:inline ml-2">
                    ({activeMarker.lat.toFixed(2)}° N, {activeMarker.lon.toFixed(2)}° E)
                  </span>
                )}
              </div>
            </div>

            {/* Back to Orbit Action Button */}
            <button
              onClick={resetToOrbit}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-slate-200 hover:text-white rounded-full text-xs font-mono font-semibold transition-all shadow-md cursor-pointer group"
            >
              <RotateCcw className="w-3.5 h-3.5 text-cyan-400 group-hover:-rotate-90 transition-transform duration-300" />
              <span>Return to Orbit</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 rounded text-[10px] bg-slate-800 border border-slate-700 text-slate-400">
                ESC
              </kbd>
            </button>
          </nav>

          {/* Main Content View Container (Centered & Distraction-Free) */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto overscroll-contain px-4 py-8 md:py-14"
          >
            <main className="max-w-4xl mx-auto w-full">
              
              {/* SECTION: SKILLS */}
              {activeSection === 'SKILLS' && (
                <section className="space-y-10 animate-in fade-in-50 duration-500">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono mb-3">
                      <Code2 className="w-3.5 h-3.5" />
                      <span>ARSENAL & DIGITAL DEXTERITY</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4 font-mono">
                      Skills & Tech Stack
                    </h1>
                    <p className="text-slate-400 text-base md:text-lg leading-relaxed">
                      A curated breakdown of programming languages, modern frameworks, database paradigms, and development tools I employ to engineer scalable, high-performance web systems.
                    </p>
                  </div>

                  {/* Core Technologies Progress Meters */}
                  <div className="p-6 md:p-8 rounded-2xl bg-slate-900/60 border border-slate-800/80 shadow-xl space-y-6">
                    <h3 className="text-sm font-mono uppercase tracking-wider text-cyan-400 font-semibold mb-4">
                      Core Technology Competencies
                    </h3>
                    <div className="space-y-5">
                      {coreSkills.map((skill) => (
                        <div key={skill.name}>
                          <div className="flex justify-between items-center text-xs font-mono mb-1.5">
                            <span className="font-semibold text-slate-200">{skill.name}</span>
                            <span className="text-slate-400">
                              {skill.level} <span className="text-cyan-400 font-bold ml-1">({skill.percentage}%)</span>
                            </span>
                          </div>
                          <div className="h-2 w-full bg-slate-800/80 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${skill.color} rounded-full transition-all duration-1000 ease-out`}
                              style={{ width: `${skill.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Categorized Skills Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                      <h4 className="text-sm font-mono text-cyan-400 font-semibold uppercase tracking-wider mb-3">
                        Frontend Engineering
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {['Next.js 14', 'React 18', 'TypeScript', 'Tailwind CSS', 'Redux Toolkit', 'WebGL / Three.js', 'React Three Fiber', 'GSAP', 'HTML5 / CSS3'].map(
                          (tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-1 text-xs font-mono rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/60"
                            >
                              {tag}
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                      <h4 className="text-sm font-mono text-cyan-400 font-semibold uppercase tracking-wider mb-3">
                        Backend & Architecture
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {['Node.js', 'Express.js', 'PHP / Laravel', 'PostgreSQL', 'MongoDB', 'Prisma ORM', 'SQLite', 'RESTful APIs', 'MVC Architecture'].map(
                          (tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-1 text-xs font-mono rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/60"
                            >
                              {tag}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* SECTION: EXPERIENCE */}
              {activeSection === 'EXPERIENCE' && (
                <section className="space-y-10 animate-in fade-in-50 duration-500">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono mb-3">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>CAREER ORBIT // PROFESSIONAL TIMELINE</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4 font-mono">
                      Work Experience
                    </h1>
                    <p className="text-slate-400 text-base md:text-lg leading-relaxed">
                      A chronology of engineering responsibilities, production web architectures, and collaborative milestones across software companies.
                    </p>
                  </div>

                  <div className="space-y-6">
                    {experiencesData.map((exp, index) => (
                      <article
                        key={exp.company}
                        className="p-6 md:p-8 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-cyan-500/30 transition-all shadow-xl"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
                          <div>
                            <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-semibold">
                              {exp.role}
                            </span>
                            <h2 className="text-xl md:text-2xl font-bold text-white font-mono">
                              {exp.company}
                            </h2>
                          </div>
                          <div className="text-xs font-mono text-slate-400 text-left md:text-right">
                            <span className="inline-block px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-300 mb-1">
                              {exp.year}
                            </span>
                            <div>{exp.location}</div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-5">
                          {exp.categories.map((cat) => (
                            <span
                              key={cat}
                              className="px-2 py-0.5 text-[11px] font-mono rounded bg-slate-800/60 text-slate-300 border border-slate-700/50"
                            >
                              {cat}
                            </span>
                          ))}
                        </div>

                        <ul className="space-y-2 text-sm text-slate-300 leading-relaxed list-disc list-inside">
                          {exp.desc.map((bullet, i) => (
                            <li key={i} className="text-slate-300">
                              <span className="text-slate-300">{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* SECTION: PROJECTS */}
              {activeSection === 'PROJECTS' && (
                <section className="space-y-10 animate-in fade-in-50 duration-500">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono mb-3">
                      <FolderGit2 className="w-3.5 h-3.5" />
                      <span>SHOWCASE & DIGITAL LABS</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4 font-mono">
                      Featured Projects
                    </h1>
                    <p className="text-slate-400 text-base md:text-lg leading-relaxed">
                      Real-world full-stack web applications, interactive frontends, and backend services shipped with clean code and modern UX.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {ProjectData.map((project, idx) => (
                      <article
                        key={idx}
                        className="flex flex-col justify-between p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-cyan-500/40 transition-all shadow-xl group"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[11px] font-mono text-cyan-400 font-semibold uppercase tracking-wider">
                              {project.projectType}
                            </span>
                          </div>
                          <h3 className="text-xl font-bold text-white font-mono mb-2 group-hover:text-cyan-300 transition-colors">
                            {project.projectName}
                          </h3>

                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {project.technologies.slice(0, 5).map((tech) => (
                              <span
                                key={tech}
                                className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-800/80 text-slate-300 border border-slate-700/50"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>

                          <ul className="space-y-1.5 text-xs text-slate-400 leading-relaxed mb-6">
                            {project.description.slice(0, 2).map((desc, i) => (
                              <li key={i} className="line-clamp-2">
                                • {desc}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex items-center gap-2 pt-4 border-t border-slate-800/80 text-xs font-mono">
                          {project.liveSite && (
                            <a
                              href={project.liveSite}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 transition-colors"
                            >
                              <span>Live Site</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {project.clientCode && (
                            <a
                              href={project.clientCode}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                            >
                              <Github className="w-3 h-3" />
                              <span>Client</span>
                            </a>
                          )}
                          {project.serverCode && (
                            <a
                              href={project.serverCode}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                            >
                              <Github className="w-3 h-3" />
                              <span>Server</span>
                            </a>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* SECTION: CONTACT */}
              {activeSection === 'CONTACT' && (
                <section className="space-y-10 animate-in fade-in-50 duration-500">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono mb-3">
                      <Mail className="w-3.5 h-3.5" />
                      <span>TRANSMISSION TERMINAL // DIRECT CHANNELS</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4 font-mono">
                      Command & Contact
                    </h1>
                    <p className="text-slate-400 text-base md:text-lg leading-relaxed">
                      Have an ambitious project, full-stack opportunity, or architectural inquiry? Transmit a direct frequency below.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Contact Form */}
                    <div className="p-6 md:p-8 rounded-2xl bg-slate-900/60 border border-slate-800/80 shadow-xl">
                      <h3 className="text-sm font-mono text-cyan-400 uppercase tracking-wider font-semibold mb-6">
                        Send Frequency Message
                      </h3>

                      {isSent ? (
                        <div className="p-6 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 flex items-center gap-3">
                          <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
                          <div className="text-xs font-mono">
                            Transmission successfully delivered. I will respond to your frequency shortly.
                          </div>
                        </div>
                      ) : (
                        <form onSubmit={handleContactSubmit} className="space-y-4 text-xs font-mono">
                          <div>
                            <label className="block text-slate-400 mb-1.5">FULL NAME</label>
                            <input
                              type="text"
                              required
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              placeholder="e.g. John Doe"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors"
                            />
                          </div>

                          <div>
                            <label className="block text-slate-400 mb-1.5">EMAIL ADDRESS</label>
                            <input
                              type="email"
                              required
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              placeholder="you@domain.com"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors"
                            />
                          </div>

                          <div>
                            <label className="block text-slate-400 mb-1.5">TRANSMISSION MESSAGE</label>
                            <textarea
                              required
                              rows={4}
                              value={formData.message}
                              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                              placeholder="Write your message here..."
                              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-400 transition-colors resize-none"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={isSending}
                            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold transition-all shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{isSending ? 'Transmitting...' : 'Send Transmission'}</span>
                          </button>
                        </form>
                      )}
                    </div>

                    {/* Coordinates & Direct Links */}
                    <div className="space-y-6">
                      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-4">
                        <h4 className="text-sm font-mono text-cyan-400 font-semibold uppercase tracking-wider">
                          Station Coordinates
                        </h4>

                        <div className="flex items-start gap-3.5 text-xs font-mono text-slate-300">
                          <MapPin className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <div className="text-slate-400 text-[10px]">PHYSICAL BASE</div>
                            <div>Cha-95/2/B, North Badda, Dhaka, Bangladesh</div>
                          </div>
                        </div>

                        <div className="flex items-start gap-3.5 text-xs font-mono text-slate-300">
                          <Phone className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <div className="text-slate-400 text-[10px]">PHONE FREQUENCY</div>
                            <div>+88 01685445764</div>
                          </div>
                        </div>

                        <div className="flex items-start gap-3.5 text-xs font-mono text-slate-300">
                          <Mail className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <div className="text-slate-400 text-[10px]">DIRECT EMAIL</div>
                            <div className="text-cyan-300">mdpervejhossain0@gmail.com</div>
                          </div>
                        </div>
                      </div>

                      {/* Social Signals */}
                      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                        <h4 className="text-sm font-mono text-cyan-400 font-semibold uppercase tracking-wider mb-4">
                          Digital Networks
                        </h4>
                        <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                          <a
                            href="https://github.com/Pervej0"
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white transition-colors"
                          >
                            <Github className="w-4 h-4 text-slate-400" />
                            <span>GitHub</span>
                          </a>
                          <a
                            href="https://www.linkedin.com/in/md-pervej-hossain/"
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white transition-colors"
                          >
                            <Linkedin className="w-4 h-4 text-slate-400" />
                            <span>LinkedIn</span>
                          </a>
                          <a
                            href="https://x.com/Pervej00"
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white transition-colors"
                          >
                            <Twitter className="w-4 h-4 text-slate-400" />
                            <span>Twitter / X</span>
                          </a>
                          <a
                            href="https://www.facebook.com/pervej0/"
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white transition-colors"
                          >
                            <Sparkles className="w-4 h-4 text-slate-400" />
                            <span>Facebook</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* End of Section Return Action */}
              <div className="mt-16 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
                <span>STATION DATA // END OF TRANSMISSION</span>
                <button
                  onClick={resetToOrbit}
                  className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Return to World Orbit View</span>
                </button>
              </div>

            </main>
          </div>
        </div>
      )}
    </>
  );
}
