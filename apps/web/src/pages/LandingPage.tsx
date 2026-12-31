import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Flame,
  Lightbulb,
  Play,
  Send,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { ClayVibeStage } from '../components/ClayVibeStage.js';
import { LitBuildingHero } from '../components/LitBuildingHero.js';
import { PlatformHero } from '../components/PlatformHero.js';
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

export function LandingPage() {
  const { setAuthModalOpen } = useAuth();
  const [heroProgress, setHeroProgress] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [imComing, setImComing] = useState(false);
  const [hoveredShipId, setHoveredShipId] = useState<string | null>(null);
  const [hintDrafts, setHintDrafts] = useState<Record<string, string>>({});
  const [submittedHints, setSubmittedHints] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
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
      {/* 1. FULL-BLEED CHANGING PLATFORM HERO WITH FLOATING PILL NAVBAR */}
      <PlatformHero />

      {/* 2. FULL-BLEED VIRAL MEME REALITY STRIP + NARROW CURE NOTE */}
      <section aria-label="Builder Reality Meme Strip">
        <ClayVibeStage progress={heroProgress} />
      </section>

      {/* 3. OPEN EDGE-TO-EDGE WARM CREAM BAND: TONIGHT'S VIBE HOUR (NO BOUNDARY BOX) */}
      <section id="vibe-hour" className="bg-[#f7f4ec] py-16 px-4 sm:px-6 text-[#141711]">
        <div className="mx-auto max-w-5xl flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#141711] px-2.5 py-1 text-[#8ce619]">
                  <Clock className="h-3 w-3" />
                  TONIGHT&apos;S VIBE HOUR · {barSchedule.localStartFormatted} – {barSchedule.localEndFormatted}
                </span>
                <span className="rounded-full bg-[#facc15] px-2.5 py-1 text-[#141711]">
                  {barSchedule.isOpenNow ? `LIVE NOW · ${barSchedule.countdownText}` : `IN ${barSchedule.countdownText}`}
                </span>
              </div>
              <h2 className="font-display text-3xl font-black tracking-tight text-[#141711]">
                One hour where nobody ships into the void.
              </h2>
              <p className="max-w-xl text-xs font-medium text-neutral-700 sm:text-sm">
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
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#f7f4ec] font-mono text-[10px] font-black ${b.color}`}
                    >
                      {b.handle[0]?.toUpperCase()}
                    </span>
                  ))}
                  {imComing && (
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#f7f4ec] bg-[#141711] font-mono text-[10px] font-black text-[#8ce619]">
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
                  className={`rounded-full border border-[#141711] px-4 py-2 text-xs font-black transition ${
                    imComing ? 'bg-[#8ce619] text-[#141711]' : 'bg-transparent text-[#141711] hover:bg-[#141711] hover:text-white'
                  }`}
                >
                  {imComing ? '✓ On Tonight’s List' : '+ Say I’m Coming'}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="rounded-full bg-[#141711] px-5 py-2 text-xs font-black text-[#8ce619] transition hover:opacity-90"
                >
                  Open Bar Door →
                </button>
              </div>
            </div>
        </div>
      </section>

      {/* 4. PEEK INSIDE THE LIT BUILDING (BALANCED MID-PAGE SECTION) */}
      <LitBuildingHero />

      {/* 5. JUST SHIPPED: UNBOXED EDITORIAL SPREAD (BORDERLESS IMAGE + MAGAZINE INDEX LIST) */}
      <section id="just-shipped" className="bg-[#090b08] py-20 px-4 sm:px-6 border-b border-white/10">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8ce619]">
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

          <div className="grid gap-10 lg:grid-cols-12 items-start">
            {/* LEFT: UNBOXED BORDERLESS HERO LAUNCH (7 cols) */}
            <article
              onMouseEnter={() => setHoveredShipId(featuredShip.id)}
              onMouseLeave={() => setHoveredShipId(null)}
              className="lg:col-span-7 group space-y-4"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-black">
                <img
                  src={featuredShip.previewImage}
                  alt={featuredShip.name}
                  className={`h-full w-full object-cover transition duration-700 ${
                    hoveredShipId === featuredShip.id ? 'scale-105 brightness-110' : 'brightness-90'
                  }`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

                <span className="absolute left-4 top-4 rounded-full bg-[#facc15] px-3 py-0.5 font-mono text-[10px] font-black text-[#141711]">
                  01 · {featuredShip.badge}
                </span>

                <div
                  className={`absolute inset-x-4 bottom-4 flex items-center justify-between rounded-full px-4 py-2 font-mono text-[11px] backdrop-blur-md transition-all duration-300 ${
                    hoveredShipId === featuredShip.id
                      ? 'bg-[#0b0e09]/90 text-[#8ce619]'
                      : 'bg-black/60 text-[#f3efe4]'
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
                      : 'Hover photo to preview live launch'}
                  </span>
                  <span className="text-[#facc15]">{featuredShip.tool}</span>
                </div>
              </div>

              {/* Typography directly on open dark canvas — ZERO surrounding box */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl font-black text-white">{featuredShip.name}</h3>
                  <span className="font-mono text-xs text-[#8ce619]">@{featuredShip.maker}</span>
                </div>
                <p className="max-w-xl text-sm leading-relaxed text-[#b4beac]">{featuredShip.pitch}</p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#8ce619] px-4 py-2 text-xs font-black text-[#141711] transition hover:bg-[#facc15]"
                  >
                    Try &amp; Critique <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={featuredShip.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 font-mono text-xs text-[#facc15] hover:underline"
                  >
                    Open Live Build <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </article>

            {/* RIGHT: OPEN MAGAZINE INDEX LIST SEPARATED ONLY BY HAIRLINES (5 cols) */}
            <div className="lg:col-span-5 divide-y divide-white/10 border-y border-white/10">
              {gridShips.map((item, idx) => {
                const isHover = hoveredShipId === item.id;
                return (
                  <article
                    key={item.id}
                    onMouseEnter={() => setHoveredShipId(item.id)}
                    onMouseLeave={() => setHoveredShipId(null)}
                    className="group py-4 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <span className="font-mono text-xs font-bold text-[#7c8773] pt-0.5">
                        0{idx + 2}
                      </span>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-base font-black text-white transition group-hover:text-[#8ce619]">
                            {item.name}
                          </h3>
                          <span className="font-mono text-[10px] text-[#9da694]">
                            {item.tool}
                          </span>
                        </div>

                        <p className="text-xs leading-relaxed text-[#b4beac]">{item.pitch}</p>

                        {isHover && (
                          <div className="animate-fade-up pt-2 space-y-2">
                            <div className="relative h-28 w-full overflow-hidden rounded-lg bg-black">
                              <img
                                src={item.previewImage}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                              <div className="absolute inset-x-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-0.5 font-mono text-[10px] text-[#8ce619]">
                                <Play className="h-2.5 w-2.5 fill-current" />
                                {item.hoverStatus}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1 font-mono text-[10px]">
                          <span className="text-[#8ce619]">@{item.maker}</span>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setAuthModalOpen(true)}
                              className="font-bold text-[#f3efe4] hover:text-[#8ce619]"
                            >
                              Give feedback →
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
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. STUCK RIGHT NOW: OPEN HAIRLINE BULLETIN BOARD (NO BOX BOUNDARIES) */}
      <section id="stuck-now" className="bg-[#070907] py-20 px-4 sm:px-6 border-b border-white/10">
        <div className="mx-auto max-w-4xl space-y-10">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#ff866d]">
              <Flame className="h-3.5 w-3.5" />
              STUCK RIGHT NOW · HELP BEFORE YOU EVEN SIGN UP
            </span>
            <h2 className="font-display text-3xl font-black text-white sm:text-4xl">
              Know the fix? Drop a 1-line hint right here.
            </h2>
            <p className="max-w-xl text-xs text-[#9da694]">
              No account wall to be helpful. Tap a quick fix or write a line — builders see what unblocked them the moment they check back.
            </p>
          </div>

          <div className="divide-y divide-white/10 border-y border-white/10">
            {STUCK_PROBLEMS.map((item, idx) => {
              const userHints = submittedHints[item.id] ?? [];
              return (
                <article key={item.id} className="py-7 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                    <div className="flex items-center gap-2.5">
                      <span className="text-zinc-600 font-bold">0{idx + 1}</span>
                      <span className="text-[#ff866d] font-bold">STUCK</span>
                      <span className="font-bold text-[#8ce619]">@{item.handle}</span>
                      <span className="text-zinc-500">· {item.tool}</span>
                    </div>
                    <span className="text-[#facc15]">
                      {item.helpedCount + userHints.length} builder hints sent
                    </span>
                  </div>

                  <p className="text-base font-bold text-white leading-snug">{item.problem}</p>

                  {/* 1-tap Hint Chips */}
                  <div className="flex flex-wrap gap-2">
                    {item.quickHints.map((hint) => (
                      <button
                        key={hint}
                        type="button"
                        onClick={() => submitQuickHint(item.id, hint)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium text-[#d4dcd0] transition hover:border-[#8ce619] hover:text-[#8ce619]"
                      >
                        <Lightbulb className="h-3 w-3 text-[#facc15]" />
                        {hint}
                      </button>
                    ))}
                  </div>

                  {userHints.length > 0 && (
                    <div className="space-y-1 border-l-2 border-[#8ce619] pl-3 text-xs text-[#d9f99d]">
                      {userHints.map((h, i) => (
                        <div key={i}>
                          <strong>Queued for @{item.handle}:</strong> {h}
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitQuickHint(item.id, hintDrafts[item.id] ?? '');
                    }}
                    className="flex items-center gap-3 border-b border-white/15 pb-1.5 pt-1 focus-within:border-[#8ce619]"
                  >
                    <input
                      value={hintDrafts[item.id] ?? ''}
                      onChange={(e) => setHintDrafts((p) => ({ ...p, [item.id]: e.target.value }))}
                      placeholder={`Write a quick tip for @${item.handle} (no login needed)...`}
                      className="flex-1 bg-transparent py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#8ce619] hover:text-[#facc15]"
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

      {/* 7. THIS WEEK'S HACKATHON: OPEN EDITORIAL SPREAD (NO BOX) */}
      <section id="hackathon" className="bg-[#0a0d09] py-20 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] font-bold uppercase tracking-wider">
              <span className="inline-flex items-center gap-1.5 text-[#facc15]">
                <Trophy className="h-3.5 w-3.5" />
                THIS WEEK&apos;S FREE HACKATHON
              </span>
              <span className="text-zinc-600">/</span>
              <span className="text-[#8ce619]">DEADLINE: SUNDAY 11:59 PM ET</span>
            </div>

            <h2 className="font-editorial text-3xl font-normal text-[#f7f4ec] sm:text-4xl leading-tight">
              &ldquo;30-Second Micro-Utilities: Instant Value, Zero Onboarding&rdquo;
            </h2>

            <p className="max-w-xl text-sm leading-relaxed text-[#b4beac]">
              Build any tiny web app someone can understand and use in under 30 seconds. Judged live by builders on{' '}
              <strong className="text-white">Usefulness, Execution, and Originality</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#f7f4ec] px-6 py-2.5 text-xs font-black text-[#141711] transition hover:bg-[#8ce619]"
              >
                <Users className="h-3.5 w-3.5" />
                Enter This Week&apos;s Theme
              </button>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#9da694]">
                <ShieldCheck className="h-4 w-4 text-[#8ce619]" />
                Free · You keep 100% IP
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 divide-y divide-white/10 border-y border-white/10">
            <div className="py-4 flex items-baseline justify-between gap-4">
              <span className="font-mono text-[10px] uppercase text-[#facc15]">Reward</span>
              <span className="text-right text-sm font-bold text-white">#1 Spotlight + 200 Karma</span>
            </div>
            <div className="py-4 flex items-baseline justify-between gap-4">
              <span className="font-mono text-[10px] uppercase text-[#8ce619]">Entry Fee</span>
              <span className="text-right text-sm font-bold text-white">Free forever · 18+ Builders</span>
            </div>
            <div className="py-4 flex items-baseline justify-between gap-4">
              <span className="font-mono text-[10px] uppercase text-sky-300">Ownership</span>
              <span className="text-right text-sm font-bold text-white">100% Yours · Zero Lock-In</span>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
