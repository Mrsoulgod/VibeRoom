import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Clock,
  ExternalLink,
  Flame,
  Gamepad2,
  Layers,
  Lock,
  Radio,
  RefreshCw,
  ShieldCheck,
  Terminal,
  ThumbsUp,
  Trophy,
  Users,
  Video,
  Zap,
} from 'lucide-react';
import { scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { Footer } from '../components/Footer.js';
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';

const WORKSHOP_MODES = [
  {
    id: 'build',
    short: '01 BUILD',
    badge: 'IRON MAN WORKSHOP',
    title: 'Build in the open — never launch to crickets.',
    detail: 'Drop your SaaS, AI tool, dev CLI, fintech app, or game into The Daily Vibe Bar.',
    videoUrl: '/videos/stark-build.mp4',
    hud: 'HUD // MULTI-APP LAB',
    accent: 'bg-[#8ce619] text-[#141711]',
  },
  {
    id: 'scrub',
    short: '02 SCRUB',
    badge: 'AUTO-SCRUBBED',
    title: 'Keys stay buried before screens go live.',
    detail: 'Regex + entropy scrubbing redacts API keys & .env secrets before peers ever see them.',
    videoUrl: '/videos/hud-glasses-code.mp4',
    hud: 'SHIELD // ENTROPY GUARD',
    accent: 'bg-[#facc15] text-[#141711]',
  },
  {
    id: 'ship',
    short: '03 REVIEW',
    badge: '2 REVIEWS = SPOTLIGHT',
    title: 'Give 2 quick roasts. Get guaranteed eyes back.',
    detail: 'Review two live builds in the feed to unlock Spotlight rank on the Homepage.',
    videoUrl: '/videos/live-ship-code.mp4',
    hud: 'FEED // 24H FEEDBACK LOOP',
    accent: 'bg-[#f3eedc] text-[#141711]',
  },
  {
    id: 'pair',
    short: '04 PAIR',
    badge: 'DAILY GLOBAL HOUR',
    title: 'One packed hour worldwide. Zero empty lobbies.',
    detail: '1–2 PM US Eastern auto-converted to your timezone with O(1) sharded pairing.',
    videoUrl: '/videos/arc-sync.mp4',
    hud: 'SYNC // 64 SHARD TABLES',
    accent: 'bg-[#ff6242] text-white',
  },
] as const;

const SHUFFLE_APP_DECK = [
  {
    name: 'LedgerPulse',
    category: 'FINTECH · SAAS',
    builtWith: 'Claude Code',
    url: 'ledgerpulse.vercel.app',
    features: ['GST Invoice OCR', 'Cashflow Runway', 'WhatsApp Reminders'],
    audience: 'Solo consultants & boutique design studios tracking client invoices.',
    helpWanted: 'Roast the 30-second mobile onboarding flow & pricing copy.',
    accent: '#8ce619',
  },
  {
    name: 'ExplainTree',
    category: 'DEVTOOL · POSTGRES',
    builtWith: 'Cursor',
    url: 'explaintree.dev',
    features: ['EXPLAIN Flamegraph', 'Seq-Scan Detector', 'Index Advisor'],
    audience: 'Backend engineers debugging slow SQL queries in 3 seconds.',
    helpWanted: 'Looking for feedback on dark-mode flamegraph zoom gestures.',
    accent: '#facc15',
  },
  {
    name: 'ClinicSync AI',
    category: 'HEALTHTECH · AI',
    builtWith: 'Antigravity',
    url: 'clinicsync.app',
    features: ['Smart Intake Forms', 'No-Show Reminders', 'Slot Triage'],
    audience: 'Independent clinics & therapists cutting patient wait times.',
    helpWanted: 'Need honest eyes on receptionist tablet layout.',
    accent: '#38bdf8',
  },
] as const;

const ARCADE_TEASERS = [
  {
    title: 'Capybara Food Delivery',
    maker: 'leo · Claude Code',
    year: "'26 AI",
    thumb: 'https://playable.sh/og/game-capybara.jpg',
    genre: 'ADVENTURE',
  },
  {
    title: 'fly.pieter.com',
    maker: 'Pieter Levels · Cursor',
    year: "'25 MMO",
    thumb: 'https://playable.sh/og/game-fly.jpg',
    genre: '3D FLIGHT',
  },
  {
    title: 'Vibeware',
    maker: 'mattgordonxyz',
    year: "'25 ARCADE",
    thumb: 'https://playable.sh/og/game-vibeware.jpg',
    genre: 'SPEEDRUN',
  },
] as const;

const ROADMAP_POLL_INITIAL = [
  { id: 'poll-1', label: 'Instant 30s Mobile Preview Cards in Feed', votes: 42 },
  { id: 'poll-2', label: 'Live Yjs Cursor Pinning Over Screenshots', votes: 37 },
  { id: 'poll-3', label: 'Weekend Mini-Hackathon Squad Matchmaker', votes: 29 },
];

const ROADMAP_STAGES = [
  { stage: '01 Test', badge: 'LIVE NOW', what: 'Daily Vibe Bar tables where builders swap 20-min live critiques.' },
  { stage: '02 Build', badge: 'ACTIVE', what: 'Built-With posts, Roast My App threads & accepted-friend DMs.' },
  { stage: '03 Play', badge: '46 GAMES', what: 'playable.sh Arcade embeds, remix credit & Daily Drops.' },
  { stage: '04 Grow', badge: 'NEXT', what: 'Squads of 5, weekly hackathons & O(1) sharded matching.' },
];

const DIRTY_SECRET_SAMPLES = [
  `DATABASE_URL=postgres://admin:s3cr3tPass!@db.prod.co/app\nOPENAI_API_KEY=${['sk', 'proj', '94kL0pQz81mVnX2rT7yWAbC'].join('-')}`,
  `STRIPE_SECRET_KEY=${['sk', 'live', '51N9xYzAbC1234567890DemoKey'].join('_')}\nSUPABASE_KEY=${['eyJhbGci', 'OiJIUzI1NiIs', 'fakePayload'].join('')}`,
  `GITHUB_TOKEN=${['ghp', 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8'].join('_')}\nBOT_SECRET=demo-super-secret-value-991`,
];

export function LandingPage() {
  const { setAuthModalOpen } = useAuth();
  const heroRef = useRef<HTMLElement | null>(null);
  const [heroProgress, setHeroProgress] = useState(0);
  const [pointerGlow, setPointerGlow] = useState({ x: 50, y: 35 });

  // Live ticking global Vibe Bar clock
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const barSchedule = getVibeBarSchedule(now);

  // Interactive Workshop Mode (cycles or pins on click)
  const [modeIdx, setModeIdx] = useState(0);
  const [modePinned, setModePinned] = useState(false);
  useEffect(() => {
    if (modePinned) return;
    const t = window.setInterval(() => {
      setModeIdx((i) => (i + 1) % WORKSHOP_MODES.length);
    }, 6000);
    return () => window.clearInterval(t);
  }, [modePinned]);
  const activeMode = WORKSHOP_MODES[modeIdx]!;

  // Interactive App Card Shuffle + tabs
  const [deckIdx, setDeckIdx] = useState(0);
  const [cardTab, setCardTab] = useState<'features' | 'audience' | 'critique'>('features');
  const activeDeckApp = SHUFFLE_APP_DECK[deckIdx]!;

  // Interactive Arcade teaser switcher in Slide 1 dock
  const [arcadeIdx, setArcadeIdx] = useState(0);
  const activeTeaser = ARCADE_TEASERS[arcadeIdx]!;

  // Unexpected Slide-1 interactive burst counter
  const [hypeCount, setHypeCount] = useState(142);
  const [bursts, setBursts] = useState<{ id: number; glyph: string; left: number }[]>([]);

  // Live Secret Scrubber Tester
  const [sampleIdx, setSampleIdx] = useState(0);
  const [secretInput, setSecretInput] = useState(DIRTY_SECRET_SAMPLES[0]!);
  const scrubbedResult = scrubSecrets(secretInput);

  // Interactive Roadmap Poll + Stage Inspector
  const [pollVotes, setPollVotes] = useState(ROADMAP_POLL_INITIAL);
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [roadmapIdx, setRoadmapIdx] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = heroRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const scrolled = Math.max(0, -rect.top);
        setHeroProgress(Math.max(0, Math.min(1, scrolled / Math.max(1, el.offsetHeight))));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const triggerHypeBurst = () => {
    setHypeCount((c) => c + 1);
    const glyphs = ['🔥', '⚡', '🚀', '🎯', '👏'];
    const idBase = Date.now();
    const spawned = Array.from({ length: 4 }, (_, i) => ({
      id: idBase + i,
      glyph: glyphs[(idBase + i) % glyphs.length]!,
      left: 16 + i * 21,
    }));
    setBursts((prev) => [...prev.slice(-10), ...spawned]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id < idBase || b.id > idBase + 3));
    }, 1450);
  };

  const togglePollVote = (id: string) => {
    const already = votedIds.includes(id);
    setVotedIds((prev) => (already ? prev.filter((x) => x !== id) : [...prev, id]));
    setPollVotes((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, votes: item.votes + (already ? -1 : 1) } : item
      )
    );
  };

  return (
    <div
      className="min-h-screen bg-[#0b0d0a] text-[#f3efe4]"
      onPointerMove={(e) => {
        const x = Math.round((e.clientX / Math.max(1, window.innerWidth)) * 100);
        const y = Math.round((e.clientY / Math.max(1, window.innerHeight)) * 100);
        setPointerGlow({ x, y });
      }}
    >
      {/* Sticky Compact Header */}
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
            <a href="#vibe-bar" className="transition hover:text-[#8ce619]">
              Workshop &amp; Bar
            </a>
            <a href="#arcade-roadmap" className="transition hover:text-[#8ce619]">
              46 Games &amp; Roadmap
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

      {/* =====================================================================
          VIEWPORT 1: 3 DISTINCT SECTIONS ON ONE SCREEN + SLIDE-1-ONLY BANNER
         ===================================================================== */}
      <section
        ref={heroRef}
        className="relative flex min-h-[calc(100vh-3.5rem)] flex-col justify-between overflow-hidden border-b border-white/10"
      >
        {/* Background Photo Banner ONLY on Slide 1; wipes cleanly out on scroll */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            opacity: Math.max(0, 1 - heroProgress * 1.4),
            transform: `translate3d(0, ${Math.round(-heroProgress * 48)}px, 0) scale(${(1 + heroProgress * 0.07).toFixed(3)})`,
          }}
        >
          <img
            src="/hero/late-night-builder.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b0d0a]/80 via-[#0b0d0a]/65 to-[#0b0d0a]" />
          <div
            className="absolute inset-0 transition-opacity duration-200"
            style={{
              background: `radial-gradient(620px circle at ${pointerGlow.x}% ${pointerGlow.y}%, rgba(140, 230, 25, 0.22), transparent 65%)`,
            }}
          />
        </div>

        {/* TOP 2 ZONES OF FIRST SCREEN (12-COL ALIGNED) */}
        <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-6 px-4 py-7 sm:px-6 lg:grid-cols-12">
          {/* ZONE 1A: BOLD HOOK + GOOGLE SIGN-IN CTA + LIVE VIBE WAVEFORM */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#141711] bg-[#f3eedc] px-3 py-1 font-mono text-[10px] font-black text-[#141711] vibe-stamp-lime">
                <span className="animate-soft-pulse h-2 w-2 rounded-full bg-[#65c80d]" />
                CLAUDE CODE · ANTIGRAVITY · CURSOR · LOVABLE
              </span>
              <span className="rounded-full border border-[#8ce619]/40 bg-black/60 px-2.5 py-1 font-mono text-[10px] font-bold text-[#8ce619]">
                NO MORE 0-USER LAUNCHES
              </span>
            </div>

            <h1 className="font-display text-4xl font-black leading-[1.03] tracking-tight text-[#f3efe4] drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] sm:text-5xl xl:text-6xl">
              Ship any AI app.{' '}
              <span className="mt-1 inline-block -rotate-1 bg-[#facc15] px-3 py-0.5 text-[#141711] vibe-stamp-lime">
                Get real human eyes in 24h.
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#dfe6d9] sm:text-base">
              Building with AI got 10x easier — getting anyone to try it did not. Step into The Daily Vibe Bar, meet builders 1-on-1 on screen share, test 46+ live web games, and swap brutal honest feedback.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="vibe-accent-grad inline-flex items-center gap-2 rounded-xl border-2 border-[#141711] px-6 py-3.5 text-sm font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
              >
                Enter VibeRoom Free
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#vibe-bar"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#f3eedc]/25 bg-[#0e120c]/85 px-4 py-3.5 text-xs font-bold text-[#f3efe4] backdrop-blur-md transition hover:border-[#facc15]"
              >
                See Live Workshop &amp; Apps
                <ArrowDown className="h-4 w-4 text-[#facc15]" />
              </a>

              {/* Live Audio / Club Pulse Pill */}
              <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-black/55 px-3 py-2.5 backdrop-blur-sm sm:inline-flex">
                <div className="flex h-4 items-end gap-0.5">
                  {[0, 1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className="animate-wave w-1 rounded-full bg-[#8ce619]"
                      style={{
                        height: `${8 + ((bar * 5) % 9)}px`,
                        animationDelay: `${bar * 0.14}s`,
                      }}
                    />
                  ))}
                </div>
                <span className="font-mono text-[10px] font-bold text-[#c6cebf]">CLUB LIVE</span>
              </div>
            </div>
          </div>

          {/* ZONE 1B: LIVE MOVING STARK WORKSHOP HUD VIDEO (IMMEDIATELY ON GLANCE #1) */}
          <div className="lg:col-span-5">
            <div className="vibe-tilt-card tilt-p05 vibe-zine-cut relative overflow-hidden border-2 border-[#8ce619]/60 bg-[#070a06] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
              <video
                key={activeMode.videoUrl}
                src={activeMode.videoUrl}
                autoPlay
                loop
                muted
                playsInline
                className="h-60 w-full object-cover sm:h-72"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070a06] via-transparent to-[#070a06]/60" />
              <div className="vibe-crt-scanlines pointer-events-none absolute inset-0 opacity-45" />

              {/* HUD Corner Brackets */}
              <div className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l-2 border-t-2 border-[#8ce619]" />
              <div className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r-2 border-t-2 border-[#8ce619]" />

              <div className="absolute inset-x-4 top-3.5 flex items-center justify-between font-mono text-[9px]">
                <span className="inline-flex items-center gap-1.5 rounded bg-black/75 px-2 py-0.5 font-bold text-[#8ce619]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#8ce619]" />
                  {activeMode.hud}
                </span>
                <span className={`rounded px-1.5 py-0.5 font-black ${activeMode.accent}`}>
                  {activeMode.badge}
                </span>
              </div>

              <div className="relative z-10 border-t border-white/10 bg-[#0b0e09]/95 p-3.5 space-y-2.5">
                <div className="flex gap-1 font-mono text-[9px]">
                  {WORKSHOP_MODES.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setModePinned(true);
                        setModeIdx(idx);
                      }}
                      className={`flex-1 rounded px-1.5 py-1 font-black transition ${
                        idx === modeIdx
                          ? 'bg-[#8ce619] text-[#141711]'
                          : 'bg-white/5 text-[#9da694] hover:text-white'
                      }`}
                    >
                      {m.short}
                    </button>
                  ))}
                </div>
                <div>
                  <div className="font-display text-sm font-black text-white">{activeMode.title}</div>
                  <p className="mt-0.5 text-[11px] text-[#a7b29e]">{activeMode.detail}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ZONE 1C: 3-IN-1 KINETIC DOCK AT BOTTOM OF FIRST SCREEN */}
        <div className="relative z-10 border-t border-white/10 bg-[#090c08]/92 backdrop-blur-md">
          <div className="mx-auto grid max-w-7xl gap-3 px-4 py-3.5 sm:px-6 md:grid-cols-3">
            {/* Micro-Section 1: Live Global Vibe Bar Clock */}
            <div className="vibe-tilt-card tilt-n05 flex items-center justify-between gap-3 rounded-xl border border-[#facc15]/35 bg-[#121610] px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-mono text-[9px] font-black text-[#facc15]">
                  <Clock className="h-3 w-3 shrink-0" />
                  DAILY VIBE BAR · 1–2 PM ET
                </div>
                <div className="truncate text-xs font-black text-white">
                  {barSchedule.localStartFormatted} – {barSchedule.localEndFormatted} ({barSchedule.localZoneName})
                </div>
                <div className="font-mono text-[10px] text-[#8ce619]">
                  {barSchedule.isOpenNow ? `LIVE · ${barSchedule.countdownText}` : `Opens in ${barSchedule.countdownText}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="shrink-0 rounded-lg border border-[#141711] bg-[#facc15] px-2.5 py-1.5 font-mono text-[10px] font-black text-[#141711] hover:bg-[#8ce619]"
              >
                Pull Up
              </button>
            </div>

            {/* Micro-Section 2: Playable.sh Instant Game Teaser */}
            <div className="vibe-tilt-card tilt-p05 flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#121610] px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={activeTeaser.thumb}
                  alt={activeTeaser.title}
                  className="h-11 w-16 shrink-0 rounded-md border border-white/20 object-cover"
                />
                <div className="min-w-0">
                  <div className="font-mono text-[9px] font-bold text-[#8ce619]">
                    PLAYABLE.SH · {activeTeaser.genre}
                  </div>
                  <div className="truncate text-xs font-black text-white">{activeTeaser.title}</div>
                  <div className="truncate font-mono text-[10px] text-[#9da694]">{activeTeaser.maker}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setArcadeIdx((i) => (i + 1) % ARCADE_TEASERS.length)}
                title="Next playable.sh game"
                className="shrink-0 rounded-lg border border-white/15 bg-[#0b0d0a] p-2 text-[#facc15] hover:border-[#facc15]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Micro-Section 3: Unexpected Interactive Hype / Burst Reaction */}
            <div className="vibe-tilt-card tilt-n05 relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border border-[#8ce619]/35 bg-[#121610] px-3.5 py-2.5">
              {bursts.map((b) => (
                <span
                  key={b.id}
                  className="animate-emoji-float pointer-events-none absolute bottom-2 text-base"
                  style={{ left: `${b.left}%` }}
                >
                  {b.glyph}
                </span>
              ))}
              <div className="min-w-0">
                <div className="font-mono text-[9px] font-bold text-[#ff6242]">
                  HUMAN FEEDBACK PULSE
                </div>
                <div className="truncate text-xs font-black text-white">
                  {hypeCount} builders hyped today
                </div>
                <div className="font-mono text-[10px] text-[#9da694]">
                  Tap to send live club energy
                </div>
              </div>
              <button
                type="button"
                onClick={triggerHypeBurst}
                className="vibe-accent-grad shrink-0 inline-flex items-center gap-1 rounded-lg border border-[#141711] px-3 py-1.5 font-mono text-[10px] font-black transition active:scale-95"
              >
                <Zap className="h-3 w-3" /> Send Boost
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SKEWED KINETIC MARQUEE DIVIDER */}
      <div className="overflow-hidden border-b border-[#141711] bg-[#8ce619] py-2 text-[#141711]">
        <div className="animate-strip-left flex items-center gap-8 whitespace-nowrap font-mono text-[11px] font-black uppercase tracking-wider">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8">
              <span>★ DAILY VIBE BAR 1:00–2:00 PM ET</span>
              <span>•</span>
              <span>46 PLAYABLE.SH BROWSER GAMES</span>
              <span>•</span>
              <span>SHARDED 1-ON-1 SCREEN SHARE TABLES</span>
              <span>•</span>
              <span>GIVE 2 REVIEWS → UNLOCK TOP SPOTLIGHT</span>
              <span>•</span>
              <span>AUTO .ENV SECRET SCRUBBING</span>
              <span>•</span>
              <span>BUILDERS KEEP 100% IP</span>
            </div>
          ))}
        </div>
      </div>

      {/* =====================================================================
          VIEWPORT 2: 3 DISTINCT SECTIONS IN ONE TIGHT BAND (12-COL ALIGNED)
          [1] Interactive Workshop & Live Secret Scrubber
          [2] Click-to-Shuffle Vibe Bar App Card Deck
          [3] Daily Vibe Bar Run-of-Show Ticket
         ===================================================================== */}
      <section id="vibe-bar" className="vibe-grid-bg border-b border-white/10 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block -rotate-1 rounded bg-[#facc15] px-2.5 py-0.5 font-mono text-[10px] font-black text-[#141711]">
                3 LIVE SYSTEMS IN ONE PLACE
              </span>
              <h2 className="mt-2 font-display text-3xl font-black text-[#f3efe4] sm:text-4xl">
                Interactive Workshop, Live App Deck &amp; Scrubbed Screen-Share.
              </h2>
            </div>
            <p className="max-w-md text-xs text-[#b2bbab]">
              Every column below is live and interactive — test the real secret scrubber, shuffle peer app cards, and inspect the daily Vibe Bar flow.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-12 items-stretch">
            {/* BAND 2 - SECTION 1 (5 cols): LIVE VIDEO + REAL SECRET SCRUBBER LAB */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4 vibe-zine-cut border-2 border-white/15 bg-[#111510] p-4 vibe-stamp-shadow">
              <div className="relative overflow-hidden rounded-xl border border-[#8ce619]/35 bg-black">
                <video
                  src="/videos/hud-glasses-code.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-44 w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between font-mono text-[10px]">
                  <span className="inline-flex items-center gap-1 rounded bg-[#8ce619] px-2 py-0.5 font-black text-[#141711]">
                    <ShieldCheck className="h-3 w-3" /> LIVE SECRET SCRUBBER
                  </span>
                  <span className="text-[#facc15]">Runs pre-share</span>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-between space-y-2.5 rounded-xl border border-white/10 bg-[#080b07] p-3.5">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="inline-flex items-center gap-1 font-bold text-[#8ce619]">
                    <Terminal className="h-3 w-3" /> TRY PASTE REDACTION LIVE
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = (sampleIdx + 1) % DIRTY_SECRET_SAMPLES.length;
                      setSampleIdx(next);
                      setSecretInput(DIRTY_SECRET_SAMPLES[next]!);
                    }}
                    className="rounded border border-[#facc15]/40 bg-[#facc15]/10 px-2 py-0.5 font-bold text-[#facc15] hover:bg-[#facc15] hover:text-[#141711]"
                  >
                    Cycle Sample Key
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={secretInput}
                  onChange={(e) => setSecretInput(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#0e120c] px-2.5 py-1.5 font-mono text-[10px] text-[#cfd6c8] focus:border-[#8ce619] focus:outline-none"
                />

                <div className="rounded-lg border border-[#8ce619]/30 bg-[#10180d] px-2.5 py-2 font-mono text-[10px]">
                  <div className="flex items-center justify-between text-[9px] text-[#8ce619]">
                    <span>OUTPUT SENT TO PEERS:</span>
                    <span>{scrubbedResult.findings.length} secret(s) scrubbed</span>
                  </div>
                  <pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-all text-[#f3efe4]">
                    {scrubbedResult.redactedText}
                  </pre>
                </div>
              </div>
            </div>

            {/* BAND 2 - SECTION 2 (4 cols): CLICK-TO-SHUFFLE VIBE BAR APP CARD */}
            <div className="lg:col-span-4 vibe-paper-note vibe-tape-strip vibe-tilt-card tilt-p05 vibe-zine-cut-alt p-5 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between font-mono text-[10px] font-black uppercase text-neutral-700">
                <span>LIVE APP WINDOW ({deckIdx + 1}/{SHUFFLE_APP_DECK.length})</span>
                <button
                  type="button"
                  onClick={() => setDeckIdx((i) => (i + 1) % SHUFFLE_APP_DECK.length)}
                  className="inline-flex items-center gap-1 rounded bg-[#141711] px-2 py-0.5 text-[#facc15] hover:bg-[#8ce619] hover:text-[#141711]"
                >
                  <RefreshCw className="h-2.5 w-2.5" /> Shuffle Card
                </button>
              </div>

              <div key={activeDeckApp.name} className="animate-fade-up flex-1 flex flex-col justify-between rounded-xl border-2 border-[#141711] bg-[#10140f] p-3.5 text-[#f3efe4] space-y-3">
                <div className="flex h-24 flex-col justify-between rounded-lg border border-white/15 bg-[#070a06] p-2.5">
                  <div className="flex items-center justify-between font-mono text-[9px]">
                    <span
                      className="rounded px-1.5 py-0.5 font-black text-[#141711]"
                      style={{ backgroundColor: activeDeckApp.accent }}
                    >
                      {activeDeckApp.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#facc15]">
                      {activeDeckApp.url} <ExternalLink className="h-2.5 w-2.5" />
                    </span>
                  </div>
                  <div className="font-display text-lg font-black text-white">
                    {activeDeckApp.name}
                  </div>
                  <div className="font-mono text-[9px] text-[#9da694]">
                    Built with {activeDeckApp.builtWith}
                  </div>
                </div>

                <div className="flex gap-1 font-mono text-[9px]">
                  {(
                    [
                      { id: 'features', label: 'Features' },
                      { id: 'audience', label: 'For Who' },
                      { id: 'critique', label: 'Roast Ask' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCardTab(t.id)}
                      className={`flex-1 rounded-md py-1 font-black transition ${
                        cardTab === t.id
                          ? 'bg-[#facc15] text-[#141711]'
                          : 'bg-white/5 text-[#c6cebf]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="min-h-[60px] rounded-lg border border-white/10 bg-[#080a07] p-2.5 text-xs text-[#cfd6c8]">
                  {cardTab === 'features' && activeDeckApp.features.join(' · ')}
                  {cardTab === 'audience' && activeDeckApp.audience}
                  {cardTab === 'critique' && activeDeckApp.helpWanted}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="w-full rounded-xl border-2 border-[#141711] bg-[#8ce619] py-2.5 font-mono text-xs font-black text-[#141711] vibe-stamp-shadow transition hover:-translate-y-0.5"
              >
                Submit Your App Into Window →
              </button>
            </div>

            {/* BAND 2 - SECTION 3 (3 cols): THE DAILY BAR RUN-OF-SHOW */}
            <div className="lg:col-span-3 flex flex-col justify-between gap-2.5">
              {[
                { min: '05m', title: 'List App', desc: 'Drop thumbnail, live URL & who it is for.', bg: 'bg-[#facc15] text-[#141711]', tilt: 'tilt-n05' },
                { min: '20m', title: 'Pair Table', desc: 'Live WebRTC screen share & UX roast.', bg: 'bg-[#8ce619] text-[#141711]', tilt: 'tilt-p05' },
                { min: '20m', title: 'Rotate Seat', desc: 'Fresh builder from a new stack.', bg: 'bg-[#f3eedc] text-[#141711]', tilt: 'tilt-n05' },
                { min: '15m', title: 'Add Friends', desc: 'Swap DMs & team up for next launch.', bg: 'bg-[#ff6242] text-white', tilt: 'tilt-p05' },
              ].map((slot) => (
                <div
                  key={slot.title}
                  className={`vibe-tilt-card ${slot.tilt} vibe-zine-cut flex-1 border-2 border-[#f3eedc]/15 bg-[#121610] p-3.5 vibe-stamp-shadow flex items-center gap-3`}
                >
                  <span className={`shrink-0 rounded-lg px-2 py-1 font-mono text-[10px] font-black ${slot.bg}`}>
                    {slot.min}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-[#f3efe4]">{slot.title}</div>
                    <div className="text-[11px] text-[#9da694] leading-snug">{slot.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          VIEWPORT 3: 3 DISTINCT SECTIONS IN ONE BAND (ARCADE + ROADMAP POLL + CLUB RULES)
         ===================================================================== */}
      <section id="arcade-roadmap" className="vibe-cork-surface border-b border-white/10 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-5 lg:grid-cols-12 items-stretch">
          {/* SECTION 3A (4 cols): PLAYABLE.SH FANNED CARTRIDGE STACK */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4 vibe-zine-cut border-2 border-white/15 bg-[#111510] p-5 vibe-stamp-shadow">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded bg-[#ff6242] px-2 py-0.5 font-mono text-[10px] font-black text-white">
                <Gamepad2 className="h-3 w-3" /> 46+ PLAYABLE.SH GAMES
              </div>
              <h3 className="font-display text-xl font-black text-white">
                Instant Browser Arcade &amp; Fullscreen Lab
              </h3>
              <p className="text-xs text-[#9da694]">
                Play Capybara Delivery, fly.pieter.com, Vibeware, 2048 &amp; 40+ classics inside VibeRoom — or post your own game.
              </p>
            </div>

            <div className="space-y-2.5">
              {ARCADE_TEASERS.map((g, idx) => (
                <button
                  key={g.title}
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className={`vibe-tilt-card ${
                    idx % 2 === 0 ? 'tilt-n1' : 'tilt-p1'
                  } flex w-full items-center gap-3 rounded-xl border border-white/15 bg-[#090c08] p-2 text-left hover:border-[#8ce619]`}
                >
                  <img
                    src={g.thumb}
                    alt={g.title}
                    className="h-12 w-20 shrink-0 rounded-lg border border-white/15 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-black text-white">{g.title}</div>
                    <div className="truncate font-mono text-[10px] text-[#8ce619]">{g.maker}</div>
                  </div>
                  <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#facc15]">
                    {g.year}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="w-full rounded-xl border-2 border-[#141711] bg-[#facc15] py-2.5 font-mono text-xs font-black text-[#141711] hover:bg-[#8ce619]"
            >
              Open Fullscreen Arcade →
            </button>
          </div>

          {/* SECTION 3B (4 cols): LIVE "VOTE WHAT SHIPS NEXT" MICRO-ROADMAP */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4 vibe-zine-cut-alt border-2 border-[#8ce619]/35 bg-[#121610] p-5 vibe-stamp-lime">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded bg-[#8ce619] px-2 py-0.5 font-mono text-[10px] font-black text-[#141711]">
                <Trophy className="h-3 w-3" /> COMMUNITY CO-DESIGNED
              </div>
              <h3 className="font-display text-xl font-black text-white">
                Nominate What Ships Next
              </h3>
              <p className="text-xs text-[#9da694]">
                Tap to vote live right here — inside the club, members propose features, refine specs &amp; vote weekly builds.
              </p>
            </div>

            <div className="space-y-2.5">
              {pollVotes.map((item) => {
                const voted = votedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => togglePollVote(item.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left transition ${
                      voted
                        ? 'border-[#8ce619] bg-[#8ce619]/15 text-white'
                        : 'border-white/10 bg-[#090c08] text-[#cfd6c8] hover:border-[#facc15]/50'
                    }`}
                  >
                    <span className="text-xs font-bold leading-snug">{item.label}</span>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 font-mono text-[10px] font-black ${
                        voted ? 'bg-[#8ce619] text-[#141711]' : 'bg-white/10 text-[#facc15]'
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" />
                      {item.votes}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-white/10 bg-[#090c08] p-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-[#c6cebf]">
                <Users className="h-4 w-4 text-[#8ce619]" />
                <span>Squads of 5 + Weekly Hackathons</span>
              </div>
              <span className="font-mono text-[10px] font-bold text-[#facc15]">100% YOUR IP</span>
            </div>
          </div>

          {/* SECTION 3C (4 cols): CLUB ROOMS + 4-STAGE STEPPER + GOOGLE CTA */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4 vibe-paper-note vibe-tape-strip vibe-tilt-card tilt-n05 vibe-zine-cut p-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-[10px] font-black uppercase text-neutral-700">
                <span>DISCIPLINED ROADMAP</span>
                <span className="rounded bg-[#141711] px-2 py-0.5 text-[#8ce619]">4 STAGES</span>
              </div>

              <div className="grid grid-cols-4 gap-1 font-mono text-[9px]">
                {ROADMAP_STAGES.map((st, idx) => (
                  <button
                    key={st.stage}
                    type="button"
                    onClick={() => setRoadmapIdx(idx)}
                    className={`rounded-lg border border-[#141711] py-1.5 font-black transition ${
                      roadmapIdx === idx
                        ? 'bg-[#141711] text-[#8ce619]'
                        : 'bg-white/75 text-[#141711] hover:bg-[#facc15]'
                    }`}
                  >
                    {st.stage}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border-2 border-[#141711] bg-white p-3 space-y-1">
                <div className="flex items-center justify-between font-mono text-[9px] font-black text-neutral-600">
                  <span>{ROADMAP_STAGES[roadmapIdx]!.stage}</span>
                  <span className="text-[#141711]">{ROADMAP_STAGES[roadmapIdx]!.badge}</span>
                </div>
                <p className="text-xs font-bold text-[#141711]">
                  {ROADMAP_STAGES[roadmapIdx]!.what}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-[#141711]">
                <div className="flex items-center gap-1.5 rounded-lg border border-[#141711]/20 bg-white/60 px-2.5 py-2">
                  <Video className="h-3.5 w-3.5 shrink-0" /> 1v1 Screen Share
                </div>
                <div className="flex items-center gap-1.5 rounded-lg border border-[#141711]/20 bg-white/60 px-2.5 py-2">
                  <Layers className="h-3.5 w-3.5 shrink-0" /> Yjs Whiteboards
                </div>
                <div className="flex items-center gap-1.5 rounded-lg border border-[#141711]/20 bg-white/60 px-2.5 py-2">
                  <Flame className="h-3.5 w-3.5 shrink-0" /> Karma Spotlight
                </div>
                <div className="flex items-center gap-1.5 rounded-lg border border-[#141711]/20 bg-white/60 px-2.5 py-2">
                  <Lock className="h-3.5 w-3.5 shrink-0" /> 18+ Humans Only
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="w-full rounded-xl border-2 border-[#141711] bg-[#141711] py-3 font-mono text-xs font-black text-[#8ce619] vibe-stamp-shadow transition hover:bg-[#8ce619] hover:text-[#141711]"
            >
              Sign In with Google &amp; Enter Club →
            </button>
          </div>
        </div>
      </section>

      {/* COMPACT SAFETY & TRUST BAR */}
      <section id="safety" className="vibe-kraft-board border-b border-white/10 py-8">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:px-6 md:grid-cols-3 text-xs">
          <div className="rounded-xl border border-white/10 bg-[#121610] p-4">
            <span className="font-mono text-[10px] font-black text-[#8ce619]">FREE FOR BUILDERS</span>
            <p className="mt-1 text-[#c6cebf]">
              Free to join, showcase apps, play 46+ browser games, and enter weekly hackathons — no paywalls blocking honest feedback.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#121610] p-4">
            <span className="font-mono text-[10px] font-black text-[#facc15]">SANDBOXED &amp; SCRUBBED</span>
            <p className="mt-1 text-[#c6cebf]">
              Coins unlock profile spotlight only — zero purchases or cash-out. Keys &amp; tokens scrub before publish; embeds run sandboxed.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#121610] p-4">
            <span className="font-mono text-[10px] font-black text-[#ff6242]">ADULTS 18+ · 100% OWNERSHIP</span>
            <p className="mt-1 text-[#c6cebf]">
              Built for builders 18+ with accepted-friend DMs, block &amp; report. You keep full IP over every app and prompt you share.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
