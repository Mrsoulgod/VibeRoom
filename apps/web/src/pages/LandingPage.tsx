import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Flame,
  Lightbulb,
  Play,
  Radio,
  Send,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { ClayVibeStage } from '../components/ClayVibeStage.js';
import { LitBuildingHero } from '../components/LitBuildingHero.js';
import { Footer } from '../components/Footer.js';
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';

interface ShippedSpotlight {
  id: string;
  name: string;
  maker: string;
  tool: string;
  pitch: string;
  url: string;
  previewImage: string;
  hoverStatus: string;
  badge: string;
}

const JUST_SHIPPED: ShippedSpotlight[] = [
  {
    id: 'ship-1',
    name: 'ReceiptRadar OCR',
    maker: 'mira_vibes',
    tool: 'Cursor + Supabase',
    pitch: 'Snap a messy dinner receipt, tap your items, and split with one shareable link. Zero signup for friends.',
    url: 'https://vibe-room-sync-server.vercel.app',
    previewImage: '/memes/meme-vibe-bar-win.jpg',
    hoverStatus: 'Playing 18s live receipt split preview...',
    badge: 'FEATURED LAUNCH',
  },
  {
    id: 'ship-2',
    name: 'ExplainTree Flamegraph',
    maker: 'devon_db',
    tool: 'Antigravity + D3',
    pitch: 'Paste Postgres EXPLAIN JSON and spot sequential scans in 2 seconds.',
    url: 'https://explaintree.dev',
    previewImage: '/memes/meme-3am-polish.jpg',
    hoverStatus: 'Playing flamegraph zoom trace...',
    badge: 'DEVTOOL',
  },
  {
    id: 'ship-3',
    name: 'Capybara Food Delivery',
    maker: 'leo',
    tool: 'Claude Code',
    pitch: 'Vibe Jam 2026 Gold — deliver fruit across a capybara city without toppling the stack.',
    url: 'https://capybara-vibejam26.leocoout.dev',
    previewImage: 'https://playable.sh/og/game-capybara.jpg',
    hoverStatus: 'Running browser WebGL preview...',
    badge: 'AI GAME',
  },
  {
    id: 'ship-4',
    name: 'LedgerPulse Bot',
    maker: 'aria_ops',
    tool: 'Claude Code',
    pitch: 'Turns client invoice PDFs into cashflow alerts & WhatsApp reminders.',
    url: 'https://ledgerpulse.app',
    previewImage: '/memes/meme-zero-users.jpg',
    hoverStatus: 'Playing OCR -> WhatsApp flow...',
    badge: 'FINTECH',
  },
  {
    id: 'ship-5',
    name: 'Tiny Skies',
    maker: 'danny',
    tool: 'Cursor + Three.js',
    pitch: 'Fly a biplane or magic carpet around a tiny world before sunset.',
    url: 'https://tinyskies.vercel.app',
    previewImage: 'https://playable.sh/og/game-tinyskies.jpg',
    hoverStatus: 'Gliding live 3D sky preview...',
    badge: 'MOST POLISHED',
  },
];

interface StuckProblem {
  id: string;
  handle: string;
  tool: string;
  problem: string;
  quickHints: string[];
  helpedCount: number;
}

const STUCK_PROBLEMS: StuckProblem[] = [
  {
    id: 'stuck-1',
    handle: 'mira_vibes',
    tool: 'Safari iOS + Canvas',
    problem:
      'Desktop Chrome aligns OCR hitboxes fine, but iPhone camera photos rotate 90deg and throw coordinates off.',
    quickHints: [
      'Use createImageBitmap(file, { imageOrientation: "from-image" })',
      'Draw normalized PNG onto offscreen canvas first',
    ],
    helpedCount: 3,
  },
  {
    id: 'stuck-2',
    handle: 'devon_db',
    tool: 'Supabase + RLS',
    problem:
      'UPDATE on my profiles table silently touches 0 rows even though my INSERT and UPDATE RLS policies pass.',
    quickHints: [
      'Add a matching SELECT policy — Postgres requires SELECT before UPDATE',
      'Verify with (select auth.uid()) = id',
    ],
    helpedCount: 5,
  },
  {
    id: 'stuck-3',
    handle: 'aria_ops',
    tool: 'Vite + OAuth',
    problem:
      'Sign-in works on localhost:5173 but OAuth redirects back to localhost on production Vercel deploys.',
    quickHints: [
      'Add https://<domain>/** to Supabase Auth Redirect URLs',
      'Set Site URL to production domain in URL Configuration',
    ],
    helpedCount: 4,
  },
];

const COMING_BUILDERS = [
  { handle: 'mira', color: 'bg-[#8ce619] text-[#141711]', note: 'ReceiptRadar' },
  { handle: 'kai', color: 'bg-[#facc15] text-[#141711]', note: 'ChordSketch' },
  { handle: 'devon', color: 'bg-[#38bdf8] text-[#141711]', note: 'ExplainTree' },
  { handle: 'sara', color: 'bg-[#ff6242] text-white', note: 'ClinicSync' },
  { handle: 'leo', color: 'bg-[#f3eedc] text-[#141711]', note: 'Capybara' },
  { handle: 'aria', color: 'bg-[#a3e635] text-[#141711]', note: 'LedgerPulse' },
];

const BANNER_BACKGROUNDS = [
  '/bg/bg-pair-table.jpg',
  '/bg/bg-launch-desk.jpg',
  '/bg/bg-studio-night.jpg',
];

const MODERN_PLATFORMS = [
  { name: 'Claude Code', tag: 'Anthropic CLI', accent: 'bg-[#facc15] text-[#141711]' },
  { name: 'Antigravity', tag: 'Agentic IDE', accent: 'bg-[#8ce619] text-[#141711]' },
  { name: 'Cursor', tag: 'AI Editor', accent: 'bg-white text-[#141711]' },
  { name: 'OpenAI Codex', tag: 'Cloud Agents', accent: 'bg-sky-400 text-[#141711]' },
  { name: 'Windsurf', tag: 'Cascade Flow', accent: 'bg-emerald-300 text-[#141711]' },
  { name: 'Lovable', tag: 'Full-Stack Web', accent: 'bg-rose-400 text-white' },
  { name: 'Bolt.new', tag: 'Browser Sandbox', accent: 'bg-amber-300 text-[#141711]' },
  { name: 'v0 by Vercel', tag: 'UI Generation', accent: 'bg-zinc-200 text-[#141711]' },
  { name: 'Replit Agent', tag: 'Live Deploy', accent: 'bg-orange-400 text-[#141711]' },
];

export function LandingPage() {
  const { setAuthModalOpen } = useAuth();
  const [heroProgress, setHeroProgress] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [bannerBgIdx, setBannerBgIdx] = useState(0);
  const [activePlatIdx, setActivePlatIdx] = useState(0);
  const [imComing, setImComing] = useState(false);
  const [hoveredShipId, setHoveredShipId] = useState<string | null>(null);
  const [hintDrafts, setHintDrafts] = useState<Record<string, string>>({});
  const [submittedHints, setSubmittedHints] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    const bgT = window.setInterval(() => {
      setBannerBgIdx((i) => (i + 1) % BANNER_BACKGROUNDS.length);
      setActivePlatIdx((i) => (i + 1) % MODERN_PLATFORMS.length);
    }, 3800);
    return () => {
      window.clearInterval(t);
      window.clearInterval(bgT);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        setHeroProgress(Math.max(0, Math.min(1, window.scrollY / Math.min(900, maxScroll))));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const barSchedule = getVibeBarSchedule(now);

  const submitQuickHint = (problemId: string, hintText: string) => {
    const clean = hintText.trim();
    if (!clean) return;
    setSubmittedHints((prev) => ({
      ...prev,
      [problemId]: [...(prev[problemId] ?? []), clean],
    }));
    setHintDrafts((prev) => ({ ...prev, [problemId]: '' }));
  };

  const featuredShip = JUST_SHIPPED[0]!;
  const gridShips = JUST_SHIPPED.slice(1);

  return (
    <div className="min-h-screen bg-[#070907] text-[#f3efe4]">
      {/* Sticky Minimal Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070907]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="vibe-accent-grad flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#141711] vibe-stamp-shadow">
              <Radio className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-[#f3efe4]">
              VibeRoom
            </span>
            <span className="hidden rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-[#9da694] sm:inline">
              NIGHT STUDIO · 18+
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-[#9da694] md:flex">
            <a href="#vibe-hour" className="transition hover:text-[#8ce619]">
              Tonight&apos;s Vibe Hour
            </a>
            <a href="#just-shipped" className="transition hover:text-[#8ce619]">
              Just Shipped
            </a>
            <a href="#stuck-now" className="transition hover:text-[#8ce619]">
              Stuck Right Now
            </a>
            <a href="#hackathon" className="transition hover:text-[#facc15]">
              Hackathon
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-lg border border-white/15 bg-[#121610] px-3.5 py-1.5 text-xs font-semibold text-[#f3efe4] transition hover:border-[#8ce619]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="vibe-yellow-grad rounded-lg border-2 border-[#141711] px-4 py-1.5 text-xs font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
            >
              Leave Light On
            </button>
          </div>
        </div>
      </header>

      {/* 1. COMPACT HERO: THE LIT BUILDING + PEEK INSIDE */}
      <LitBuildingHero />

      {/* 2. CHANGING PHOTO BACKDROP BANNER BETWEEN CAUTION STRIPS (Unwize-style scale contrast) */}
      <section aria-label="Core idea and modern AI platforms">
        <div className="vibe-caution-strip w-full" />

        <div className="relative overflow-hidden bg-[#0a0c09]">
          {BANNER_BACKGROUNDS.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                bannerBgIdx === i ? 'opacity-45' : 'opacity-0'
              }`}
            />
          ))}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(7,9,7,0.92) 0%, rgba(7,9,7,0.68) 48%, rgba(7,9,7,0.92) 100%)',
            }}
          />

          <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-6 px-4 py-10 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-1.5">
              <h2 className="font-display text-2xl font-black text-white sm:text-3xl leading-tight">
                Test every AI app{' '}
                <span className="font-editorial italic font-normal text-[#facc15]">before</span>{' '}
                it gets ignored.
              </h2>
              <p className="text-xs text-[#d4dcd0]">
                Post your deployed app, enter The Daily Vibe Bar, and swap honest live feedback within 24 hours.
              </p>
            </div>

            <div className="lg:col-span-3 flex lg:justify-center">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#141711] bg-[#f3eedc] px-5 py-2.5 text-xs font-black text-[#141711] shadow-xl transition hover:bg-[#8ce619]"
              >
                Enter Vibe Bar
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#141711] text-white">
                  <ArrowRight className="h-3 w-3" />
                </span>
              </button>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-x-6 gap-y-3 border-l border-white/15 pl-5 font-mono text-xs">
              <div>
                <div className="text-sm font-black text-[#facc15]">24h Target</div>
                <div className="text-[11px] text-[#c6cebf]">Real human feedback</div>
              </div>
              <div>
                <div className="text-sm font-black text-[#facc15]">1–2 PM ET</div>
                <div className="text-[11px] text-[#c6cebf]">Daily global Vibe Hour</div>
              </div>
              <div>
                <div className="text-sm font-black text-white">46+ Sandboxes</div>
                <div className="text-[11px] text-[#c6cebf]">Play &amp; remix live</div>
              </div>
              <div>
                <div className="text-sm font-black text-[#8ce619]">Zero Bots</div>
                <div className="text-[11px] text-[#c6cebf]">Give 2 reviews first</div>
              </div>
            </div>
          </div>
        </div>

        <div className="vibe-caution-strip w-full" />

        {/* EDITORIAL MODERN PLATFORMS STRIP ("Builders from ...") */}
        <div className="border-b border-white/10 bg-[#050605] px-4 py-7 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xl sm:text-2xl font-black text-white">
              <span className="font-editorial">Built with</span>
              <span className="text-[#9da694]">@</span>
              <span
                key={MODERN_PLATFORMS[activePlatIdx]!.name}
                className={`animate-pop-in -rotate-1 rounded-lg px-3 py-0.5 font-display font-black ${MODERN_PLATFORMS[activePlatIdx]!.accent}`}
              >
                {MODERN_PLATFORMS[activePlatIdx]!.name}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {MODERN_PLATFORMS.map((plat, idx) => (
                <button
                  key={plat.name}
                  type="button"
                  onClick={() => setActivePlatIdx(idx)}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold transition ${
                    activePlatIdx === idx
                      ? 'border-[#8ce619] bg-[#8ce619]/15 text-[#8ce619]'
                      : 'border-white/10 bg-[#0e110c] text-[#9da694] hover:text-white'
                  }`}
                >
                  {plat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. FULL-BLEED VIRAL MEME REALITY STRIP (NO OUTER BOX!) */}
      <section aria-label="Builder Reality Meme Strip">
        <ClayVibeStage progress={heroProgress} />
      </section>

      {/* 3. VIBE HOUR STRIP: NARROW ELEVATED CREAM CONTRAST BAR + WHO IS COMING */}
      <section id="vibe-hour" className="bg-[#0b0d0a] py-14 px-4 sm:px-6 border-b border-white/10">
        <div className="mx-auto max-w-5xl">
          <div className="vibe-paper-note vibe-tape-strip vibe-zine-cut p-5 sm:p-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase">
                <span className="inline-flex items-center gap-1 rounded bg-[#141711] px-2.5 py-1 text-[#8ce619]">
                  <Clock className="h-3 w-3" />
                  TONIGHT&apos;S VIBE HOUR · {barSchedule.localStartFormatted} – {barSchedule.localEndFormatted}
                </span>
                <span className="rounded bg-[#facc15] px-2 py-1 text-[#141711]">
                  {barSchedule.isOpenNow ? `LIVE NOW · ${barSchedule.countdownText}` : `IN ${barSchedule.countdownText}`}
                </span>
              </div>
              <h2 className="font-display text-2xl font-black text-[#141711]">
                One hour where nobody ships into the void.
              </h2>
              <p className="max-w-xl text-xs font-medium text-neutral-700">
                1:00 PM – 2:00 PM US Eastern ({barSchedule.localZoneName}). 5m check-in, two 20m live screen-share swaps, and 15m wrap-up.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end shrink-0">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {COMING_BUILDERS.map((b) => (
                    <span
                      key={b.handle}
                      title={`@${b.handle} bringing ${b.note}`}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#141711] font-mono text-[10px] font-black ${b.color}`}
                    >
                      {b.handle[0]?.toUpperCase()}
                    </span>
                  ))}
                  {imComing && (
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#141711] bg-white font-mono text-[10px] font-black text-[#141711]">
                      YOU
                    </span>
                  )}
                </div>
                <span className="font-mono text-[11px] font-bold text-[#141711]">
                  {COMING_BUILDERS.length + (imComing ? 1 : 0)} coming tonight
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setImComing((c) => !c)}
                  className={`rounded-xl border-2 border-[#141711] px-4 py-2 text-xs font-black transition ${
                    imComing ? 'bg-[#8ce619] text-[#141711]' : 'bg-white text-[#141711] hover:bg-[#facc15]'
                  }`}
                >
                  {imComing ? '✓ On Tonight’s List' : '+ Say I’m Coming'}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="rounded-xl border-2 border-[#141711] bg-[#141711] px-4 py-2 text-xs font-black text-[#8ce619] hover:opacity-90"
                >
                  Open Bar Door →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. JUST SHIPPED: ASYMMETRIC SHOWCASE (1 LARGE SPOT + 4 HOVER-PLAYABLE CARDS) */}
      <section id="just-shipped" className="vibe-kraft-board py-20 px-4 sm:px-6 border-b border-white/10">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#8ce619]">
                JUST SHIPPED BY MEMBERS
              </span>
              <h2 className="mt-1.5 font-display text-3xl font-black text-white sm:text-4xl">
                Hover any launch to{' '}
                <span className="font-editorial italic font-normal text-[#facc15]">play</span> the preview.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="font-mono text-xs font-bold text-[#8ce619] hover:underline"
            >
              Ship yours here →
            </button>
          </div>

          <div className="grid gap-5 lg:grid-cols-12 items-stretch">
            {/* LARGE FEATURED SPOTLIGHT (7 cols) */}
            <article
              onMouseEnter={() => setHoveredShipId(featuredShip.id)}
              onMouseLeave={() => setHoveredShipId(null)}
              className="lg:col-span-7 group relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#facc15]/60 bg-[#0d120b] vibe-stamp-yellow transition hover:-translate-y-1"
            >
              <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-black">
                <img
                  src={featuredShip.previewImage}
                  alt={featuredShip.name}
                  className={`h-full w-full object-cover transition duration-700 ${
                    hoveredShipId === featuredShip.id ? 'scale-105 brightness-110' : 'brightness-90'
                  }`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d120b] via-black/25 to-transparent" />

                <span className="absolute left-4 top-4 -rotate-1 rounded border border-[#141711] bg-[#facc15] px-2.5 py-0.5 font-mono text-[10px] font-black text-[#141711]">
                  {featuredShip.badge}
                </span>

                {/* Animated Play Bar when hovered */}
                <div
                  className={`absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl border px-3 py-2 font-mono text-[11px] backdrop-blur-md transition-all duration-300 ${
                    hoveredShipId === featuredShip.id
                      ? 'border-[#8ce619] bg-[#0b0e09]/90 text-[#8ce619]'
                      : 'border-white/15 bg-black/70 text-[#f3efe4]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 font-bold">
                    <Play
                      className={`h-3.5 w-3.5 ${
                        hoveredShipId === featuredShip.id ? 'fill-[#8ce619] animate-pulse' : ''
                      }`}
                    />
                    {hoveredShipId === featuredShip.id
                      ? featuredShip.hoverStatus
                      : 'Hover card to preview live launch'}
                  </span>
                  <span className="text-[#facc15]">{featuredShip.tool}</span>
                </div>
              </div>

              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-black text-white">{featuredShip.name}</h3>
                  <span className="font-mono text-xs text-[#8ce619]">@{featuredShip.maker}</span>
                </div>
                <p className="text-sm leading-relaxed text-[#c6cebf]">{featuredShip.pitch}</p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="vibe-accent-grad inline-flex items-center gap-1.5 rounded-xl border-2 border-[#141711] px-4 py-2 text-xs font-black"
                  >
                    Try &amp; Critique <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={featuredShip.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 font-mono text-xs text-[#facc15] hover:underline"
                  >
                    Live Build <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </article>

            {/* SMALLER STAGGERED 4 CARDS (5 cols, 2x2 subtle tilts) */}
            <div className="lg:col-span-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {gridShips.map((item, idx) => {
                const isHover = hoveredShipId === item.id;
                const tilts = ['tilt-n1 vibe-zine-cut', 'tilt-p05 vibe-zine-cut-alt', 'tilt-p1 vibe-zine-cut', 'tilt-n05 vibe-zine-cut-alt'];
                return (
                  <article
                    key={item.id}
                    onMouseEnter={() => setHoveredShipId(item.id)}
                    onMouseLeave={() => setHoveredShipId(null)}
                    className={`vibe-tilt-card ${tilts[idx % tilts.length]} flex flex-col justify-between overflow-hidden border-2 border-white/15 bg-[#111510] vibe-stamp-shadow hover:border-[#8ce619]/70`}
                  >
                    <div>
                      <div className="relative h-28 w-full overflow-hidden bg-black">
                        <img
                          src={item.previewImage}
                          alt={item.name}
                          className={`h-full w-full object-cover transition duration-500 ${
                            isHover ? 'scale-110 brightness-110' : 'brightness-85'
                          }`}
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <span className="absolute left-2 top-2 rounded bg-[#141711]/90 px-1.5 py-0.5 font-mono text-[9px] font-black text-[#facc15]">
                          {item.badge}
                        </span>
                        {isHover && (
                          <div className="animate-fade-up absolute inset-x-2 bottom-2 flex items-center gap-1 rounded bg-[#8ce619] px-2 py-0.5 font-mono text-[9px] font-black text-[#141711]">
                            <Play className="h-2.5 w-2.5 fill-current" />
                            <span className="truncate">{item.hoverStatus}</span>
                          </div>
                        )}
                      </div>

                      <div className="p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-1 font-mono text-[9px] text-[#9da694]">
                          <span className="text-[#8ce619]">@{item.maker}</span>
                          <span>{item.tool}</span>
                        </div>
                        <h3 className="text-sm font-black text-white leading-snug">{item.name}</h3>
                        <p className="line-clamp-2 text-[11px] text-[#b4beac]">{item.pitch}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 px-3.5 py-2 font-mono text-[10px]">
                      <button
                        type="button"
                        onClick={() => setAuthModalOpen(true)}
                        className="font-bold text-[#8ce619] hover:underline"
                      >
                        Give feedback
                      </button>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-zinc-400 hover:text-[#facc15]"
                        aria-label={`Open ${item.name}`}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. STUCK RIGHT NOW: FEEL USEFUL BEFORE YOU EVEN SIGN UP */}
      <section id="stuck-now" className="vibe-cork-surface py-20 px-4 sm:px-6 border-b border-white/10">
        <div className="mx-auto max-w-4xl space-y-8">
          <div className="space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff6242]/50 bg-[#ff6242]/15 px-3 py-1 font-mono text-[10px] font-black text-[#ff866d]">
              <Flame className="h-3.5 w-3.5" />
              STUCK RIGHT NOW · HELP BEFORE YOU EVEN SIGN UP
            </span>
            <h2 className="font-display text-3xl font-black text-white sm:text-4xl">
              Know the fix? Drop a 1-line hint right here.
            </h2>
            <p className="mx-auto max-w-xl text-xs text-[#b7c0b0]">
              No account wall to be helpful. Tap a quick fix or type a hint — builders see what unblocked them the second they return.
            </p>
          </div>

          <div className="space-y-4">
            {STUCK_PROBLEMS.map((item, idx) => {
              const userHints = submittedHints[item.id] ?? [];
              return (
                <article
                  key={item.id}
                  className={`vibe-tilt-card ${
                    idx % 2 === 0 ? 'tilt-n05 vibe-zine-cut' : 'tilt-p05 vibe-zine-cut-alt'
                  } border-2 border-white/15 bg-[#10140f] p-5 vibe-stamp-shadow space-y-3`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#ff6242] px-2 py-0.5 font-black text-white">STUCK</span>
                      <span className="font-bold text-[#8ce619]">@{item.handle}</span>
                      <span className="text-zinc-500">· {item.tool}</span>
                    </div>
                    <span className="text-[#facc15]">
                      {item.helpedCount + userHints.length} builder hints sent
                    </span>
                  </div>

                  <p className="text-sm font-bold text-white leading-snug">{item.problem}</p>

                  {/* 1-tap Hint Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {item.quickHints.map((hint) => (
                      <button
                        key={hint}
                        type="button"
                        onClick={() => submitQuickHint(item.id, hint)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#090c08] px-2.5 py-1 text-[11px] font-medium text-[#d4dcd0] transition hover:border-[#8ce619] hover:text-[#8ce619]"
                      >
                        <Lightbulb className="h-3 w-3 text-[#facc15]" />
                        {hint}
                      </button>
                    ))}
                  </div>

                  {userHints.length > 0 && (
                    <div className="space-y-1 rounded-lg border border-[#8ce619]/35 bg-[#8ce619]/10 p-2.5 text-xs text-[#d9f99d]">
                      {userHints.map((h, i) => (
                        <div key={i}>
                          <strong>Your hint queued for @{item.handle}:</strong> {h}
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitQuickHint(item.id, hintDrafts[item.id] ?? '');
                    }}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      value={hintDrafts[item.id] ?? ''}
                      onChange={(e) => setHintDrafts((p) => ({ ...p, [item.id]: e.target.value }))}
                      placeholder={`Send @${item.handle} a quick pointer (no login needed)...`}
                      className="flex-1 rounded-xl border border-white/15 bg-[#070907] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#8ce619] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="vibe-accent-grad inline-flex items-center gap-1 rounded-xl border border-[#141711] px-3.5 py-2 text-xs font-black"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send Hint
                    </button>
                  </form>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. THIS WEEK'S HACKATHON: NARROWER CONTRAST CARD */}
      <section id="hackathon" className="bg-[#080a08] py-20 px-4 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="vibe-paper-note vibe-tape-strip vibe-tilt-card tilt-n05 vibe-zine-cut-alt p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-black uppercase">
              <span className="inline-flex items-center gap-1.5 rounded bg-[#141711] px-2.5 py-1 text-[#facc15]">
                <Trophy className="h-3.5 w-3.5" />
                THIS WEEK&apos;S FREE HACKATHON
              </span>
              <span className="rounded bg-[#8ce619] px-2.5 py-1 text-[#141711]">
                DEADLINE: SUNDAY 11:59 PM ET
              </span>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[11px] font-bold uppercase text-neutral-600">
                THEME
              </div>
              <h2 className="font-display text-2xl font-black text-[#141711] sm:text-3xl">
                &ldquo;30-Second Micro-Utilities: Instant Value, Zero Onboarding&rdquo;
              </h2>
              <p className="text-xs leading-relaxed text-neutral-800 sm:text-sm">
                Build any tiny web app someone can understand and use in under 30 seconds. Judged live by members on <strong>Usefulness, Execution, and Originality</strong>.
              </p>
            </div>

            <div className="grid gap-3 rounded-xl border-2 border-[#141711] bg-[#141711] p-4 text-xs text-[#f3efe4] sm:grid-cols-3">
              <div>
                <div className="font-mono text-[9px] text-[#facc15]">REWARD</div>
                <div className="mt-0.5 font-bold">#1 Homepage Spotlight + 200 Karma</div>
              </div>
              <div>
                <div className="font-mono text-[9px] text-[#8ce619]">ENTRY FEE</div>
                <div className="mt-0.5 font-bold">Free forever · 18+ Builders</div>
              </div>
              <div>
                <div className="font-mono text-[9px] text-sky-300">IP OWNERSHIP</div>
                <div className="mt-0.5 font-bold">You keep 100% of your code</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-neutral-700">
                <ShieldCheck className="h-4 w-4 text-[#65c80d]" />
                Sandboxed previews · Give 2 reviews before posting
              </span>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#141711] bg-[#8ce619] px-5 py-2.5 text-xs font-black text-[#141711] vibe-stamp-shadow transition hover:-translate-y-0.5"
              >
                <Users className="h-3.5 w-3.5" />
                Enter This Week&apos;s Theme
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
