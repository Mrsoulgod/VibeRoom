import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Clock,
  ExternalLink,
  Flame,
  Layers,
  Lock,
  Radio,
  ShieldCheck,
  Smartphone,
  Trophy,
  Users,
  Video,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { Footer } from '../components/Footer.js';
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';

const WORKFLOW_PILLARS = [
  {
    step: '01 · BUILD IN THE OPEN',
    badge: 'IRON MAN WORKSHOP MODE',
    title: 'Never launch to an empty room.',
    summary:
      'Put your SaaS, AI workflow, dev CLI, fintech app, or game into The Daily Vibe Bar — complete with thumbnail, live link, core features & target user.',
    detail: 'Instead of building in isolation, let real builders inspect your prototype in 30 seconds.',
    videoUrl: '/videos/stark-build.mp4',
    hudTag: 'HUD // MULTI-APP LAB ACTIVE',
    accent: 'bg-[#8ce619] text-[#141711]',
  },
  {
    step: '02 · PRE-SHARE SECURITY',
    badge: 'AUTO-SCRUBBED',
    title: 'Built-in API key & secret guard.',
    summary:
      'Prompts, chat lines, and DOM snapshots pass through regex and entropy scrubbing before reaching other builders.',
    detail: 'Every live screen-share table starts with an explicit .env & secret check before video turns on.',
    videoUrl: '/videos/hud-glasses-code.mp4',
    hudTag: 'SHIELD // ENTROPY & REGEX GUARD',
    accent: 'bg-[#facc15] text-[#141711]',
  },
  {
    step: '03 · GIVE BEFORE YOU GET',
    badge: '2 REVIEWS = 1 SPOTLIGHT',
    title: 'Guaranteed eyes on your product.',
    summary:
      'Try and critique two live apps in the feed to boost your own visibility on the Spotlight Dashboard.',
    detail: 'Reputation-weighted feedback rewards helpful builders instead of noisy self-promotion.',
    videoUrl: '/videos/live-ship-code.mp4',
    hudTag: 'STREAM // PEER CODE & UX CRITIQUE',
    accent: 'bg-[#f3eedc] text-[#141711]',
  },
  {
    step: '04 · DAILY VIBE BAR',
    badge: '1 HOUR · GLOBAL CLOCK',
    title: 'One synchronized daily hour worldwide.',
    summary:
      '1:00 PM – 2:00 PM US Eastern is converted automatically to your country timezone so every builder shows up together.',
    detail: 'O(1) sharded pairing matches critics, helpers, and co-founders into 1-on-1 screen-share tables.',
    videoUrl: '/videos/arc-sync.mp4',
    hudTag: 'SYNC // 64 SHARDS · GLOBAL PULSE',
    accent: 'bg-[#ff6242] text-white',
  },
];

const ROADMAP_STAGES = [
  {
    stage: '1. Test',
    what: 'Daily Vibe Bar sessions where builders inspect live apps by thumbnail, deployed link, features, and target user.',
    gate: 'Move on when builders return unprompted and swap actionable feedback.',
    badge: 'ACTIVE NOW',
  },
  {
    stage: '2. Build',
    what: 'Builder profiles, Built-With posts, structured Roast My App critiques, accepted friends, report & block.',
    gate: 'Move on when new launches reliably receive real human feedback within 24 hours.',
    badge: 'STAGE 2',
  },
  {
    stage: '3. Try & Iterate',
    what: 'Instant browser app sandboxes, Vibe Bar live feedback loops, remix credit, and spotlight leaderboards.',
    gate: 'Move on when members try apps daily and ship iterative improvements.',
    badge: 'STAGE 3',
  },
  {
    stage: '4. Grow',
    what: 'Sharded 1-on-1 live tables, automatic stack matching, Squads of 5, and weekly free hackathons.',
    gate: 'Move on when Vibe Bar tables and hackathon cohorts stay consistently full.',
    badge: 'STAGE 4',
  },
];

export function LandingPage() {
  const { setAuthModalOpen } = useAuth();
  const heroTrackRef = useRef<HTMLDivElement | null>(null);
  const [heroProgress, setHeroProgress] = useState(0);
  const barSchedule = getVibeBarSchedule();

  // Interactive 30-second multi-app preview card + active moving Workshop Video reel
  const [previewTab, setPreviewTab] = useState<'features' | 'audience' | 'critique'>('features');
  const [quickReaction, setQuickReaction] = useState<string | null>(null);
  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const [pillarPinned, setPillarPinned] = useState(false);

  useEffect(() => {
    if (pillarPinned) return;
    const t = window.setInterval(() => {
      setActivePillarIdx((i) => (i + 1) % WORKFLOW_PILLARS.length);
    }, 6500);
    return () => window.clearInterval(t);
  }, [pillarPinned]);

  const activePillar = WORKFLOW_PILLARS[activePillarIdx]!;

  useEffect(() => {
    let raf = 0;
    const updateHero = () => {
      const el = heroTrackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight);
      const scrolled = Math.max(0, -rect.top);
      setHeroProgress(Math.max(0, Math.min(1, scrolled / total)));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateHero);
    };
    updateHero();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0d0a] text-[#f3efe4]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#f3eedc]/10 bg-[#0b0d0a]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="vibe-accent-grad flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#141711] vibe-stamp-shadow">
              <Radio className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-[#f3efe4]">
              VibeRoom
            </span>
            <span className="hidden rounded border border-[#facc15]/40 bg-[#facc15]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#facc15] sm:inline">
              18+ BUILDER CLUB
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-[#9da694] md:flex">
            <a href="#how-it-works" className="transition hover:text-[#8ce619]">
              How It Works
            </a>
            <a href="#vibe-bar" className="transition hover:text-[#8ce619]">
              The Vibe Bar
            </a>
            <a href="#roadmap" className="transition hover:text-[#8ce619]">
              Roadmap
            </a>
            <a href="#safety" className="transition hover:text-[#facc15]">
              Rules &amp; Safety
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-lg border border-white/15 bg-[#151913] px-3.5 py-1.5 text-xs font-semibold text-[#f3efe4] transition hover:border-[#8ce619]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="vibe-yellow-grad rounded-lg border-2 border-[#141711] px-4 py-1.5 text-xs font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
            >
              Join Free
            </button>
          </div>
        </div>
      </header>

      {/* FIRST-SLIDE ONLY FULL-BLEED BACKGROUND BANNER (WIPES CLEANLY ON SCROLL) */}
      <section
        ref={heroTrackRef}
        className="relative flex min-h-[calc(100vh-3.5rem)] items-center overflow-hidden border-b border-white/10"
      >
        {/* Background photo/video banner present strictly on Slide 1; fades & glides out as user scrolls */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            opacity: Math.max(0, 1 - heroProgress * 1.35),
            transform: `translate3d(0, ${Math.round(-heroProgress * 56)}px, 0) scale(${(1 + heroProgress * 0.08).toFixed(3)})`,
            transition: 'opacity 60ms linear',
          }}
        >
          <img
            src="/hero/late-night-builder.jpg"
            alt=""
            className="h-full w-full object-cover object-center"
          />
          {/* Rich editorial green-black scrim for crisp readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b0d0a]/75 via-[#0b0d0a]/60 to-[#0b0d0a]" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 75% 65% at 50% 42%, rgba(140, 230, 25, 0.14), rgba(11, 13, 10, 0.65) 75%)',
            }}
          />
        </div>

        {/* Slide 1 Foreground Content */}
        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-4 py-16 text-center sm:px-6">
          <div className="inline-flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#141711] bg-[#f3eedc] px-3.5 py-1 font-mono text-[11px] font-bold text-[#141711] vibe-stamp-lime">
              <span className="animate-soft-pulse h-2 w-2 rounded-full bg-[#65c80d]" />
              BUILT WITH CLAUDE CODE · ANTIGRAVITY · CURSOR · LOVABLE
            </span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-black tracking-tight text-[#f3efe4] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-7xl">
            Ship any AI app.{' '}
            <span className="mt-2 inline-block -rotate-1 bg-[#facc15] px-3 py-0.5 text-[#141711] vibe-stamp-lime">
              Get real users &amp; feedback daily.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-[#e3e9de] drop-shadow sm:text-lg">
            Building with AI is easy now — getting anyone to care is hard. Drop your live app in The Daily Vibe Bar, meet builders 1-on-1 on screen share, and get real human feedback within 24 hours.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="vibe-accent-grad inline-flex items-center gap-2 rounded-xl border-2 border-[#141711] px-7 py-3.5 text-sm font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
            >
              Enter VibeRoom (Free)
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="#vibe-bar"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-[#f3eedc]/30 bg-[#0b0d0a]/80 px-5 py-3.5 text-sm font-semibold text-[#f3efe4] backdrop-blur-md transition hover:border-[#facc15]"
            >
              Daily Vibe Bar ({barSchedule.localStartFormatted}–{barSchedule.localEndFormatted})
              <ArrowDown className="h-4 w-4 text-[#facc15]" />
            </a>
          </div>

          <a
            href="#how-it-works"
            className="mt-14 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-4 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#c6cebf] backdrop-blur-sm transition hover:border-[#8ce619] hover:text-[#8ce619]"
          >
            Scroll past banner to explore
            <ArrowDown className="h-3 w-3 animate-bounce" />
          </a>
        </div>
      </section>

      {/* SECTION 1: MOVING WORKSHOP / STARK-STYLE VIDEO THEATER (REPLACING STATIC BOXES) */}
      <section id="how-it-works" className="vibe-cork-surface border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block -rotate-1 rounded bg-[#facc15] px-2.5 py-0.5 font-mono text-[11px] font-black text-[#141711]">
                HOW VIBEROOM WORKS · LIVE WORKSHOP
              </span>
              <h2 className="mt-2 font-display text-3xl font-black text-[#f3efe4] sm:text-4xl">
                Built for makers building in real time.
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#b2bbab]">
              Tap any stage below to switch the live workshop feed — SaaS tools, AI pipelines, dev utilities, fintech products, and games all get human eyes fast.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-stretch">
            {/* LEFT 7 COLS: LIVE MOVING VIDEO HUD STAGE */}
            <div className="lg:col-span-7 relative overflow-hidden vibe-zine-cut border-2 border-[#8ce619]/45 bg-[#070a06] shadow-[0_24px_60px_rgba(0,0,0,0.8)]">
              <video
                key={activePillar.videoUrl}
                src={activePillar.videoUrl}
                autoPlay
                loop
                muted
                playsInline
                className="h-[380px] w-full object-cover sm:h-[460px]"
              />

              {/* Subtle HUD vignette & Stark workshop corner brackets */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070a06] via-[#070a06]/25 to-[#070a06]/45" />
              <div className="vibe-crt-scanlines pointer-events-none absolute inset-0 opacity-50" />
              <div className="pointer-events-none absolute left-4 top-4 h-5 w-5 border-l-2 border-t-2 border-[#8ce619]" />
              <div className="pointer-events-none absolute right-4 top-4 h-5 w-5 border-r-2 border-t-2 border-[#8ce619]" />
              <div className="pointer-events-none absolute bottom-4 left-4 h-5 w-5 border-b-2 border-l-2 border-[#facc15]" />
              <div className="pointer-events-none absolute bottom-4 right-4 h-5 w-5 border-b-2 border-r-2 border-[#facc15]" />

              {/* Top Telemetry Pill */}
              <div className="absolute inset-x-6 top-5 flex items-center justify-between font-mono text-[10px]">
                <span className="inline-flex items-center gap-1.5 rounded bg-black/75 px-2.5 py-1 font-bold text-[#8ce619] backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#8ce619]" />
                  {activePillar.hudTag}
                </span>
                <span className={`rounded px-2 py-0.5 font-black ${activePillar.accent}`}>
                  {activePillar.badge}
                </span>
              </div>

              {/* Bottom Kinetic Caption Overlay */}
              <div
                key={activePillar.step}
                className="animate-fade-up absolute inset-x-6 bottom-6 space-y-1.5"
              >
                <div className="font-mono text-[10px] font-bold text-[#facc15]">
                  {activePillar.step}
                </div>
                <h3 className="font-display text-2xl font-black text-white sm:text-3xl">
                  {activePillar.title}
                </h3>
                <p className="max-w-xl text-xs leading-relaxed text-[#e0e6db] sm:text-sm">
                  {activePillar.summary}
                </p>
              </div>
            </div>

            {/* RIGHT 5 COLS: TACTILE INTERACTIVE STAGE RAIL */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-3">
              {WORKFLOW_PILLARS.map((item, idx) => {
                const active = idx === activePillarIdx;
                const tilts = ['tilt-n05 vibe-zine-cut', 'tilt-p05 vibe-zine-cut-alt', 'tilt-n05 vibe-zine-cut-alt', 'tilt-p05 vibe-zine-cut'];
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => {
                      setPillarPinned(true);
                      setActivePillarIdx(idx);
                    }}
                    className={`vibe-tilt-card ${tilts[idx % tilts.length]} flex-1 border-2 p-4 text-left transition ${
                      active
                        ? 'border-[#8ce619] bg-[#f3eedc] text-[#141711] vibe-stamp-lime'
                        : 'border-white/12 bg-[#121610]/95 text-[#f3efe4] hover:border-[#facc15]/60 vibe-stamp-shadow'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-black">
                      <span className={active ? 'text-neutral-700' : 'text-[#8ce619]'}>
                        {item.step}
                      </span>
                      <span className={`rounded px-2 py-0.5 ${item.accent}`}>{item.badge}</span>
                    </div>
                    <div className="mt-1.5 font-display text-base font-black">
                      {item.title}
                    </div>
                    <p
                      className={`mt-1 text-[11px] leading-snug ${
                        active ? 'text-neutral-800' : 'text-[#9da694]'
                      }`}
                    >
                      {item.detail}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE VIBE BAR (DAILY 1-2 PM US TIME -> LOCAL COUNTRY TIME) */}
      <section id="vibe-bar" className="vibe-grid-bg border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8ce619]/40 bg-[#8ce619]/10 px-3 py-1 font-mono text-[11px] font-bold text-[#8ce619]">
              <Clock className="h-3.5 w-3.5" />
              THE VIBE BAR · DAILY {barSchedule.usWindowFormatted} ({barSchedule.localStartFormatted} – {barSchedule.localEndFormatted} FOR YOU)
            </span>
            <h2 className="font-display text-3xl font-black text-[#f3efe4] sm:text-4xl">
              One packed daily Vibe Bar window with live app cards.
            </h2>
            <p className="text-sm text-[#b7c0b0]">
              Open once daily from <strong>{barSchedule.usWindowFormatted}</strong> (US Eastern) — auto-converted to your clock (<strong>{barSchedule.localStartFormatted} – {barSchedule.localEndFormatted}</strong>). Browse checked-in apps by category, open their deployed links, and hop straight into a 1-on-1 critique or co-build table.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { min: '5 MIN', title: 'List Your App', desc: 'Add thumbnail, deployed link, core features & who it is for.', bg: 'bg-[#facc15] text-[#141711]', tilt: 'tilt-n1 vibe-zine-cut' },
                { min: '20 MIN', title: 'Critique & Pair', desc: 'Inspect a builder’s app live and screen share fixes together.', bg: 'bg-[#8ce619] text-[#141711]', tilt: 'tilt-p05 vibe-zine-cut-alt' },
                { min: '20 MIN', title: 'Rotate Seats', desc: 'Meet a second maker from another category or stack.', bg: 'bg-[#f3eedc] text-[#141711]', tilt: 'tilt-n05 vibe-zine-cut-alt' },
                { min: '15 MIN', title: 'Wrap & Connect', desc: 'Ship your fix update & add helpful reviewers as friends.', bg: 'bg-[#ff6242] text-white', tilt: 'tilt-p1 vibe-zine-cut' },
              ].map((slot) => (
                <div
                  key={slot.title}
                  className={`vibe-tilt-card ${slot.tilt} border-2 border-[#f3eedc]/15 bg-[#121610] p-4 vibe-stamp-shadow`}
                >
                  <span className={`inline-block rounded px-2 py-0.5 font-mono text-[10px] font-black ${slot.bg}`}>
                    {slot.min}
                  </span>
                  <h3 className="mt-2 text-base font-extrabold text-[#f3efe4]">{slot.title}</h3>
                  <p className="mt-1 text-xs text-[#9da694]">{slot.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Sample Vibe Bar App Card */}
          <div className="lg:col-span-5 vibe-paper-note vibe-tape-strip vibe-tilt-card tilt-p1 vibe-zine-cut p-5 space-y-4">
            <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-neutral-700">
              <span>SAMPLE VIBE BAR APP CARD</span>
              <span className="rounded bg-[#141711] px-2 py-0.5 text-[#8ce619]">FINTECH · SAAS</span>
            </div>

            <div className="overflow-hidden rounded-xl border-2 border-[#141711] bg-[#10140f] p-3.5 text-[#f3efe4] space-y-3">
              {/* Thumbnail */}
              <div className="flex h-24 flex-col justify-between rounded-lg border border-[#8ce619]/30 bg-[#070a06] p-2.5">
                <div className="flex items-center justify-between font-mono text-[9px]">
                  <span className="rounded bg-[#8ce619] px-1.5 py-0.5 font-black text-[#141711]">
                    THUMBNAIL PREVIEW
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#facc15]">
                    ledgerpulse.app <ExternalLink className="h-2.5 w-2.5" />
                  </span>
                </div>
                <div className="font-display text-base font-black text-white">LedgerPulse</div>
                <div className="font-mono text-[9px] text-[#9da694]">
                  For: Freelancers &amp; boutique design agencies
                </div>
              </div>

              {/* Interactive Card Inspector */}
              <div className="flex gap-1.5 font-mono text-[10px]">
                {(
                  [
                    { id: 'features', label: 'Core Features' },
                    { id: 'audience', label: 'Who It’s For' },
                    { id: 'critique', label: 'Help Wanted' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPreviewTab(tab.id)}
                    className={`flex-1 rounded-lg px-2 py-1 font-bold transition ${
                      previewTab === tab.id
                        ? 'bg-[#facc15] text-[#141711]'
                        : 'border border-white/10 bg-white/5 text-[#c6cebf]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="min-h-[54px] rounded-lg border border-white/10 bg-[#080a07] p-2.5 text-xs text-[#c6cebf]">
                {previewTab === 'features' &&
                  '• AI Receipt OCR · • Cashflow Runway · • 1-Click WhatsApp Client Reminders'}
                {previewTab === 'audience' &&
                  'Built for solo consultants and 2–10 person studios tracking client invoices without bloated ERP tools.'}
                {previewTab === 'critique' &&
                  'Looking for honest UX critique on the 30-second mobile onboarding flow & pricing copy.'}
              </div>

              <div className="flex justify-center gap-2 pt-0.5">
                {['🔥 Clear Value', '🎯 Needs UX Fix', '🤝 Can Help'].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setQuickReaction(label)}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                      quickReaction === label
                        ? 'border-[#8ce619] bg-[#8ce619] text-[#141711]'
                        : 'border-white/15 bg-white/5 text-[#f3efe4]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: CORE CLUB ROOMS */}
      <section className="vibe-kraft-board border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="text-center space-y-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#facc15]">
              EVERYTHING INSIDE THE CLUB
            </span>
            <h2 className="font-display text-3xl font-black text-[#f3efe4] sm:text-4xl">
              Not another cold directory. Built for real builders.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Layers,
                title: 'Multi-App Vibe Bar Window',
                desc: 'Browse SaaS, AI tools, DevTools, fintech, productivity, and indie apps with thumbnails, deployed links, core features & target users.',
              },
              {
                icon: Video,
                title: 'Live 1-on-1 Screen Share Tables',
                desc: 'Hop directly into any maker’s table to critique UX, debug live, toggle mic/cam, chat securely, or skip/report safely.',
              },
              {
                icon: Flame,
                title: 'Homepage Feed & Spotlight',
                desc: 'Drop product demos, GitHub links, and "Roast My App" tags. Earning Karma boosts your app to the top Spotlight Dashboard.',
              },
              {
                icon: Users,
                title: 'Squads of 5 & Accepted Friends',
                desc: 'Only accepted friends can DM. Team up in 5-person squads with a shared streak, squad chat, and weekly ship goals.',
              },
              {
                icon: Trophy,
                title: 'Free Weekly Hackathon',
                desc: 'One theme every week. Judged on Usefulness, Execution, and Originality — makers always keep 100% ownership.',
              },
              {
                icon: Smartphone,
                title: 'App Sandboxes & Pocket Companion',
                desc: 'Test instant sandboxed interactive apps, save product ideas on mobile, and receive notifications only from real human actions.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              const tilts = ['tilt-n1 vibe-zine-cut', 'tilt-p05 vibe-zine-cut-alt', 'tilt-n05 vibe-zine-cut', 'tilt-p1 vibe-zine-cut-alt'];
              return (
                <div
                  key={item.title}
                  className={`vibe-tilt-card ${tilts[idx % tilts.length]} border-2 border-[#f3eedc]/15 bg-[#111510] p-5 vibe-stamp-shadow`}
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#8ce619] text-[#141711]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-base font-extrabold text-[#f3efe4]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9da694]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: EARNED ROADMAP & HONEST RULES */}
      <section id="roadmap" className="vibe-cork-surface border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl">
            <span className="rounded bg-[#8ce619] px-2 py-0.5 font-mono text-[10px] font-black text-[#141711]">
              DISCIPLINED ROADMAP
            </span>
            <h2 className="mt-2 font-display text-3xl font-black text-[#f3efe4]">
              Each stage earns the next.
            </h2>
            <p className="mt-1.5 text-xs text-[#b7c0b0]">
              Instead of bloated hype, every milestone is gated on real builder engagement.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {ROADMAP_STAGES.map((r) => (
              <div
                key={r.stage}
                className="rounded-xl border-2 border-[#f3eedc]/15 bg-[#111510] p-4 space-y-2.5 vibe-stamp-shadow"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-black text-[#facc15]">{r.stage}</span>
                  <span className="rounded border border-[#8ce619]/30 bg-[#8ce619]/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#8ce619]">
                    {r.badge}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#f3efe4]">{r.what}</p>
                <p className="border-t border-white/10 pt-2 font-mono text-[10px] text-[#9da694]">
                  Gate: {r.gate}
                </p>
              </div>
            ))}
          </div>

          {/* Safety, Business Model & 18+ Rules */}
          <div id="safety" className="vibe-paper-note rounded-2xl p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-3 text-xs">
              <div>
                <h3 className="font-mono text-xs font-black uppercase text-[#141711]">
                  Free for Builders
                </h3>
                <p className="mt-1.5 text-neutral-800">
                  VibeRoom is free to join and enter weekly hackathons. Future revenue experiments never lock out solo builders from getting real feedback.
                </p>
              </div>
              <div>
                <h3 className="font-mono text-xs font-black uppercase text-[#141711]">
                  Sandboxed Previews &amp; Scrubbing
                </h3>
                <p className="mt-1.5 text-neutral-800">
                  Coins unlock profile spotlight only — zero purchases, zero cash-out, zero entry fees. Uploaded sandboxed apps run safely isolated, and secrets are auto-scrubbed.
                </p>
              </div>
              <div>
                <h3 className="font-mono text-xs font-black uppercase text-[#141711]">
                  Adults 18+ &amp; Ownership
                </h3>
                <p className="mt-1.5 text-neutral-800">
                  Built for adults 18+ with strict block/report/moderation controls. Builders keep 100% ownership of every product, prompt, and codebase.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="rounded-2xl border-2 border-[#8ce619]/40 bg-[#121610] p-8 text-center vibe-stamp-lime">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#8ce619]">
              <Lock className="h-3.5 w-3.5" />
              GIVE 2 REVIEWS · GET REAL FEEDBACK TODAY
            </div>
            <h2 className="mt-2 font-display text-3xl font-black text-white">
              Ready to put your app in today&apos;s Vibe Bar window?
            </h2>
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="vibe-yellow-grad inline-flex items-center gap-2 rounded-xl border-2 border-[#141711] px-7 py-3.5 text-sm font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
              >
                Sign In with Email &amp; Enter
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
