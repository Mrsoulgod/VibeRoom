import React, { useEffect, useState } from 'react';
import { ArrowRight, Radio } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';

interface PlatformSlide {
  id: string;
  name: string;
  eyebrow: string;
  summary: string;
  factLine: string;
  imageUrl: string;
}

const PLATFORM_SLIDES: PlatformSlide[] = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    eyebrow: 'You shipped your app with',
    summary:
      'Terminal agents build at midnight speed. Bring what Claude wrote into VibeRoom so real humans test it, roast your UX, and become your first regulars.',
    factLine: 'Live 24h feedback promise · Daily Vibe Bar (1–2 PM ET) · 100% builder ownership.',
    imageUrl: '/hero/bg-brick-campus.jpg',
  },
  {
    id: 'cursor',
    name: 'Cursor',
    eyebrow: 'You shipped your app with',
    summary:
      'Spun up a full SaaS over a weekend? Leave empty analytics closed — drop your link in VibeRoom and pair live on screen share with builders who care.',
    factLine: 'Instant 1-on-1 screen-share tables · Auto-scrubbed .env keys before sharing.',
    imageUrl: '/hero/bg-night-loft.jpg',
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    eyebrow: 'You shipped your app with',
    summary:
      'Agentic workflows turn wild ideas into working web apps fast. Now meet co-builders, review two peer projects, and climb the Homepage Spotlight.',
    factLine: 'Give 2 honest reviews to unlock your drop · Friends-only DM & Squads of 5.',
    imageUrl: '/hero/bg-library-hall.jpg',
  },
  {
    id: 'lovable',
    name: 'Lovable',
    eyebrow: 'You shipped your app with',
    summary:
      'Prompt-crafted interfaces look crisp on day one — get blunt 30-second human reactions on onboarding and pricing before your public launch.',
    factLine: 'One-tap app reactions · Roast My App threads · Weekly free hackathons.',
    imageUrl: '/hero/bg-rooftop-dusk.jpg',
  },
  {
    id: 'codex',
    name: 'Codex',
    eyebrow: 'You shipped your app with',
    summary:
      'Built an arcade game, micro-SaaS, or developer CLI in hours? Publish a sandboxed playable preview and watch members test and remix it live.',
    factLine: '46+ browser game sandboxes · Maker attribution on every remix.',
    imageUrl: '/hero/bg-arcade-alley.jpg',
  },
  {
    id: 'bolt',
    name: 'Bolt.new',
    eyebrow: 'You shipped your app with',
    summary:
      'Deployed straight from your browser? Pull up a stool at tonight’s Vibe Hour and trade real user feedback instead of shouting into social feeds.',
    factLine: 'Auto timezone conversion worldwide · Zero bots, zero fake stats.',
    imageUrl: '/hero/bg-brick-campus.jpg',
  },
  {
    id: 'windsurf',
    name: 'Windsurf',
    eyebrow: 'You shipped your app with',
    summary:
      'Refactored half a codebase at 2 AM? Drop what broke into Stuck Right Now and unblock edge cases alongside someone awake building too.',
    factLine: 'Stack-matched peer help · Threaded snapshots & prompt critiques.',
    imageUrl: '/hero/bg-night-loft.jpg',
  },
  {
    id: 'replit',
    name: 'Replit',
    eyebrow: 'You shipped your app with',
    summary:
      'Turn weekend prototypes into finished products with weekly theme challenges, squad accountability streaks, and real builder friendships.',
    factLine: 'Free forever for solo builders · Safe 18+ club with report & block.',
    imageUrl: '/hero/bg-rooftop-dusk.jpg',
  },
  {
    id: 'v0',
    name: 'v0',
    eyebrow: 'You shipped your app with',
    summary:
      'Clean UI blocks deserve real traffic. Showcase your deployed URL, core features, and target audience in today’s multi-app Vibe Bar window.',
    factLine: 'Multi-category showcase · SaaS, AI tools, DevTools, Fintech & Games.',
    imageUrl: '/hero/bg-library-hall.jpg',
  },
];

const SLIDE_MS = 5200;

export function PlatformHero() {
  const { setAuthModalOpen } = useAuth();
  const [activeIdx, setActiveIdx] = useState(0);
  const [makingInput, setMakingInput] = useState('');
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PLATFORM_SLIDES.length);
    }, SLIDE_MS);
    return () => window.clearInterval(t);
  }, [paused]);

  const current = PLATFORM_SLIDES[activeIdx]!;

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (makingInput.trim()) {
      try {
        localStorage.setItem('viberoom_pending_making', makingInput.trim());
      } catch {
        // Ignore storage errors
      }
    }
    setAuthModalOpen(true);
  };

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex min-h-[92vh] w-full flex-col justify-between overflow-hidden bg-[#070907]"
    >
      {/* CROSSFADING FULL-BLEED CINEMATIC PHOTOGRAPHY */}
      <div className="pointer-events-none absolute inset-0">
        {PLATFORM_SLIDES.map((slide, idx) => (
          <img
            key={slide.id}
            src={slide.imageUrl}
            alt={`${slide.name} studio backdrop`}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${
              idx === activeIdx ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
            }`}
          />
        ))}
        {/* Atmospheric Editorial Dark Scrim for Crisp Cream Typography */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#070907]/90 via-[#070907]/58 to-[#070907]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070907] via-transparent to-[#070907]/65" />
      </div>

      {/* FLOATING CREAM PILL NAVBAR (Inspired by reference layout) */}
      <header className="relative z-30 mx-auto w-full max-w-5xl px-4 pt-5 sm:px-6">
        <div className="flex items-center justify-between rounded-full border border-[#141711]/15 bg-[#f7f4ec]/95 px-4 py-2 text-[#141711] shadow-[0_14px_40px_rgba(0,0,0,0.45)] backdrop-blur-md sm:px-5">
          <div className="flex items-center gap-2">
            <span className="vibe-accent-grad flex h-7 w-7 items-center justify-center rounded-full border border-[#141711]">
              <Radio className="h-3.5 w-3.5" />
            </span>
            <span className="font-display text-base font-black tracking-tight">VibeRoom</span>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-neutral-700 md:flex">
            <a href="#scrolly-features" className="transition hover:text-[#141711]">
              Blueprint
            </a>
            <a href="#vibe-hour" className="transition hover:text-[#141711]">
              Vibe Hour
            </a>
            <a href="#just-shipped" className="transition hover:text-[#141711]">
              Just Shipped
            </a>
            <a href="#stuck-now" className="transition hover:text-[#141711]">
              Stuck Board
            </a>
            <a href="#hackathon" className="transition hover:text-[#141711]">
              Hackathon
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="hidden rounded-full px-3 py-1.5 text-xs font-bold text-neutral-700 hover:bg-black/5 sm:inline-block"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141711] px-4 py-1.5 text-xs font-bold text-[#f7f4ec] transition hover:bg-[#232b1c]"
            >
              Join free
              <ArrowRight className="h-3.5 w-3.5 text-[#8ce619]" />
            </button>
          </div>
        </div>
      </header>

      {/* HERO MAIN COPY & SINGLE FOCUSED INPUT */}
      <div className="relative z-20 mx-auto w-full max-w-6xl px-4 py-12 sm:px-8 lg:py-16">
        <div key={current.id} className="animate-fade-up max-w-2xl space-y-4">
          <p className="text-sm font-medium tracking-wide text-[#e5e0d3]/90 sm:text-base">
            {current.eyebrow}
          </p>

          <h1 className="font-editorial text-5xl font-black tracking-tight text-[#f7f4ec] sm:text-7xl lg:text-[5.25rem] lg:leading-[0.95]">
            {current.name}
            <span className="text-[#facc15]">.</span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[#ece8dc]/90 sm:text-base">
            {current.summary}
          </p>

          <p className="font-mono text-[11px] text-[#cfd6c8]/75">
            {current.factLine}
          </p>

          {/* Compact Single Input + Cream Pill CTA */}
          <form
            onSubmit={handleJoin}
            className="mt-4 flex max-w-lg flex-col gap-2 rounded-2xl border border-white/20 bg-black/55 p-1.5 backdrop-blur-md sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={makingInput}
              onChange={(e) => setMakingInput(e.target.value)}
              placeholder={`What are you making in ${current.name}?`}
              aria-label="What are you making?"
              className="flex-1 bg-transparent px-3.5 py-2 text-xs text-white placeholder-[#b7c0b0]/75 focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#f7f4ec] px-5 py-2.5 text-xs font-black text-[#141711] shadow transition hover:bg-[#8ce619] sm:text-sm"
            >
              Join the room
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* BOTTOM HORIZONTAL PLATFORM SWITCHER BAR (Matches reference tabs + underline) */}
      <div className="relative z-20 mx-auto w-full max-w-6xl px-4 pb-6 sm:px-8">
        <div className="flex gap-5 overflow-x-auto pb-1 no-scrollbar">
          {PLATFORM_SLIDES.map((slide, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setPaused(true);
                }}
                className="group relative min-w-[82px] shrink-0 pt-3 text-left transition"
              >
                <span className="absolute inset-x-0 top-0 h-[2px] bg-white/15" />
                {active && (
                  <span
                    key={`bar-${slide.id}`}
                    className="absolute left-0 top-0 h-[2px] bg-[#facc15]"
                    style={{
                      width: '100%',
                      animation: paused ? 'none' : `heroProgressFill ${SLIDE_MS}ms linear forwards`,
                    }}
                  />
                )}
                <span
                  className={`block text-xs font-semibold transition ${
                    active ? 'text-[#f7f4ec]' : 'text-[#b7c0b0]/65 group-hover:text-[#f7f4ec]'
                  }`}
                >
                  {slide.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
