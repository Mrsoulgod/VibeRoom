import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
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
import { RevealOnScroll } from '../components/RevealOnScroll.js';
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
      'Normalize onto offscreen canvas first',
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
      'Add a matching SELECT policy — Postgres checks SELECT before UPDATE',
      'Verify with (select auth.uid()) = id',
    ],
    helpedCount: 5,
  },
];

const COMING_BUILDERS = [
  { handle: 'mira', color: 'bg-[#8ce619] text-[#141711]', note: 'ReceiptRadar' },
  { handle: 'kai', color: 'bg-[#facc15] text-[#141711]', note: 'ChordSketch' },
  { handle: 'devon', color: 'bg-[#38bdf8] text-[#141711]', note: 'ExplainTree' },
  { handle: 'sara', color: 'bg-[#ff6242] text-white', note: 'ClinicSync' },
  { handle: 'leo', color: 'bg-[#f3eedc] text-[#141711]', note: 'Capybara' },
];

const BANNER_BACKGROUNDS = [
  '/bg/bg-pair-table.jpg',
  '/bg/bg-launch-desk.jpg',
  '/bg/bg-studio-night.jpg',
];

const MODERN_PLATFORMS = [
  { name: 'Claude Code', accent: 'bg-[#facc15] text-[#141711]' },
  { name: 'Antigravity', accent: 'bg-[#8ce619] text-[#141711]' },
  { name: 'Cursor', accent: 'bg-white text-[#141711]' },
  { name: 'OpenAI Codex', accent: 'bg-sky-400 text-[#141711]' },
  { name: 'Windsurf', accent: 'bg-emerald-300 text-[#141711]' },
  { name: 'Lovable', accent: 'bg-rose-400 text-white' },
  { name: 'Bolt.new', accent: 'bg-amber-300 text-[#141711]' },
  { name: 'v0 by Vercel', accent: 'bg-zinc-200 text-[#141711]' },
  { name: 'Replit Agent', accent: 'bg-orange-400 text-[#141711]' },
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
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#070907]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="vibe-accent-grad flex h-7 w-7 items-center justify-center rounded-lg border border-[#141711]">
              <Radio className="h-3.5 w-3.5" />
            </span>
            <span className="font-display text-base font-extrabold tracking-tight text-[#f3efe4]">
              VibeRoom
            </span>
          </div>

          <nav className="hidden items-center gap-7 text-xs font-medium text-[#9da694] md:flex">
            <a href="#vibe-hour" className="transition hover:text-white">
              Vibe Hour
            </a>
            <a href="#just-shipped" className="transition hover:text-white">
              Just Shipped
            </a>
            <a href="#stuck-now" className="transition hover:text-white">
              Stuck
            </a>
            <a href="#hackathon" className="transition hover:text-[#facc15]">
              Hackathon
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#cfd6c8] transition hover:text-white"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="vibe-yellow-grad rounded-lg border border-[#141711] px-3.5 py-1.5 text-xs font-black transition hover:-translate-y-0.5"
            >
              Leave Light On
            </button>
          </div>
        </div>
      </header>

      {/* 1. SPACIOUS HERO: THE LIT BUILDING + PEEK INSIDE */}
      <LitBuildingHero />

      {/* 2. SCROLLY BEAT: CHANGING STUDIO PHOTO BANNER + QUIET PLATFORM CYCLE */}
      <RevealOnScroll>
        <section aria-label="Core idea and modern AI platforms" className="my-10">
          <div className="vibe-caution-strip w-full" />

          <div className="relative overflow-hidden bg-[#0a0c09]">
            {BANNER_BACKGROUNDS.map((src, i) => (
              <img
                key={src}
                src={src}
                alt=""
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                  bannerBgIdx === i ? 'opacity-50' : 'opacity-0'
                }`}
              />
            ))}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(7,9,7,0.88) 0%, rgba(7,9,7,0.58) 50%, rgba(7,9,7,0.88) 100%)',
              }}
            />

            <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-2">
                <h2 className="font-display text-2xl font-black text-white sm:text-3xl leading-tight">
                  Test every AI app{' '}
                  <span className="font-editorial italic font-normal text-[#facc15]">before</span>{' '}
                  it gets ignored.
                </h2>
                <p className="text-xs leading-relaxed text-[#d4dcd0]">
                  Post your live URL, join The Daily Vibe Bar, and swap honest human feedback within 24 hours.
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
                  <div className="text-[11px] text-[#c6cebf]">Human feedback</div>
                </div>
                <div>
                  <div className="text-sm font-black text-[#facc15]">1–2 PM ET</div>
                  <div className="text-[11px] text-[#c6cebf]">Daily Vibe Hour</div>
                </div>
                <div>
                  <div className="text-sm font-black text-white">46+ Games</div>
                  <div className="text-[11px] text-[#c6cebf]">Playable inline</div>
                </div>
                <div>
                  <div className="text-sm font-black text-[#8ce619]">Zero Bots</div>
                  <div className="text-[11px] text-[#c6cebf]">Give 2 first</div>
                </div>
              </div>
            </div>
          </div>

          <div className="vibe-caution-strip w-full" />

          {/* Clean Un-cluttered Editorial Platform Line (no pill pileup) */}
          <div className="bg-[#070907] px-4 py-8 sm:px-6">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 text-lg sm:text-xl font-black text-white">
                <span className="font-editorial font-normal text-[#cfd6c8]">Built with</span>
                <span
                  key={MODERN_PLATFORMS[activePlatIdx]!.name}
                  className={`animate-pop-in -rotate-1 rounded-md px-2.5 py-0.5 font-display text-base font-black ${MODERN_PLATFORMS[activePlatIdx]!.accent}`}
                >
                  {MODERN_PLATFORMS[activePlatIdx]!.name}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#7c8773]">
                {MODERN_PLATFORMS.map((plat, idx) => (
                  <button
                    key={plat.name}
                    type="button"
                    onClick={() => setActivePlatIdx(idx)}
                    className={`transition ${
                      activePlatIdx === idx ? 'text-[#8ce619] font-bold' : 'hover:text-white'
                    }`}
                  >
                    {plat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* 3. SCROLLY BEAT: EDGE-TO-EDGE MEME STRIP + ASYMMETRIC CURE NOTE */}
      <RevealOnScroll>
        <section aria-label="Builder Reality Meme Strip">
          <ClayVibeStage progress={heroProgress} />
        </section>
      </RevealOnScroll>

      {/* 4. SCROLLY BEAT: VIBE HOUR STRIP (OFFSET LEFT, GENEROUS DARK SPACE) */}
      <RevealOnScroll>
        <section id="vibe-hour" className="py-20 px-4 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <div className="vibe-paper-note vibe-tape-strip vibe-zine-cut max-w-3xl p-6 sm:p-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase">
                  <span className="inline-flex items-center gap-1 rounded bg-[#141711] px-2 py-0.5 text-[#8ce619]">
                    <Clock className="h-3 w-3" />
                    {barSchedule.localStartFormatted} – {barSchedule.localEndFormatted}
                  </span>
                  <span className="text-neutral-700">
                    {barSchedule.isOpenNow ? `OPEN · ${barSchedule.countdownText}` : `IN ${barSchedule.countdownText}`}
                  </span>
                </div>
                <h2 className="font-display text-xl font-black text-[#141711]">
                  Tonight&apos;s Vibe Hour
                </h2>
                <p className="text-xs text-neutral-700">
                  1:00–2:00 PM US Eastern ({barSchedule.localZoneName}). Pair up live, share screens, leave with friends.
                </p>
              </div>

              <div className="flex flex-col items-start gap-2.5 sm:items-end shrink-0">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {COMING_BUILDERS.map((b) => (
                      <span
                        key={b.handle}
                        title={`@${b.handle} bringing ${b.note}`}
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#141711] font-mono text-[9px] font-black ${b.color}`}
                      >
                        {b.handle[0]?.toUpperCase()}
                      </span>
                    ))}
                    {imComing && (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#141711] bg-white font-mono text-[9px] font-black text-[#141711]">
                        YOU
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[10px] font-bold text-neutral-700">
                    {COMING_BUILDERS.length + (imComing ? 1 : 0)} coming
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setImComing((c) => !c)}
                  className={`rounded-xl border-2 border-[#141711] px-4 py-1.5 text-xs font-black transition ${
                    imComing ? 'bg-[#8ce619] text-[#141711]' : 'bg-white text-[#141711] hover:bg-[#facc15]'
                  }`}
                >
                  {imComing ? '✓ On Tonight’s List' : '+ Say I’m Coming'}
                </button>
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* 5. SCROLLY BEAT: JUST SHIPPED (1 LARGE SPOT + 3 UNEVEN RIGHT CARDS) */}
      <RevealOnScroll>
        <section id="just-shipped" className="py-24 px-4 sm:px-6 border-t border-white/[0.06]">
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#8ce619]">
                  JUST SHIPPED
                </span>
                <h2 className="mt-1 font-display text-3xl font-black text-white sm:text-4xl">
                  Hover any launch to{' '}
                  <span className="font-editorial italic font-normal text-[#facc15]">play</span>.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="font-mono text-xs text-[#9da694] hover:text-[#8ce619]"
              >
                Ship yours →
              </button>
            </div>

            <div className="grid gap-6 lg:grid-cols-12 items-start">
              {/* LARGE FEATURED LAUNCH (7 cols) */}
              <article
                onMouseEnter={() => setHoveredShipId(featuredShip.id)}
                onMouseLeave={() => setHoveredShipId(null)}
                className="lg:col-span-7 group overflow-hidden rounded-2xl border border-white/15 bg-[#0d110c] transition hover:-translate-y-1 hover:border-[#facc15]/60"
              >
                <div className="relative h-72 w-full overflow-hidden bg-black">
                  <img
                    src={featuredShip.previewImage}
                    alt={featuredShip.name}
                    className={`h-full w-full object-cover transition duration-700 ${
                      hoveredShipId === featuredShip.id ? 'scale-105 brightness-110' : 'brightness-85'
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d110c] via-transparent to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl bg-black/75 px-3.5 py-2 font-mono text-[11px] backdrop-blur-md">
                    <span className="inline-flex items-center gap-2 text-[#8ce619]">
                      <Play className={`h-3.5 w-3.5 ${hoveredShipId === featuredShip.id ? 'fill-[#8ce619]' : ''}`} />
                      {hoveredShipId === featuredShip.id ? featuredShip.hoverStatus : 'Hover to preview'}
                    </span>
                    <span className="text-[#9da694]">{featuredShip.tool}</span>
                  </div>
                </div>

                <div className="p-6 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-black text-white">{featuredShip.name}</h3>
                    <span className="font-mono text-xs text-[#8ce619]">@{featuredShip.maker}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#b4beac]">{featuredShip.pitch}</p>
                </div>
              </article>

              {/* 3 QUIET STAGGERED LAUNCHES (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                {gridShips.map((item, idx) => {
                  const isHover = hoveredShipId === item.id;
                  const tilts = ['tilt-n05', 'tilt-p05', 'tilt-n1'];
                  return (
                    <article
                      key={item.id}
                      onMouseEnter={() => setHoveredShipId(item.id)}
                      onMouseLeave={() => setHoveredShipId(null)}
                      className={`vibe-tilt-card ${tilts[idx % tilts.length]} flex items-center gap-4 overflow-hidden rounded-xl border border-white/12 bg-[#0f130d] p-3 hover:border-[#8ce619]/60`}
                    >
                      <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-black">
                        <img
                          src={item.previewImage}
                          alt={item.name}
                          className={`h-full w-full object-cover transition duration-500 ${
                            isHover ? 'scale-110' : 'opacity-85'
                          }`}
                        />
                        {isHover && (
                          <span className="absolute inset-0 flex items-center justify-center bg-black/50">
                            <Play className="h-5 w-5 fill-[#8ce619] text-[#8ce619]" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between font-mono text-[9px] text-[#9da694]">
                          <span className="text-[#8ce619]">@{item.maker}</span>
                          <span>{item.tool}</span>
                        </div>
                        <h3 className="truncate text-sm font-black text-white">{item.name}</h3>
                        <p className="line-clamp-2 text-[11px] text-[#9da694]">
                          {isHover ? item.hoverStatus : item.pitch}
                        </p>
                      </div>

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="shrink-0 p-2 text-zinc-500 hover:text-[#facc15]"
                        aria-label={`Open ${item.name}`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* 6. SCROLLY BEAT: STUCK RIGHT NOW (OFFSET RIGHT — FEEL USEFUL BEFORE SIGNING UP) */}
      <RevealOnScroll>
        <section id="stuck-now" className="py-24 px-4 sm:px-6 border-t border-white/[0.06]">
          <div className="mx-auto max-w-6xl">
            <div className="ml-auto max-w-2xl space-y-7">
              <div className="space-y-1.5">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#ff866d]">
                  STUCK RIGHT NOW · NO LOGIN NEEDED TO HELP
                </span>
                <h2 className="font-display text-3xl font-black text-white">
                  Know the fix? Drop a 1-line hint.
                </h2>
              </div>

              <div className="space-y-4">
                {STUCK_PROBLEMS.map((item, idx) => {
                  const userHints = submittedHints[item.id] ?? [];
                  return (
                    <article
                      key={item.id}
                      className={`vibe-tilt-card ${
                        idx % 2 === 0 ? 'tilt-n05' : 'tilt-p05'
                      } rounded-xl border border-white/12 bg-[#0d110c] p-5 space-y-3`}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="text-[#8ce619]">
                          @{item.handle} · <span className="text-zinc-500">{item.tool}</span>
                        </span>
                        <span className="text-[#facc15]">
                          {item.helpedCount + userHints.length} hints
                        </span>
                      </div>

                      <p className="text-sm font-medium text-white leading-relaxed">{item.problem}</p>

                      <div className="flex flex-wrap gap-1.5">
                        {item.quickHints.map((hint) => (
                          <button
                            key={hint}
                            type="button"
                            onClick={() => submitQuickHint(item.id, hint)}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#070907] px-2.5 py-1 text-[11px] text-[#cfd6c8] transition hover:border-[#8ce619] hover:text-[#8ce619]"
                          >
                            <Lightbulb className="h-3 w-3 text-[#facc15]" />
                            {hint}
                          </button>
                        ))}
                      </div>

                      {userHints.length > 0 && (
                        <div className="rounded-lg bg-[#8ce619]/10 px-3 py-2 text-xs text-[#d9f99d]">
                          Sent to @{item.handle}: {userHints[userHints.length - 1]}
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
                          placeholder={`Hint for @${item.handle}...`}
                          className="flex-1 rounded-lg border border-white/10 bg-[#070907] px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:border-[#8ce619] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#8ce619] hover:text-[#141711]"
                        >
                          <Send className="h-3 w-3" />
                        </button>
                      </form>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* 7. SCROLLY BEAT: THIS WEEK'S HACKATHON (OFFSET LEFT, SMALLER CONTRAST CARD) */}
      <RevealOnScroll>
        <section id="hackathon" className="py-24 px-4 sm:px-6 border-t border-white/[0.06]">
          <div className="mx-auto max-w-6xl">
            <div className="vibe-paper-note vibe-tape-strip vibe-tilt-card tilt-n05 vibe-zine-cut-alt max-w-xl p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-black uppercase">
                <span className="inline-flex items-center gap-1.5 rounded bg-[#141711] px-2 py-0.5 text-[#facc15]">
                  <Trophy className="h-3 w-3" />
                  THIS WEEK&apos;S HACKATHON
                </span>
                <span className="text-neutral-700">DEADLINE: SUN 11:59 PM ET</span>
              </div>

              <h2 className="font-display text-2xl font-black text-[#141711]">
                &ldquo;30-Second Micro-Utilities&rdquo;
              </h2>
              <p className="text-xs leading-relaxed text-neutral-800">
                Build any small app someone understands in 30 seconds. Reward: <strong>#1 Spotlight + 200 Karma</strong>. Free to enter; you keep 100% ownership.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-neutral-700">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#65c80d]" />
                  Sandboxed · 18+ Builders
                </span>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#141711] bg-[#8ce619] px-4 py-2 text-xs font-black text-[#141711] transition hover:-translate-y-0.5"
                >
                  <Users className="h-3.5 w-3.5" />
                  Enter Theme
                </button>
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      <Footer />
    </div>
  );
}
