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
      'Desktop Chrome aligns OCR hitboxes cleanly, but iPhone camera photos arrive rotated 90deg and shift overlay coordinates.',
    quickHints: [
      'createImageBitmap(file, { imageOrientation: "from-image" })',
      'Draw normalized PNG onto offscreen canvas first',
    ],
    helpedCount: 3,
  },
  {
    id: 'stuck-2',
    handle: 'devon_db',
    tool: 'Supabase + RLS',
    problem:
      'UPDATE on my profiles table silently touches 0 rows even though INSERT and UPDATE RLS policies are enabled.',
    quickHints: [
      'Add a matching SELECT policy — Postgres runs SELECT before UPDATE',
      'Check ownership with (select auth.uid()) = id',
    ],
    helpedCount: 5,
  },
];

const COMING_BUILDERS = [
  { handle: 'mira', note: 'ReceiptRadar' },
  { handle: 'kai', note: 'ChordSketch' },
  { handle: 'devon', note: 'ExplainTree' },
  { handle: 'sara', note: 'ClinicSync' },
  { handle: 'leo', note: 'Capybara' },
];

const BANNER_BACKGROUNDS = [
  '/bg/bg-pair-table.jpg',
  '/bg/bg-launch-desk.jpg',
  '/bg/bg-studio-night.jpg',
];

const MODERN_PLATFORMS = [
  'Claude Code',
  'Antigravity',
  'Cursor',
  'OpenAI Codex',
  'Windsurf',
  'Lovable',
  'Bolt.new',
  'v0 by Vercel',
  'Replit Agent',
];

const ALL_PLATFORM_FEATURES = [
  {
    step: '01',
    icon: Clock,
    title: 'Daily Vibe Bar (1–2 PM ET)',
    tag: 'GLOBAL CLOCK · SHARDED',
    summary:
      'One synchronized daily hour auto-converted to every country. Browse live apps by thumbnail, deployed URL, core features, and target audience.',
    bullets: ['5m check-in → two 20m pair tables → 15m wrap-up', 'O(1) sharded pairing built for large concurrent rooms'],
  },
  {
    step: '02',
    icon: Video,
    title: '1-on-1 Live Rooms & Secret Guard',
    tag: 'WEBRTC · SCRUBBED',
    summary:
      'Share your screen from Cursor, Antigravity, or Claude Code with audio, video, and live chat. API keys and .env values scrub before posting.',
    bullets: ['Pre-share secret reminder + automatic regex scrubbing', 'Skip, block, and report controls available immediately'],
  },
  {
    step: '03',
    icon: MessageSquare,
    title: 'Homepage Feed, Roast My App & Karma',
    tag: 'GIVE 2 TO GET SPOTLIGHT',
    summary:
      'Share prototype reels, GitHub repos, and Built-With tags. Review two peer projects before posting yours to climb the Spotlight Leaderboard.',
    bullets: ['"Roast My App" invites blunt, actionable UX feedback', '"Stuck" mode alerts builders who share your stack'],
  },
  {
    step: '04',
    icon: Gamepad2,
    title: '46+ Playable Arcade & Squads of 5',
    tag: 'SANDBOXED · REMIXABLE',
    summary:
      'Play 46+ curated browser and AI games inline or in fullscreen mode, remix games with maker credit, play the Daily Drop, and join 5-person Squads.',
    bullets: ['Isolated iframes + non-cashout community karma coins', 'Shared 5-builder squad streaks, chat & weekly ship goals'],
  },
  {
    step: '05',
    icon: PenTool,
    title: 'Whiteboard, Replay & VibeCraft',
    tag: 'CRDT · SNAPSHOT ANCHORS',
    summary:
      'Annotate app screenshots live with Yjs, scrub chronological prompt histories via Replay, anchor comments to coordinates, and use curated prompt blueprints.',
    bullets: ['Coordinate-pinned feedback threads on UI snapshots', 'Fork prompt trails & propose new ideas on the Roadmap'],
  },
  {
    step: '06',
    icon: Handshake,
    title: 'Friends, Partners & Free Hackathon',
    tag: '100% OWNERSHIP KEPT',
    summary:
      'Add builders as accepted friends before messaging, find co-builders with "Looking for a Partner" tags, save mobile ideas, and enter free weekly hackathons.',
    bullets: ['Notifications triggered strictly by real human actions', 'Judged on Usefulness, Execution & Originality'],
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
    <div className="min-h-screen w-full bg-[#060807] text-[#f3efe4]">
      {/* FULL-WIDTH STICKY NAVBAR + SCROLL THREAD */}
      <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#060807]/90 backdrop-blur-md">
        <div className="flex h-14 w-full items-center justify-between px-6 sm:px-10 lg:px-14">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#8ce619] text-[#0b0e09]">
              <Radio className="h-3.5 w-3.5" />
            </span>
            <span className="font-display text-sm font-bold tracking-tight text-white">
              VibeRoom
            </span>
          </div>

          <nav className="hidden items-center gap-8 text-xs font-medium text-[#9da694] md:flex">
            <a href="#thesis" className="transition hover:text-white">
              Thesis
            </a>
            <a href="#features" className="transition hover:text-white">
              Capabilities
            </a>
            <a href="#live-proof" className="transition hover:text-white">
              Launches &amp; Help
            </a>
            <a href="#vibe-hour" className="transition hover:text-white">
              Vibe Hour &amp; Hackathon
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="text-xs font-medium text-[#cfd6c8] transition hover:text-white"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-[#090c08] transition hover:bg-[#8ce619]"
            >
              Join Free
            </button>
          </div>
        </div>
        <div className="h-[1px] w-full bg-white/[0.04]">
          <div
            className="h-full bg-[#8ce619] transition-all duration-75"
            style={{ width: `${Math.round(scrollPct * 100)}%` }}
          />
        </div>
      </header>

      {/* 1. FULL-BLEED LIT STUDIO HERO */}
      <LitBuildingHero />

      {/* 2. FULL-BLEED CHANGING PHOTO THESIS STRIP + MODERN PLATFORMS */}
      <section id="thesis" className="w-full border-b border-white/[0.08]">
        <div className="relative overflow-hidden bg-[#080a08]">
          {BANNER_BACKGROUNDS.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                bannerBgIdx === i ? 'opacity-40' : 'opacity-0'
              }`}
            />
          ))}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(6,8,7,0.92) 0%, rgba(6,8,7,0.62) 52%, rgba(6,8,7,0.92) 100%)',
            }}
          />

          <div className="relative z-10 grid w-full items-center gap-6 px-6 py-14 sm:px-10 lg:grid-cols-12 lg:px-14">
            <div className="lg:col-span-5 space-y-2">
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl leading-tight">
                Test every AI app{' '}
                <span className="font-editorial italic font-normal text-[#facc15]">before</span>{' '}
                it gets ignored.
              </h2>
              <p className="text-xs leading-relaxed text-[#cfd6c8]">
                Post your deployed link, enter The Daily Vibe Bar, and swap candid human feedback within 24 hours.
              </p>
            </div>

            <div className="lg:col-span-3 flex lg:justify-center">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#f4f5f2] px-5 py-2.5 text-xs font-bold text-[#0b0e09] transition hover:bg-[#8ce619]"
              >
                Enter Vibe Bar
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-x-6 gap-y-3 border-l border-white/15 pl-6 font-mono text-xs">
              <div>
                <div className="text-sm font-bold text-white">24h Target</div>
                <div className="text-[11px] text-[#9da694]">Real human feedback</div>
              </div>
              <div>
                <div className="text-sm font-bold text-[#8ce619]">1–2 PM ET</div>
                <div className="text-[11px] text-[#9da694]">Daily Vibe Hour</div>
              </div>
              <div>
                <div className="text-sm font-bold text-white">46+ Games</div>
                <div className="text-[11px] text-[#9da694]">Playable inline</div>
              </div>
              <div>
                <div className="text-sm font-bold text-[#facc15]">Zero Bots</div>
                <div className="text-[11px] text-[#9da694]">Give 2 reviews first</div>
              </div>
            </div>
          </div>
        </div>

        {/* Edge-to-Edge Platform Compatibility Bar */}
        <div className="flex w-full flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] bg-[#060807] px-6 py-6 sm:px-10 lg:px-14">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#7c8773]">
              Built anywhere:
            </span>
            <span key={MODERN_PLATFORMS[activePlatIdx]} className="animate-fade-up text-[#8ce619]">
              {MODERN_PLATFORMS[activePlatIdx]}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-[#7c8773]">
            {MODERN_PLATFORMS.map((plat, idx) => (
              <button
                key={plat}
                type="button"
                onClick={() => setActivePlatIdx(idx)}
                className={`transition ${
                  activePlatIdx === idx ? 'text-white font-semibold' : 'hover:text-[#cfd6c8]'
                }`}
              >
                {plat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FULL-BLEED MEME REALITY STRIP */}
      <ClayVibeStage progress={scrollPct} />

      {/* 4. ALL PLATFORM FEATURES — FLUSH EDGE-TO-EDGE 3x2 HAIRLINE BENTO */}
      <RevealOnScroll>
        <section id="features" className="w-full border-b border-white/[0.08] bg-[#070907]">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] px-6 py-12 sm:px-10 lg:px-14">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#8ce619]">
                <Layers className="h-3.5 w-3.5" />
                Platform Architecture
              </div>
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                Every tool you need to{' '}
                <span className="font-editorial italic font-normal text-[#facc15]">ship &amp; validate</span>{' '}
                together.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8ce619] px-4 py-2 text-xs font-bold text-[#0b0e09] transition hover:bg-[#9ef02c]"
            >
              Open Full Club <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid w-full md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-x divide-white/[0.08]">
            {ALL_PLATFORM_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article
                  key={feat.step}
                  className="flex flex-col justify-between p-6 sm:p-8 lg:p-10 transition hover:bg-white/[0.02]"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#7c8773]">
                      <span>{feat.step} · {feat.tag}</span>
                      <Icon className="h-4 w-4 text-[#8ce619]" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">{feat.title}</h3>
                    <p className="text-xs leading-relaxed text-[#a1a79d]">{feat.summary}</p>
                  </div>

                  <ul className="mt-6 space-y-1.5 border-t border-white/[0.06] pt-4 text-[11px] text-[#cfd6c8]">
                    {feat.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#8ce619]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>
      </RevealOnScroll>

      {/* 5. LIVE LAUNCHES & REAL BLOCKERS — FLUSH EDGE-TO-EDGE 2-COLUMN SPLIT */}
      <RevealOnScroll>
        <section id="live-proof" className="w-full border-b border-white/[0.08] bg-[#060807]">
          <div className="grid w-full lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
            {/* LEFT 7 COLS: JUST SHIPPED */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 space-y-6">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#8ce619]">
                    Just Shipped
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold text-white">
                    Hover any launch to preview
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="font-mono text-[11px] text-[#9da694] hover:text-white"
                >
                  Post yours →
                </button>
              </div>

              <article
                onMouseEnter={() => setHoveredShipId(featuredShip.id)}
                onMouseLeave={() => setHoveredShipId(null)}
                className="group overflow-hidden rounded-xl border border-white/[0.1] bg-[#0a0d0a] transition hover:border-white/25"
              >
                <div className="relative h-60 w-full overflow-hidden bg-black">
                  <img
                    src={featuredShip.previewImage}
                    alt={featuredShip.name}
                    className={`h-full w-full object-cover transition duration-700 ${
                      hoveredShipId === featuredShip.id ? 'scale-105 brightness-110' : 'brightness-85'
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0d0a] via-transparent to-transparent" />
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-lg border border-white/10 bg-black/75 px-3 py-1.5 font-mono text-[10px] backdrop-blur-md">
                    <span className="inline-flex items-center gap-1.5 text-[#8ce619]">
                      <Play className={`h-3 w-3 ${hoveredShipId === featuredShip.id ? 'fill-[#8ce619]' : ''}`} />
                      {hoveredShipId === featuredShip.id ? featuredShip.hoverStatus : 'Hover to preview'}
                    </span>
                    <span className="text-[#9da694]">{featuredShip.tool}</span>
                  </div>
                </div>
                <div className="p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-white">{featuredShip.name}</h3>
                    <span className="font-mono text-[11px] text-[#8ce619]">@{featuredShip.maker}</span>
                  </div>
                  <p className="text-xs text-[#a1a79d]">{featuredShip.pitch}</p>
                </div>
              </article>

              <div className="grid gap-4 sm:grid-cols-2">
                {secondaryShips.map((item) => {
                  const isHover = hoveredShipId === item.id;
                  return (
                    <article
                      key={item.id}
                      onMouseEnter={() => setHoveredShipId(item.id)}
                      onMouseLeave={() => setHoveredShipId(null)}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0a0d0a] p-3 transition hover:border-white/25"
                    >
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-black">
                        <img
                          src={item.previewImage}
                          alt={item.name}
                          className={`h-full w-full object-cover transition duration-500 ${
                            isHover ? 'scale-110' : 'opacity-85'
                          }`}
                        />
                        {isHover && (
                          <span className="absolute inset-0 flex items-center justify-center bg-black/50">
                            <Play className="h-3.5 w-3.5 fill-[#8ce619] text-[#8ce619]" />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[9px] text-[#8ce619]">@{item.maker}</div>
                        <h3 className="truncate text-xs font-bold text-white">{item.name}</h3>
                        <p className="line-clamp-1 text-[10px] text-[#9da694]">
                          {isHover ? item.hoverStatus : item.pitch}
                        </p>
                      </div>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="p-1.5 text-zinc-500 hover:text-white"
                        aria-label={`Open ${item.name}`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* RIGHT 5 COLS: STUCK RIGHT NOW */}
            <div className="lg:col-span-5 p-6 sm:p-10 lg:p-14 space-y-6 bg-[#070907]">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#ff866d]">
                  <Flame className="h-3 w-3" />
                  Stuck Right Now · No Login Needed
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">
                  Unblock a peer in one line
                </h2>
              </div>

              <div className="space-y-4">
                {STUCK_PROBLEMS.map((item) => {
                  const userHints = submittedHints[item.id] ?? [];
                  return (
                    <article
                      key={item.id}
                      className="rounded-xl border border-white/[0.09] bg-[#0b0e0b] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="text-[#8ce619]">
                          @{item.handle} · <span className="text-[#7c8773]">{item.tool}</span>
                        </span>
                        <span className="text-[#9da694]">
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
                            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#060807] px-2.5 py-1 text-[10px] text-[#cfd6c8] transition hover:border-[#8ce619]/60 hover:text-white"
                          >
                            <Lightbulb className="h-3 w-3 text-[#facc15] shrink-0" />
                            <span className="text-left">{hint}</span>
                          </button>
                        ))}
                      </div>

                      {userHints.length > 0 && (
                        <div className="rounded-md bg-[#8ce619]/10 px-2.5 py-1.5 text-[11px] text-[#d9f99d]">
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
                          className="flex-1 rounded-lg border border-white/10 bg-[#060807] px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:border-[#8ce619] focus:outline-none"
                        />
                        <button
                          type="submit"
                          aria-label={`Send hint to ${item.handle}`}
                          className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8ce619] hover:text-[#0b0e09]"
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

      {/* 6. FULL-BLEED VIBE HOUR & WEEKLY HACKATHON SPLIT */}
      <RevealOnScroll>
        <section id="vibe-hour" className="w-full border-b border-white/[0.08] bg-[#080b08]">
          <div className="grid w-full lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
            {/* LEFT: TONIGHT'S VIBE HOUR */}
            <div className="lg:col-span-6 p-6 sm:p-10 lg:p-14 flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-wider">
                  <span className="inline-flex items-center gap-1.5 text-[#8ce619]">
                    <Clock className="h-3.5 w-3.5" />
                    Tonight&apos;s Vibe Hour · {barSchedule.localStartFormatted} – {barSchedule.localEndFormatted}
                  </span>
                  <span className="text-[#facc15]">
                    {barSchedule.isOpenNow ? `Open · ${barSchedule.countdownText}` : `Starts in ${barSchedule.countdownText}`}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white">
                  One daily hour so nobody ships alone.
                </h2>
                <p className="text-xs leading-relaxed text-[#a1a79d]">
                  1:00–2:00 PM US Eastern ({barSchedule.localZoneName}). 5m check-in, two 20m screen-share tables, and 15m wrap-up.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex -space-x-2">
                    {COMING_BUILDERS.map((b) => (
                      <span
                        key={b.handle}
                        title={`@${b.handle} bringing ${b.note}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#080b08] bg-white/15 font-mono text-[10px] font-bold text-white"
                      >
                        {b.handle[0]?.toUpperCase()}
                      </span>
                    ))}
                    {imComing && (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#080b08] bg-[#8ce619] font-mono text-[9px] font-bold text-[#0b0e09]">
                        YOU
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-[#9da694]">
                    {COMING_BUILDERS.length + (imComing ? 1 : 0)} coming tonight
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setImComing((c) => !c)}
                  className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                    imComing
                      ? 'bg-[#8ce619] text-[#0b0e09]'
                      : 'border border-white/15 bg-white/[0.06] text-white hover:bg-white hover:text-[#0b0e09]'
                  }`}
                >
                  {imComing ? '✓ On Tonight’s List' : '+ Say I’m Coming'}
                </button>
              </div>
            </div>

            {/* RIGHT: THIS WEEK'S HACKATHON */}
            <div className="lg:col-span-6 p-6 sm:p-10 lg:p-14 flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider">
                  <span className="inline-flex items-center gap-1.5 text-[#facc15]">
                    <Trophy className="h-3.5 w-3.5" />
                    This Week&apos;s Hackathon
                  </span>
                  <span className="text-[#8ce619]">Deadline: Sun 11:59 PM ET</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white">
                  &ldquo;30-Second Micro-Utilities&rdquo;
                </h2>
                <p className="text-xs leading-relaxed text-[#a1a79d]">
                  Build any focused web tool someone understands in 30 seconds. Judged live by builders on Usefulness, Execution &amp; Originality.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                <div className="font-mono text-[11px] text-[#cfd6c8]">
                  Reward: <span className="text-white font-semibold">#1 Spotlight + 200 Karma</span> · Keep 100% IP
                </div>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#0b0e09] transition hover:bg-[#8ce619]"
                >
                  <Users className="h-3.5 w-3.5" />
                  Enter Theme
                </button>
              </div>
            </div>
          </div>

          {/* Grounded Full-Bleed Trust Strip */}
          <div className="grid w-full border-t border-white/[0.08] px-6 py-8 sm:grid-cols-3 sm:px-10 lg:px-14 gap-6 text-xs text-[#9da694]">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8ce619]" />
              <div>
                <div className="font-semibold text-white">Free for Builders</div>
                <p className="mt-0.5">Join, list live apps, and enter weekly hackathons at zero cost.</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8ce619]" />
              <div>
                <div className="font-semibold text-white">Sandboxed &amp; Secret-Scrubbed</div>
                <p className="mt-0.5">Isolated game embeds, non-cashout coins, and automatic secret redaction.</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8ce619]" />
              <div>
                <div className="font-semibold text-white">18+ Humans &amp; Accepted-Friends DMs</div>
                <p className="mt-0.5">Only accepted friends can message directly, with report and block controls.</p>
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      <Footer />
    </div>
  );
}
