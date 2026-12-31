import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Flame,
  Gamepad2,
  Handshake,
  Layers,
  Lightbulb,
  MessageSquare,
  PenTool,
  Play,
  Radio,
  Send,
  ShieldCheck,
  Terminal,
  Trophy,
  Users,
  Video,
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
}

const JUST_SHIPPED: ShippedSpotlight[] = [
  {
    id: 'ship-1',
    name: 'ReceiptRadar OCR',
    maker: 'mira_vibes',
    tool: 'Cursor + Supabase',
    pitch: 'Snap a dinner receipt, tap your items, and split with one shareable link. Zero signup for friends.',
    url: 'https://vibe-room-sync-server.vercel.app',
    previewImage: '/memes/meme-vibe-bar-win.jpg',
    hoverStatus: 'Playing live receipt split preview...',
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

const ALL_PLATFORM_FEATURES = [
  {
    step: '01',
    icon: Clock,
    title: 'The Daily Vibe Bar (1–2 PM ET)',
    tag: 'GLOBAL CLOCK · SHARDED',
    summary:
      'Everyone gathers into one synchronized daily hour (auto-adjusted to your local country clock). Browse live apps by thumbnail, deployed link, core features, and target users.',
    bullets: ['5m check-in → two 20m pair tables → 15m wrap-up', 'O(1) sharded matchmaking built for massive scale'],
    accent: 'text-[#8ce619]',
  },
  {
    step: '02',
    icon: Video,
    title: '1-on-1 Live Rooms & Secret Guard',
    tag: 'WEBRTC · SAFE SHARING',
    summary:
      'Share your screen from Cursor, Antigravity, or Claude Code alongside audio, video, and live chat. Secrets and .env values are scrubbed automatically before posting.',
    bullets: ['Pre-share API key & secret reminder + regex scrubbing', 'Skip, block, and report controls built in from day one'],
    accent: 'text-[#facc15]',
  },
  {
    step: '03',
    icon: MessageSquare,
    title: 'Homepage Feed, Roast My App & Karma',
    tag: 'GIVE 2 TO GET SPOTLIGHT',
    summary:
      'Share prototype reels, GitHub repos, and Built-With tags. Review two peer projects before posting yours, climb the Leaderboard, and unlock the #1 Homepage Spotlight.',
    bullets: ['"Roast My App" for candid UX teardown feedback', '"Stuck" mode pings builders who know your exact stack'],
    accent: 'text-sky-400',
  },
  {
    step: '04',
    icon: Gamepad2,
    title: '46+ Playable Arcade & Squads of 5',
    tag: 'SANDBOXED · REMIXABLE',
    summary:
      'Play 46+ curated browser & AI games from playable.sh inline or in fullscreen theater, remix games with maker credit, chase the Daily Drop, and join 5-person Squads.',
    bullets: ['Sandboxed iframes + zero cash-out community coins', 'Shared 5-builder squad streaks, chat & weekly ship goals'],
    accent: 'text-[#ff866d]',
  },
  {
    step: '05',
    icon: PenTool,
    title: 'Yjs Whiteboard, Replay & VibeCraft',
    tag: 'CRDT · SNAPSHOT ANCHORS',
    summary:
      'Sketch fixes directly over app screenshots in real time with Yjs + tldraw, scrub chronological prompts via Replay, anchor comments to coordinates, and use curated prompt blueprints.',
    bullets: ['Pin threaded feedback onto exact UI coordinates', 'Fork prompt histories & propose platform ideas on Roadmap'],
    accent: 'text-emerald-300',
  },
  {
    step: '06',
    icon: Handshake,
    title: 'Friends, Partners & Free Hackathon',
    tag: '100% IP OWNERSHIP',
    summary:
      'Add builders as accepted friends before DMing, match co-builders with "Looking for a Partner" tags, save ideas on mobile, and compete in weekly themed hackathons.',
    bullets: ['Notifications come strictly from real human actions', 'Judged on Usefulness, Execution & Originality — keep 100% IP'],
    accent: 'text-amber-300',
  },
] as const;

export function LandingPage() {
  const { setAuthModalOpen } = useAuth();
  const [scrollPct, setScrollPct] = useState(0);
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
        setScrollPct(Math.max(0, Math.min(1, window.scrollY / maxScroll)));
      });
    };
    onScroll();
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
  const secondaryShips = JUST_SHIPPED.slice(1);

  return (
    <div className="min-h-screen bg-[#070907] text-[#f3efe4]">
      {/* Sticky Minimal Header + Scroll Chapter Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#070907]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="vibe-accent-grad flex h-7 w-7 items-center justify-center rounded-lg border border-[#141711]">
              <Radio className="h-3.5 w-3.5" />
            </span>
            <span className="font-display text-base font-extrabold tracking-tight text-[#f3efe4]">
              VibeRoom
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[#9da694] md:flex">
            <a href="#problem" className="transition hover:text-white">
              Why VibeRoom
            </a>
            <a href="#features" className="transition hover:text-[#8ce619]">
              All Features
            </a>
            <a href="#live-proof" className="transition hover:text-white">
              Shipped &amp; Stuck
            </a>
            <a href="#vibe-hour" className="transition hover:text-[#facc15]">
              Vibe Hour &amp; Hackathon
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
        {/* Thin Scroll Progress Thread */}
        <div className="h-[2px] w-full bg-white/[0.04]">
          <div
            className="h-full bg-gradient-to-r from-[#8ce619] via-[#facc15] to-[#8ce619] transition-all duration-75"
            style={{ width: `${Math.round(scrollPct * 100)}%` }}
          />
        </div>
      </header>

      {/* CHAPTER 1: LIT NIGHT STUDIO HERO */}
      <LitBuildingHero />

      {/* CHAPTER 2: THE PROBLEM + CORE PROMISE & MODERN PLATFORMS */}
      <section id="problem" className="border-b border-white/[0.08]">
        {/* Full-bleed Changing Photo Banner */}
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
                Post your live URL, pull up a stool at The Daily Vibe Bar, and swap honest human feedback within 24 hours.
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

        {/* Clean Editorial Built-With Platform Strip */}
        <div className="bg-[#070907] px-4 py-8 sm:px-6 border-b border-white/[0.06]">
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

        {/* Full-Bleed Viral Meme Strip + Centered Cure */}
        <ClayVibeStage progress={scrollPct} />
      </section>

      {/* CHAPTER 3: ALL PLATFORM FEATURES — CLEARLY STRUCTURED ON ONE UNIFIED GRID */}
      <RevealOnScroll>
        <section id="features" className="vibe-kraft-board border-b border-white/[0.08] py-20 px-4 sm:px-6">
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#8ce619]">
                  <Layers className="h-3.5 w-3.5" />
                  EVERYTHING INSIDE VIBEROOM
                </span>
                <h2 className="font-display text-3xl font-black text-white sm:text-4xl">
                  Six rooms built to get your app{' '}
                  <span className="font-editorial italic font-normal text-[#facc15]">real users</span>,
                  not silence.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="vibe-accent-grad inline-flex items-center gap-1.5 rounded-xl border-2 border-[#141711] px-4 py-2 text-xs font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
              >
                Explore Inside Free <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {ALL_PLATFORM_FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                const tilts = ['tilt-n05', 'tilt-p05', 'tilt-n05', 'tilt-p05', 'tilt-n05', 'tilt-p05'];
                return (
                  <article
                    key={feat.step}
                    className={`vibe-tilt-card ${tilts[idx]} vibe-zine-cut flex flex-col justify-between border border-white/15 bg-[#0e120d]/95 p-5 vibe-stamp-shadow hover:border-[#8ce619]/60`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="rounded bg-white/10 px-2 py-0.5 font-bold text-[#9da694]">
                          {feat.step} · {feat.tag}
                        </span>
                        <Icon className={`h-4 w-4 ${feat.accent}`} />
                      </div>
                      <h3 className="font-display text-lg font-black text-white">{feat.title}</h3>
                      <p className="text-xs leading-relaxed text-[#b7c0b0]">{feat.summary}</p>
                    </div>

                    <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-[11px] text-[#cfd6c8]">
                      {feat.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-current ${feat.accent}`} />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* CHAPTER 4: JUST SHIPPED + STUCK RIGHT NOW SIDE BY SIDE ON ONE ALIGNED GRID */}
      <RevealOnScroll>
        <section id="live-proof" className="border-b border-white/[0.08] py-20 px-4 sm:px-6 bg-[#080b08]">
          <div className="mx-auto max-w-6xl grid gap-10 lg:grid-cols-12 items-start">
            {/* LEFT 7 COLS: JUST SHIPPED (Hover to Play) */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#8ce619]">
                    JUST SHIPPED
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-black text-white sm:text-3xl">
                    Hover any launch to{' '}
                    <span className="font-editorial italic font-normal text-[#facc15]">preview</span>
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="font-mono text-[11px] text-[#9da694] hover:text-[#8ce619]"
                >
                  Post yours →
                </button>
              </div>

              {/* Large Hero Ship Card */}
              <article
                onMouseEnter={() => setHoveredShipId(featuredShip.id)}
                onMouseLeave={() => setHoveredShipId(null)}
                className="group overflow-hidden rounded-2xl border border-white/15 bg-[#0e130d] transition hover:-translate-y-0.5 hover:border-[#facc15]/60"
              >
                <div className="relative h-60 w-full overflow-hidden bg-black">
                  <img
                    src={featuredShip.previewImage}
                    alt={featuredShip.name}
                    className={`h-full w-full object-cover transition duration-700 ${
                      hoveredShipId === featuredShip.id ? 'scale-105 brightness-110' : 'brightness-85'
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e130d] via-transparent to-transparent" />
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-lg bg-black/75 px-3 py-1.5 font-mono text-[10px] backdrop-blur-md">
                    <span className="inline-flex items-center gap-1.5 text-[#8ce619]">
                      <Play className={`h-3 w-3 ${hoveredShipId === featuredShip.id ? 'fill-[#8ce619]' : ''}`} />
                      {hoveredShipId === featuredShip.id ? featuredShip.hoverStatus : 'Hover to preview'}
                    </span>
                    <span className="text-[#9da694]">{featuredShip.tool}</span>
                  </div>
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-black text-white">{featuredShip.name}</h3>
                    <span className="font-mono text-[11px] text-[#8ce619]">@{featuredShip.maker}</span>
                  </div>
                  <p className="text-xs text-[#b4beac]">{featuredShip.pitch}</p>
                </div>
              </article>

              {/* 2 Compact Launches Underneath */}
              <div className="grid gap-4 sm:grid-cols-2">
                {secondaryShips.map((item) => {
                  const isHover = hoveredShipId === item.id;
                  return (
                    <article
                      key={item.id}
                      onMouseEnter={() => setHoveredShipId(item.id)}
                      onMouseLeave={() => setHoveredShipId(null)}
                      className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#0e130d] p-3 transition hover:border-[#8ce619]/60"
                    >
                      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-black">
                        <img
                          src={item.previewImage}
                          alt={item.name}
                          className={`h-full w-full object-cover transition duration-500 ${
                            isHover ? 'scale-110' : 'opacity-85'
                          }`}
                        />
                        {isHover && (
                          <span className="absolute inset-0 flex items-center justify-center bg-black/50">
                            <Play className="h-4 w-4 fill-[#8ce619] text-[#8ce619]" />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[9px] text-[#8ce619]">@{item.maker}</div>
                        <h3 className="truncate text-xs font-black text-white">{item.name}</h3>
                        <p className="line-clamp-1 text-[10px] text-[#9da694]">
                          {isHover ? item.hoverStatus : item.pitch}
                        </p>
                      </div>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="p-1.5 text-zinc-500 hover:text-[#facc15]"
                        aria-label={`Open ${item.name}`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* RIGHT 5 COLS: STUCK RIGHT NOW (Visitors can help immediately) */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff866d]">
                  <Flame className="h-3 w-3" />
                  STUCK RIGHT NOW · NO LOGIN NEEDED
                </span>
                <h2 className="mt-1 font-display text-2xl font-black text-white sm:text-3xl">
                  Drop a 1-line hint.
                </h2>
              </div>

              <div className="space-y-4">
                {STUCK_PROBLEMS.map((item) => {
                  const userHints = submittedHints[item.id] ?? [];
                  return (
                    <article
                      key={item.id}
                      className="rounded-xl border border-white/15 bg-[#0e120d] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="text-[#8ce619]">
                          @{item.handle} · <span className="text-zinc-500">{item.tool}</span>
                        </span>
                        <span className="text-[#facc15]">
                          {item.helpedCount + userHints.length} hints
                        </span>
                      </div>

                      <p className="text-xs font-medium text-white leading-relaxed">{item.problem}</p>

                      <div className="flex flex-wrap gap-1.5">
                        {item.quickHints.map((hint) => (
                          <button
                            key={hint}
                            type="button"
                            onClick={() => submitQuickHint(item.id, hint)}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#070907] px-2.5 py-1 text-[10px] text-[#cfd6c8] transition hover:border-[#8ce619] hover:text-[#8ce619]"
                          >
                            <Lightbulb className="h-3 w-3 text-[#facc15] shrink-0" />
                            <span className="text-left">{hint}</span>
                          </button>
                        ))}
                      </div>

                      {userHints.length > 0 && (
                        <div className="rounded-lg bg-[#8ce619]/10 px-2.5 py-1.5 text-[11px] text-[#d9f99d]">
                          Sent to @{item.handle}: {userHints[userHints.length - 1]}
                        </div>
                      )}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          submitQuickHint(item.id, hintDrafts[item.id] ?? '');
                        }}
                        className="flex gap-2"
                      >
                        <input
                          value={hintDrafts[item.id] ?? ''}
                          onChange={(e) => setHintDrafts((p) => ({ ...p, [item.id]: e.target.value }))}
                          placeholder={`Hint for @${item.handle}...`}
                          className="flex-1 rounded-lg border border-white/10 bg-[#070907] px-2.5 py-1.5 text-xs text-white placeholder-zinc-600 focus:border-[#8ce619] focus:outline-none"
                        />
                        <button
                          type="submit"
                          aria-label={`Send hint to ${item.handle}`}
                          className="inline-flex items-center justify-center rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#8ce619] hover:text-[#141711]"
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

      {/* CHAPTER 5: TONIGHT'S VIBE HOUR + WEEKLY HACKATHON + RULES (UNIFIED 2-COL GRID) */}
      <RevealOnScroll>
        <section id="vibe-hour" className="vibe-cork-surface py-20 px-4 sm:px-6 space-y-10">
          <div className="mx-auto max-w-6xl grid gap-6 lg:grid-cols-12 items-stretch">
            {/* TONIGHT'S VIBE HOUR (6 cols) */}
            <div className="lg:col-span-6 vibe-paper-note vibe-tape-strip vibe-zine-cut p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase">
                  <span className="inline-flex items-center gap-1 rounded bg-[#141711] px-2.5 py-0.5 text-[#8ce619]">
                    <Clock className="h-3 w-3" />
                    TONIGHT&apos;S VIBE HOUR · {barSchedule.localStartFormatted} – {barSchedule.localEndFormatted}
                  </span>
                  <span className="rounded bg-[#facc15] px-2 py-0.5 text-[#141711]">
                    {barSchedule.isOpenNow ? `OPEN · ${barSchedule.countdownText}` : `IN ${barSchedule.countdownText}`}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-black text-[#141711]">
                  One daily hour so nobody launches alone.
                </h2>
                <p className="text-xs leading-relaxed text-neutral-800">
                  1:00–2:00 PM US Eastern ({barSchedule.localZoneName}). 5m check-in, two 20m screen-share tables, and 15m friend wrap-up.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#141711]/15 pt-4">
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
                  className={`rounded-xl border-2 border-[#141711] px-4 py-2 text-xs font-black transition ${
                    imComing ? 'bg-[#8ce619] text-[#141711]' : 'bg-white text-[#141711] hover:bg-[#facc15]'
                  }`}
                >
                  {imComing ? '✓ On Tonight’s List' : '+ Say I’m Coming'}
                </button>
              </div>
            </div>

            {/* THIS WEEK'S HACKATHON (6 cols) */}
            <div className="lg:col-span-6 rounded-2xl border-2 border-white/15 bg-[#10140f] p-6 sm:p-7 flex flex-col justify-between gap-5 vibe-stamp-shadow">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-black uppercase">
                  <span className="inline-flex items-center gap-1.5 rounded bg-[#facc15] px-2.5 py-0.5 text-[#141711]">
                    <Trophy className="h-3 w-3" />
                    THIS WEEK&apos;S FREE HACKATHON
                  </span>
                  <span className="text-[#8ce619]">DEADLINE: SUN 11:59 PM ET</span>
                </div>
                <h2 className="font-display text-2xl font-black text-white">
                  &ldquo;30-Second Micro-Utilities&rdquo;
                </h2>
                <p className="text-xs leading-relaxed text-[#b7c0b0]">
                  Build any tiny tool someone gets in 30 seconds. Judged live by members on Usefulness, Execution &amp; Originality.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-[#080b08] p-3 font-mono text-[10px]">
                <div>
                  <div className="text-[#facc15] font-bold">REWARD</div>
                  <div className="mt-0.5 text-white">#1 Spotlight + 200 Karma</div>
                </div>
                <div>
                  <div className="text-[#8ce619] font-bold">ENTRY</div>
                  <div className="mt-0.5 text-white">Free · 18+ Builders</div>
                </div>
                <div>
                  <div className="text-sky-300 font-bold">OWNERSHIP</div>
                  <div className="mt-0.5 text-white">Keep 100% of IP</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#9da694]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#8ce619]" />
                  <Terminal className="h-3.5 w-3.5 text-[#facc15]" />
                  Sandboxed · Give 2 reviews first
                </span>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="vibe-accent-grad inline-flex items-center gap-1.5 rounded-xl border-2 border-[#141711] px-4 py-2 text-xs font-black transition hover:-translate-y-0.5"
                >
                  <Users className="h-3.5 w-3.5" />
                  Enter Theme
                </button>
              </div>
            </div>
          </div>

          {/* Grounded 3-Column Trust & Rules Summary */}
          <div className="mx-auto max-w-6xl grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-3 text-xs text-[#9da694]">
            <div>
              <strong className="font-mono text-[11px] text-white">FREE FOR BUILDERS</strong>
              <p className="mt-1">Join the club, enter weekly hackathons, and list apps in The Vibe Bar for free.</p>
            </div>
            <div>
              <strong className="font-mono text-[11px] text-white">SANDBOXED &amp; SCRUBBED</strong>
              <p className="mt-1">Non-cashout coins only, isolated game iframes, and automatic secret/API-key scrubbing.</p>
            </div>
            <div>
              <strong className="font-mono text-[11px] text-white">18+ HUMANS &amp; SAFE DMS</strong>
              <p className="mt-1">Only accepted friends can message directly, with block &amp; report controls everywhere.</p>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      <Footer />
    </div>
  );
}
