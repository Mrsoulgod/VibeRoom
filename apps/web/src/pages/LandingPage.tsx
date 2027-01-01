import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Car,
  Check,
  Clock,
  Compass,
  Flag,
  KeyRound,
  Map as MapIcon,
  MapPin,
  RefreshCw,
  Terminal,
  ThumbsUp,
  X,
} from 'lucide-react';
import { scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { Footer } from '../components/Footer.js';
import { Route66TerrainMap, type RouteStop } from '../components/Route66TerrainMap.js';
import { RouteCoastlineTransition } from '../components/RouteCoastlineTransition.js';
import {
  CODER_VEHICLES,
  CoderVanSprite,
  RoadsideStoryDiorama,
  type CoderVehicleId,
} from '../components/CoderVanIllustration.js';
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';

interface ChapterDetail extends RouteStop {
  headline: string;
  editorialCopy: string;
  coderLog: string;
  factChip: string;
  illustrationKind: 'canyon' | 'checkpoint' | 'diner' | 'arcade' | 'pier';
  drawerKind: 'desk' | 'scrub' | 'vibebar' | 'arcade' | 'pier';
}

const ROUTE_STOPS: ChapterDetail[] = [
  {
    id: 'stop-desk',
    mile: 'MILE 000',
    shield: '01',
    region: 'SOLO ORIGIN · 2:14 AM',
    title: 'Localhost Canyon',
    subtitle: 'When your weekend deploy meets silence',
    souvenirName: 'Localhost Plate #01',
    souvenirTag: 'STOP 01 KEEPSAKE',
    xRatio: 0.42,
    zRatio: 0.08,
    headline: 'Shipping a web app took 4 hours. Getting one real click took weeks.',
    editorialCopy:
      'You prompted auth, database migrations, and Tailwind layouts with Claude Code or Cursor until everything felt dialed. Then you hit deploy, dropped the link in two chats, and watched analytics flatline at 0. Pack the van — VibeRoom puts real builders in front of your URL inside 24 hours.',
    coderLog: 'git push origin main  ->  200 OK  ->  0 humans online',
    factChip: 'CHAPTER 01 · LOCALHOST',
    illustrationKind: 'canyon',
    drawerKind: 'desk',
  },
  {
    id: 'stop-scrub',
    mile: 'MILE 420',
    shield: '02',
    region: 'MOJAVE PASS · PRE-FLIGHT',
    title: 'Secret Guard Checkpoint',
    subtitle: '.env & API tokens scrubbed before every share',
    souvenirName: 'Zero-Leak Keytag',
    souvenirTag: 'STOP 02 KEEPSAKE',
    xRatio: 0.62,
    zRatio: 0.3,
    headline: 'Show real code and live prompts without exposing production keys.',
    editorialCopy:
      'Moving fast in AI editors makes it painfully easy to paste an OpenAI key, Supabase token, or Postgres string into a prompt log or screen capture. Every prompt timeline and DOM snapshot passes through deterministic regex + entropy redaction before crossing the highway.',
    coderLog: 'scrubSecrets(payload)  ->  OPENAI_KEY / DATABASE_URL redacted',
    factChip: 'CHAPTER 02 · .ENV GUARD',
    illustrationKind: 'checkpoint',
    drawerKind: 'scrub',
  },
  {
    id: 'stop-vibebar',
    mile: 'MILE 1180',
    shield: '03',
    region: 'ROADSIDE DINER · DAILY 1H',
    title: 'The Daily Vibe Diner',
    subtitle: '1–2 PM ET synchronized hour · live app windows',
    souvenirName: 'Diner Brass Token',
    souvenirTag: 'STOP 03 KEEPSAKE',
    xRatio: 0.36,
    zRatio: 0.54,
    headline: 'One lively daily hour where every web coder pulls into the lot.',
    editorialCopy:
      'Always-on chat rooms die of emptiness. VibeRoom opens The Daily Vibe Bar for 1 synchronized hour daily (1:00–2:00 PM US Eastern, localized to your timezone). Park your build with thumbnail, live URL, features, and target audience — then pair for crisp 20-minute screen-share feedback.',
    coderLog: 'VIBE_BAR_WINDOW=13:00-14:00 ET  ->  1v1 Screen-Share Tables',
    factChip: 'CHAPTER 03 · VIBE BAR',
    illustrationKind: 'diner',
    drawerKind: 'vibebar',
  },
  {
    id: 'stop-arcade',
    mile: 'MILE 1890',
    shield: '04',
    region: 'PLAYABLE DRIVE-IN · 30S TESTS',
    title: 'Playable Web Station',
    subtitle: '46 playable browser apps & games in 30 seconds',
    souvenirName: 'Drive-In Pass #66',
    souvenirTag: 'STOP 04 KEEPSAKE',
    xRatio: 0.65,
    zRatio: 0.76,
    headline: 'Test an indie build in 30 seconds. Drop feedback in one tap.',
    editorialCopy:
      'Cold sign-up forms kill curiosity. At the Drive-In Station, builders jump straight into sandboxed browser games and web prototypes — from Capybara Food Delivery and fly.pieter.com to Vibeware — leave blunt, constructive notes, and remix shared experiments with full maker credit.',
    coderLog: 'sandbox="allow-scripts"  ->  46 live apps playable fullscreen',
    factChip: 'CHAPTER 04 · PLAYABLE LAB',
    illustrationKind: 'arcade',
    drawerKind: 'arcade',
  },
  {
    id: 'stop-pier',
    mile: 'MILE 2448',
    shield: 'END',
    region: 'SHIP PIER TERMINUS · 100% IP',
    title: 'Ship Pier Finale',
    subtitle: 'Review 2 apps for Spotlight · Squads & Hackathons',
    souvenirName: 'Ship Pier Emblem',
    souvenirTag: 'FINAL MILE KEEPSAKE',
    xRatio: 0.48,
    zRatio: 0.94,
    headline: 'Give 2 honest reviews, unlock Spotlight, and keep 100% of your code.',
    editorialCopy:
      'Reviewing two peer builds bumps your own web app onto the top Showcase Spotlight. Form 5-builder squads with shared weekly shipping streaks, enter free theme hackathons, and drive away with genuine testers and 100% ownership of everything you built.',
    coderLog: 'reviews_given >= 2  ->  Spotlight Boost + Squad Streak Active',
    factChip: 'CHAPTER 05 · SHIP PIER',
    illustrationKind: 'pier',
    drawerKind: 'pier',
  },
];

const ARCADE_GALLERY = [
  {
    title: 'Capybara Food Delivery',
    maker: 'leo · Claude Code',
    thumb: 'https://playable.sh/og/game-capybara.jpg',
    genre: 'Adventure',
  },
  {
    title: 'fly.pieter.com',
    maker: 'Pieter Levels · Cursor',
    thumb: 'https://playable.sh/og/game-fly.jpg',
    genre: 'MMO Flight',
  },
  {
    title: 'Vibeware',
    maker: 'mattgordonxyz',
    thumb: 'https://playable.sh/og/game-vibeware.jpg',
    genre: 'Arcade',
  },
] as const;

const DIRTY_SECRET_SAMPLES = [
  `DATABASE_URL=postgres://admin:s3cr3tPass!@db.prod.co/app\nOPENAI_API_KEY=${['sk', 'proj', '94kL0pQz81mVnX2rT7yWAbC'].join('-')}`,
  `STRIPE_SECRET_KEY=${['sk', 'live', '51N9xYzAbC1234567890DemoKey'].join('_')}\nSUPABASE_KEY=${['eyJhbGci', 'OiJIUzI1NiIs', 'fakePayload'].join('')}`,
  `GITHUB_TOKEN=${['ghp', 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8'].join('_')}\nBOT_SECRET=demo-super-secret-value-991`,
];

const ROADMAP_POLL = [
  { id: 'r-1', label: 'Mobile Companion Push Alerts from Real Peers', votes: 48 },
  { id: 'r-2', label: '30-Second Interactive Preview Embeds in Feed', votes: 41 },
  { id: 'r-3', label: 'Squad Weekly Demo Day Stream Room', votes: 33 },
];

export function LandingPage() {
  const { setAuthModalOpen } = useAuth();
  const stopRefs = useRef<Record<string, HTMLElement | null>>({});

  // Topographic Van Loader Intro (0 -> 100%)
  const [loaderPct, setLoaderPct] = useState(0);
  const [loaderDone, setLoaderDone] = useState(false);

  // Selected Coder Van + Active Stop + Souvenir Collection + Scroll Progress
  const [vehicleId, setVehicleId] = useState<CoderVehicleId>('camper');
  const [activeStopId, setActiveStopId] = useState<string>(ROUTE_STOPS[0]!.id);
  const [visitedIds, setVisitedIds] = useState<string[]>([ROUTE_STOPS[0]!.id]);
  const [drawerStop, setDrawerStop] = useState<ChapterDetail | null>(null);
  const [scrollRatio, setScrollRatio] = useState(0);

  // Live Vibe Bar Clock
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const barSchedule = getVibeBarSchedule(now);

  // Interactive Drawer Toys
  const [sampleIdx, setSampleIdx] = useState(0);
  const [secretInput, setSecretInput] = useState(DIRTY_SECRET_SAMPLES[0]!);
  const scrubbed = scrubSecrets(secretInput);
  const [pollVotes, setPollVotes] = useState(ROADMAP_POLL);
  const [votedIds, setVotedIds] = useState<string[]>([]);

  useEffect(() => {
    let pct = 0;
    const timer = window.setInterval(() => {
      pct = Math.min(100, pct + 10);
      setLoaderPct(pct);
      if (pct >= 100) {
        window.clearInterval(timer);
        window.setTimeout(() => setLoaderDone(true), 220);
      }
    }, 32);
    return () => window.clearInterval(timer);
  }, []);

  // Track scroll position for live highway van movement + active Roadside Story stop
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        setScrollRatio(Math.max(0, Math.min(1, window.scrollY / maxScroll)));

        const mid = window.innerHeight * 0.48;
        for (const stop of ROUTE_STOPS) {
          const el = stopRefs.current[stop.id];
          if (!el) continue;
          const r = el.getBoundingClientRect();
          if (r.top <= mid && r.bottom >= mid) {
            setActiveStopId(stop.id);
            setVisitedIds((prev) => (prev.includes(stop.id) ? prev : [...prev, stop.id]));
            break;
          }
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const jumpToStop = (stopId: string, openDrawer = false) => {
    setActiveStopId(stopId);
    setVisitedIds((prev) => (prev.includes(stopId) ? prev : [...prev, stopId]));
    const el = stopRefs.current[stopId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (openDrawer) {
      setDrawerStop(ROUTE_STOPS.find((s) => s.id === stopId) ?? null);
    }
  };

  const activeStop = ROUTE_STOPS.find((s) => s.id === activeStopId) ?? ROUTE_STOPS[0]!;
  const activeVehicle = CODER_VEHICLES.find((v) => v.id === vehicleId) ?? CODER_VEHICLES[0]!;
  const currentMiles = Math.round(scrollRatio * 2448);

  const toggleVote = (id: string) => {
    const exists = votedIds.includes(id);
    setVotedIds((prev) => (exists ? prev.filter((x) => x !== id) : [...prev, id]));
    setPollVotes((prev) =>
      prev.map((p) => (p.id === id ? { ...p, votes: p.votes + (exists ? -1 : 1) } : p))
    );
  };

  return (
    <div className="min-h-screen bg-[#F4F2E6] text-[#172B1F]">
      {/* =====================================================================
          TOPOGRAPHIC VAN LOADER CURTAIN (PREMIUM SAGE + DRIVING VAN 0 -> 100%)
         ===================================================================== */}
      {!loaderDone && (
        <div
          className="vibe-route-sage fixed inset-0 z-50 flex flex-col items-center justify-center px-6 transition-transform duration-700 ease-out"
          style={{
            transform: loaderPct >= 100 ? 'translateY(-100%)' : 'translateY(0)',
          }}
        >
          <div className="w-full max-w-md space-y-4 text-center">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border-2 border-[#172B1F] bg-[#F4F2E6] px-4 py-1 font-mono text-[10px] font-black text-[#172B1F]">
              <Compass className="h-3.5 w-3.5 animate-spin text-[#225E3B]" style={{ animationDuration: '4s' }} />
              PACKING THE CODER VAN · ROUTE 66
            </div>

            <div className="relative mx-auto w-full max-w-sm pt-2">
              {/* Mini Camper Van rolling across progress track */}
              <div
                className="transition-all duration-100"
                style={{ marginLeft: `calc(${Math.max(4, Math.min(76, loaderPct * 0.76))}%)` }}
              >
                <CoderVanSprite vehicleId={vehicleId} driving className="h-12 w-20" />
              </div>

              <svg viewBox="0 0 360 32" className="mx-auto w-full">
                <path
                  d="M 12 18 C 90 4, 150 28, 225 14 S 300 26, 348 12"
                  fill="none"
                  stroke="rgba(23,43,31,0.22)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M 12 18 C 90 4, 150 28, 225 14 S 300 26, 348 12"
                  fill="none"
                  stroke="#F7D432"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray="420"
                  strokeDashoffset={420 - (420 * loaderPct) / 100}
                />
              </svg>
            </div>

            <div className="flex items-center justify-between font-mono text-xs font-black text-[#172B1F]">
              <span>LOCALHOST</span>
              <span className="rounded-lg border-2 border-[#172B1F] bg-[#F7D432] px-3 py-0.5 text-lg text-[#172B1F]">
                {loaderPct}%
              </span>
              <span>SHIP PIER</span>
            </div>

            <button
              type="button"
              onClick={() => setLoaderDone(true)}
              className="font-mono text-[11px] font-bold text-[#172B1F] underline"
            >
              Skip intro →
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          SEGMENTED ROUTE 66 EDITORIAL HEADER + FLUSH YELLOW KEYCHAIN BAR
         ===================================================================== */}
      <header className="sticky top-0 z-40 border-b border-[#172B1F]/20 bg-[#F4F2E6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1600px] items-stretch justify-between divide-x divide-[#172B1F]/15">
          {/* Left: Brand Lockup */}
          <div className="flex items-center gap-3 px-4 sm:px-6">
            <span className="rounded-md border border-[#172B1F] bg-[#F7D432] px-2 py-0.5 font-mono text-[10px] font-black text-[#172B1F]">
              ↗ VibeRoom
            </span>
            <span className="hidden font-display text-xs tracking-tight text-[#172B1F] underline decoration-[#8AB87B] decoration-4 underline-offset-4 sm:inline">
              Web Coder Club
            </span>
          </div>

          {/* Center: "24h Real [66] Web Stories" Emblem */}
          <div className="hidden flex-1 items-center justify-center gap-2 px-4 md:flex">
            <span className="font-display text-sm text-[#172B1F]">24h</span>
            <span className="font-serif-italic text-xl text-[#225E3B]">Real</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#172B1F] bg-[#A9D996] font-display text-xs text-[#172B1F]">
              66
            </span>
            <span className="font-display text-sm text-[#172B1F]">Web</span>
            <span className="font-serif-italic text-xl text-[#225E3B]">Stories</span>
          </div>

          {/* Right Compartments + Flush Yellow Keychain Block */}
          <div className="flex items-stretch divide-x divide-[#172B1F]/15">
            <a
              href="#van-garage"
              className="hidden items-center gap-1.5 px-4 font-mono text-[10px] font-bold uppercase text-[#172B1F] hover:bg-[#8AB87B]/20 lg:inline-flex"
            >
              <Car className="h-3.5 w-3.5 text-[#225E3B]" />
              GARAGE
            </a>
            <a
              href="#roadside-stories"
              className="hidden items-center gap-1.5 px-4 font-mono text-[10px] font-bold uppercase text-[#172B1F] hover:bg-[#8AB87B]/20 sm:inline-flex"
            >
              <MapPin className="h-3.5 w-3.5 text-[#225E3B]" />
              STORIES
            </a>
            <a
              href="#explore-3d"
              className="hidden items-center gap-1.5 px-4 font-mono text-[10px] font-bold uppercase text-[#172B1F] hover:bg-[#8AB87B]/20 sm:inline-flex"
            >
              <MapIcon className="h-3.5 w-3.5 text-[#225E3B]" />
              3D MAP
            </a>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-4 font-mono text-[10px] font-black uppercase text-[#172B1F] hover:bg-[#8AB87B]/20"
            >
              SIGN IN
            </button>
            <a
              href="#keychains"
              className="flex items-center gap-3 bg-[#F7D432] px-4 font-mono text-[10px] font-black uppercase leading-tight text-[#172B1F] transition hover:bg-[#fde361] sm:px-5"
            >
              <span className="hidden sm:inline">
                COLLECT ALL
                <br />
                KEY CHAINS
              </span>
              <span className="text-lg font-black">
                {visitedIds.length}/{ROUTE_STOPS.length}
              </span>
            </a>
          </div>
        </div>

        {/* Sticky Driving Highway Van Telemetry Bar */}
        <div className="border-t border-[#172B1F]/15 bg-[#E6EEDF]/95 px-4 py-1.5 sm:px-6">
          <div className="mx-auto flex max-w-[1520px] items-center gap-4">
            <span className="hidden shrink-0 font-mono text-[10px] font-black uppercase text-[#225E3B] sm:inline">
              MILE {String(currentMiles).padStart(4, '0')} / 2448
            </span>

            {/* Highway Track with Live Van Following Scroll */}
            <div className="relative h-6 flex-1 rounded-full border border-[#172B1F]/25 bg-[#172B1F] px-3">
              <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#F7D432]/70" />
              <div
                className="absolute top-1/2 -translate-y-1/2 transition-all duration-150 ease-out"
                style={{ left: `calc(${Math.max(1, Math.min(91, scrollRatio * 91))}%)` }}
                title={`${activeVehicle.name} cruising Route 66`}
              >
                <CoderVanSprite vehicleId={vehicleId} driving={scrollRatio > 0.01 && scrollRatio < 0.99} headlights={false} className="h-6 w-11" />
              </div>
            </div>

            <span className="shrink-0 rounded bg-[#172B1F] px-2 py-0.5 font-mono text-[9px] font-bold text-[#F7D432]">
              {activeStop.title.toUpperCase()}
            </span>
          </div>
        </div>
      </header>

      {/* =====================================================================
          BAND 1: PREMIUM LIGHT SAGE GREEN HIGHWAY BAND (ROUTE 66 HERO)
         ===================================================================== */}
      <section className="vibe-route-sage relative pt-10 pb-10 sm:pt-14 sm:pb-14">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6">
          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Left Column: Milepost + Bold Title + CTAs */}
            <div className="space-y-4 lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#172B1F]/30 bg-[#F4F2E6]/85 px-3 py-1 font-mono text-[11px] font-black uppercase tracking-wider text-[#172B1F]">
                <Flag className="h-3.5 w-3.5 text-[#225E3B]" />
                <span>{activeStop.title}</span>
              </div>

              <div className="font-display text-4xl uppercase tracking-tight text-[#172B1F] sm:text-5xl">
                2,448 MILES
              </div>

              <h1 className="font-display text-2xl uppercase leading-tight text-[#172B1F] sm:text-3xl">
                FROM SILENT LOCALHOST TO{' '}
                <span className="inline-block rounded-lg border-2 border-[#172B1F] bg-[#F7D432] px-2 py-0.5 text-[#172B1F]">
                  REAL WEB USERS
                </span>{' '}
                IN 24H.
              </h1>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-[#172B1F] bg-[#F7D432] px-6 py-3 font-mono text-xs font-black uppercase text-[#172B1F] vibe-stamp-shadow transition hover:-translate-y-0.5"
                >
                  Start Your Drive Free
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#explore-3d"
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-[#172B1F] bg-[#F4F2E6] px-5 py-3 font-mono text-xs font-bold uppercase text-[#172B1F] hover:bg-[#E7F3E2]"
                >
                  Explore 3D Van Map
                </a>
              </div>
            </div>

            {/* Center Column: Scenic Mountain Pass + Live Cruising Coder Van Loop */}
            <div className="flex flex-col items-center justify-center py-2 lg:col-span-3">
              <div className="relative w-full max-w-[270px] rounded-2xl border-2 border-[#172B1F] bg-[#172B1F] p-4 shadow-[5px_5px_0px_#F7D432]">
                <div className="mb-2 flex items-center justify-between font-mono text-[9px] font-bold text-[#A9D996]">
                  <span>{activeVehicle.badge}</span>
                  <span>DRIVING LIVE</span>
                </div>

                {/* Scenic Curved Route Loop with Van Moving Across Stops */}
                <div className="relative">
                  <svg viewBox="0 0 260 120" className="w-full" aria-hidden="true">
                    <path
                      d="M18,95 C56,105 98,55 138,34 C174,14 214,32 192,64 C174,90 206,105 238,76"
                      fill="none"
                      stroke="#F7D432"
                      strokeWidth="3.5"
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                    />
                    {ROUTE_STOPS.map((st, idx) => {
                      const coords = [
                        [22, 95],
                        [76, 72],
                        [138, 34],
                        [190, 62],
                        [236, 76],
                      ][idx]!;
                      const active = st.id === activeStopId;
                      return (
                        <g
                          key={st.id}
                          onClick={() => jumpToStop(st.id, true)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={coords[0]}
                            cy={coords[1]}
                            r={active ? 8.5 : 5.5}
                            fill={active ? '#F7D432' : '#F4F2E6'}
                            stroke="#172B1F"
                            strokeWidth="2.5"
                          />
                        </g>
                      );
                    })}
                  </svg>

                  <div className="mt-1 flex items-center justify-center">
                    <CoderVanSprite vehicleId={vehicleId} driving className="h-14 w-28" />
                  </div>
                </div>

                <div className="mt-1 text-center leading-tight">
                  <div className="font-serif-italic text-lg text-[#F7D432]">End of Route</div>
                  <div className="font-display text-xs uppercase tracking-wide text-[#F4F2E6]">
                    SHIP PIER · 24H FEEDBACK
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Web Coder Narrative + Quick Stop Switcher */}
            <div className="space-y-3 text-xs leading-relaxed text-[#172B1F] sm:text-sm lg:col-span-4">
              <p className="font-semibold">
                Building with Claude Code, Cursor, Lovable, or Antigravity makes shipping a web app feel effortless — yet getting a single honest human to test your deploy still feels like crossing the Mojave alone.
              </p>
              <p>
                Every day from{' '}
                <span className="rounded bg-[#172B1F] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#F7D432]">
                  {barSchedule.localStartFormatted}–{barSchedule.localEndFormatted}
                </span>{' '}
                in your timezone, web coders park inside The Daily Vibe Bar, share their screen for 20-minute pair critiques, play 46 browser builds, and finish on Ship Pier with real friends.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ROUTE_STOPS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => jumpToStop(s.id, true)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] font-black transition ${
                      activeStopId === s.id
                        ? 'border-[#172B1F] bg-[#F7D432] text-[#172B1F] shadow-[2px_2px_0px_#172B1F]'
                        : 'border-[#172B1F]/30 bg-[#F4F2E6]/85 text-[#172B1F] hover:bg-[#F7D432]/60'
                    }`}
                  >
                    {s.shield} · {s.id === 'stop-vibebar' ? 'Vibe Bar' : s.title.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* CODER VAN GARAGE STRIP (EXACT EXPEDIA VEHICLE SWAP BAR — FOR WEB CODERS) */}
          <div
            id="van-garage"
            className="rounded-2xl border-2 border-[#172B1F] bg-[#F4F2E6] p-4 shadow-[5px_5px_0px_#172B1F] sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-[10px] font-black uppercase text-[#172B1F]">
                <Car className="h-4 w-4 text-[#225E3B]" />
                <span>CHOOSE YOUR CODER RIG FOR THE 2,448-MILE DRIVE</span>
              </div>
              <span className="rounded-full border border-[#172B1F]/25 bg-[#D7EBCF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#172B1F]">
                Updates every Roadside Story &amp; 3D Highway live
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {CODER_VEHICLES.map((v) => {
                const selected = v.id === vehicleId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVehicleId(v.id)}
                    className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition ${
                      selected
                        ? 'border-[#172B1F] bg-[#D7EBCF] shadow-[3px_3px_0px_#172B1F]'
                        : 'border-[#172B1F]/20 bg-white/75 hover:border-[#172B1F] hover:bg-[#EAF3E5]'
                    }`}
                  >
                    <CoderVanSprite vehicleId={v.id} driving={selected} headlights={selected} className="h-12 w-24 shrink-0" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-sm uppercase text-[#172B1F]">
                          {v.name}
                        </span>
                        {selected && (
                          <span className="rounded bg-[#F7D432] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#172B1F]">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium text-[#2A4A36]">
                        {v.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ORGANIC MAP-SHORELINE TRANSITION #1: SAGE GREEN -> BOTANICAL CREAM
         ===================================================================== */}
      <RouteCoastlineTransition topColor="#8AB87B" bottomColor="#F4F2E6" />

      {/* =====================================================================
          BAND 2: ALABASTER CREAM PAPER — "Must-See IN THE WEB CODER'S ROAD"
         ===================================================================== */}
      <section id="roadside-stories" className="vibe-route-cream pb-16 pt-2">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6">
          {/* Expedia-exact Editorial Lockup */}
          <div className="space-y-1 text-center">
            <div className="font-serif-italic text-3xl text-[#225E3B] sm:text-4xl">
              Must-See
            </div>
            <div className="font-mono text-xs font-black uppercase tracking-[0.22em] text-[#172B1F]">
              ALONG THE WEB CODER&apos;S HIGHWAY
            </div>
            <h2 className="font-display text-4xl uppercase tracking-tight text-[#172B1F] sm:text-6xl lg:text-7xl">
              ROADSIDE STORIES
            </h2>
          </div>

          {/* 5 Web Coder Story Spreads with Chosen Camper Van Inside Every Diorama */}
          <div className="space-y-10">
            {ROUTE_STOPS.map((stop, idx) => {
              const isEven = idx % 2 === 0;
              const unlocked = visitedIds.includes(stop.id);
              return (
                <article
                  key={stop.id}
                  ref={(el) => {
                    stopRefs.current[stop.id] = el;
                  }}
                  className="animate-route-curtain grid items-center gap-7 rounded-2xl border-2 border-[#172B1F] bg-[#FAF9F3] p-5 shadow-[6px_6px_0px_#172B1F] sm:p-7 lg:grid-cols-12"
                >
                  <div className={`${isEven ? 'lg:order-1' : 'lg:order-2'} lg:col-span-6`}>
                    <RoadsideStoryDiorama
                      kind={stop.illustrationKind}
                      mile={stop.mile}
                      vehicleId={vehicleId}
                    />
                  </div>

                  <div className={`${isEven ? 'lg:order-2' : 'lg:order-1'} space-y-4 lg:col-span-6`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-black uppercase">
                      <span className="rounded-md border border-[#172B1F] bg-[#A9D996] px-2.5 py-1 text-[#172B1F]">
                        {stop.factChip}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#172B1F]/30 bg-[#F7D432] px-2.5 py-0.5 text-[#172B1F]">
                        {unlocked ? '✔ ' : ''}
                        {stop.souvenirName}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl uppercase leading-tight text-[#172B1F] sm:text-3xl">
                      {stop.headline}
                    </h3>

                    <p className="text-sm leading-relaxed text-[#2D4737]">{stop.editorialCopy}</p>

                    <div className="rounded-xl border border-[#172B1F]/20 bg-[#172B1F] px-3.5 py-2 font-mono text-[11px] text-[#A9D996]">
                      <span className="text-[#F7D432]">$ </span>
                      {stop.coderLog}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStopId(stop.id);
                          setVisitedIds((p) => (p.includes(stop.id) ? p : [...p, stop.id]));
                          setDrawerStop(stop);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border-2 border-[#172B1F] bg-[#F7D432] px-4 py-2.5 font-mono text-xs font-black uppercase text-[#172B1F] shadow-[3px_3px_0px_#172B1F] transition hover:-translate-y-0.5"
                      >
                        Inspect {stop.title}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthModalOpen(true)}
                        className="rounded-xl border-2 border-[#172B1F] bg-[#D7EBCF] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#172B1F] hover:bg-[#172B1F] hover:text-[#F4F2E6]"
                      >
                        Join Club Free
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          ORGANIC MAP-SHORELINE TRANSITION #2: CREAM -> DEEP BOTANICAL PINE
         ===================================================================== */}
      <RouteCoastlineTransition topColor="#F4F2E6" bottomColor="#111D15" flip />

      {/* =====================================================================
          BAND 3: EXPLORE IN 3D VAN MAP + COLLECTIBLE KEYCHAINS + 3 HONEST RULES
         ===================================================================== */}
      <section id="explore-3d" className="vibe-kraft-board pb-14 pt-6 text-[#F4F2E6]">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded-md bg-[#A9D996] px-2.5 py-0.5 font-mono text-[10px] font-black text-[#172B1F]">
                INTERACTIVE 3D VAN HIGHWAY · DRAG &amp; CRUISE
              </span>
              <h2 className="mt-2 font-display text-3xl uppercase text-[#F4F2E6] sm:text-4xl">
                Drive the Web Coder Highway in 3D.
              </h2>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs text-[#F7D432]">
              <Clock className="h-4 w-4" />
              <span>
                Next Vibe Bar: {barSchedule.localStartFormatted} ({barSchedule.localZoneName})
              </span>
            </div>
          </div>

          <Route66TerrainMap
            stops={ROUTE_STOPS}
            activeStopId={activeStopId}
            visitedIds={visitedIds}
            vehicleId={vehicleId}
            onVehicleChange={setVehicleId}
            onSelectStop={(id) => jumpToStop(id, true)}
          />

          {/* Collectible Keychains Keepsake Tray */}
          <div id="keychains" className="space-y-4 rounded-2xl border-2 border-[#A9D996]/25 bg-[#16251C] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5 font-black text-[#F7D432]">
                <KeyRound className="h-3.5 w-3.5" />
                COLLECT ALL BUILDER KEY CHAINS ({visitedIds.length} / {ROUTE_STOPS.length} UNLOCKED)
              </span>
              <span className="text-[#B9CBB8]">Tap any keychain to drive straight to its Stop Drawer</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {ROUTE_STOPS.map((stop) => {
                const unlocked = visitedIds.includes(stop.id);
                const selected = activeStopId === stop.id;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => jumpToStop(stop.id, true)}
                    className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition ${
                      selected
                        ? 'border-[#F7D432] bg-[#1E3326]'
                        : unlocked
                          ? 'border-[#8AB87B] bg-[#192B20]'
                          : 'border-[#F4F2E6]/12 bg-[#111D15] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 font-mono text-[10px] font-black ${
                        unlocked
                          ? 'border-[#172B1F] bg-[#F7D432] text-[#172B1F]'
                          : 'border-[#F4F2E6]/25 bg-[#1D3024] text-[#B9CBB8]'
                      }`}
                    >
                      {unlocked ? <Check className="h-4 w-4" /> : stop.shield}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-mono text-[9px] text-[#A9D996]">{stop.mile}</div>
                      <div className="truncate text-xs font-bold text-[#F4F2E6]">{stop.souvenirName}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Safety & Ownership Cards */}
          <div id="safety" className="grid gap-4 text-xs md:grid-cols-3">
            <div className="vibe-paper-note space-y-1.5 rounded-2xl p-5">
              <div className="font-mono text-[10px] font-black uppercase text-[#225E3B]">
                01 · FREE FOR WEB CODERS
              </div>
              <p className="font-medium">
                Join free, list your deployed URL inside The Daily Vibe Bar, play 46+ live builds, and enter weekly hackathons without paywalls.
              </p>
            </div>
            <div className="vibe-paper-note space-y-1.5 rounded-2xl p-5">
              <div className="font-mono text-[10px] font-black uppercase text-[#225E3B]">
                02 · SANDBOXED &amp; SCRUBBED
              </div>
              <p className="font-medium">
                Coins unlock Showcase Spotlight only — zero purchases or cash-out. Keys redact before publish; embeds run isolated.
              </p>
            </div>
            <div className="vibe-paper-note space-y-1.5 rounded-2xl p-5">
              <div className="font-mono text-[10px] font-black uppercase text-[#172B1F]">
                03 · 18+ HUMANS &amp; 100% IP
              </div>
              <p className="font-medium">
                Accepted-friend DMs only, block/report safety controls, and makers retain 100% ownership of every project shipped.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          FLOATING BOTTOM-RIGHT "EXPLORE IN 3D" STADIUM PILL (WITH MINI VAN BADGE)
         ===================================================================== */}
      <a
        href="#explore-3d"
        className="fixed bottom-4 right-4 z-40 hidden items-center gap-2 rounded-full border-2 border-[#172B1F] bg-[#F4F2E6] p-1.5 pr-2 shadow-2xl transition hover:-translate-y-0.5 sm:inline-flex"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8AB87B] text-[#172B1F]">
          <Compass className="h-4 w-4" />
        </span>
        <span className="rounded-full bg-[#F7D432] px-3 py-1.5 font-mono text-[10px] font-black uppercase text-[#172B1F]">
          EXPLORE IN 3D
        </span>
      </a>

      {/* =====================================================================
          PULL-OUT STOP DETAIL DRAWER
         ===================================================================== */}
      {drawerStop && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
          onClick={() => setDrawerStop(null)}
        >
          <aside
            className="animate-fade-up flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l-2 border-[#172B1F] bg-[#F4F2E6] p-6 text-[#172B1F] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b-2 border-[#172B1F]/15 pb-4">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] font-black text-[#225E3B]">
                    <span>{drawerStop.mile}</span>
                    <span>·</span>
                    <span>{drawerStop.region}</span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl uppercase text-[#172B1F]">
                    {drawerStop.title}
                  </h3>
                  <p className="text-xs text-[#34533F]">{drawerStop.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerStop(null)}
                  className="rounded-lg border border-[#172B1F]/25 p-1.5 text-[#172B1F] hover:bg-[#8AB87B]/20"
                  aria-label="Close stop drawer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {drawerStop.drawerKind === 'scrub' && (
                <div className="space-y-3 rounded-2xl border-2 border-[#172B1F] bg-[#111D15] p-4 text-[#F4F2E6]">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#F7D432]">
                      <Terminal className="h-3.5 w-3.5" /> LIVE SECRET SCRUBBER
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (sampleIdx + 1) % DIRTY_SECRET_SAMPLES.length;
                        setSampleIdx(next);
                        setSecretInput(DIRTY_SECRET_SAMPLES[next]!);
                      }}
                      className="inline-flex items-center gap-1 text-[#A9D996] hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" /> Cycle Sample Key
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={secretInput}
                    onChange={(e) => setSecretInput(e.target.value)}
                    className="w-full rounded-xl border border-[#A9D996]/25 bg-[#0D1711] p-2.5 font-mono text-[11px] text-[#F4F2E6]"
                  />
                  <div className="rounded-xl border border-[#8AB87B] bg-[#16251C] p-3 font-mono text-[11px]">
                    <div className="text-[10px] font-bold text-[#F7D432]">
                      {scrubbed.findings.length} secret(s) auto-redacted:
                    </div>
                    <div className="mt-1 break-all text-[#A9D996]">{scrubbed.redactedText}</div>
                  </div>
                </div>
              )}

              {drawerStop.drawerKind === 'arcade' && (
                <div className="space-y-3">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#225E3B]">
                    46 Playable.sh Games Waiting Inside
                  </div>
                  {ARCADE_GALLERY.map((g) => (
                    <div
                      key={g.title}
                      className="flex items-center gap-3 rounded-xl border-2 border-[#172B1F] bg-white p-2.5"
                    >
                      <img
                        src={g.thumb}
                        alt={g.title}
                        className="h-14 w-24 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-black text-[#172B1F]">{g.title}</div>
                        <div className="font-mono text-[10px] text-[#34533F]">{g.maker}</div>
                      </div>
                      <span className="rounded bg-[#A9D996] px-2 py-0.5 font-mono text-[9px] font-bold text-[#172B1F]">
                        {g.genre}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {drawerStop.drawerKind === 'vibebar' && (
                <div className="space-y-3 rounded-2xl border-2 border-[#172B1F] bg-white p-4">
                  <div className="flex items-center justify-between font-mono text-[10px] font-black">
                    <span>SAMPLE LIVE BAR WINDOW CARD</span>
                    <span className="rounded bg-[#225E3B] px-2 py-0.5 text-[#F4F2E6]">
                      FINTECH SAAS
                    </span>
                  </div>
                  <div className="text-lg font-black text-[#172B1F]">LedgerPulse · Invoice OCR</div>
                  <p className="text-xs text-[#2D4737]">
                    <strong>Deployed:</strong> ledgerpulse.vercel.app ·{' '}
                    <strong>Features:</strong> Receipt OCR, CSV tax export ·{' '}
                    <strong>For:</strong> Solo founders &amp; boutique studios.
                  </p>
                  <div className="rounded-lg border border-[#172B1F] bg-[#A9D996] p-2.5 font-mono text-[11px] font-bold text-[#172B1F]">
                    Next Vibe Bar: {barSchedule.localStartFormatted} ({barSchedule.localZoneName})
                  </div>
                </div>
              )}

              {(drawerStop.drawerKind === 'desk' || drawerStop.drawerKind === 'pier') && (
                <div className="space-y-3 rounded-2xl border-2 border-[#172B1F] bg-white p-4">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#225E3B]">
                    Vote What Ships Next Along the Route
                  </div>
                  {pollVotes.map((pv) => {
                    const voted = votedIds.includes(pv.id);
                    return (
                      <button
                        key={pv.id}
                        type="button"
                        onClick={() => toggleVote(pv.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-3 py-2 text-left text-xs ${
                          voted
                            ? 'border-[#172B1F] bg-[#F7D432]/30 text-[#172B1F]'
                            : 'border-[#172B1F]/20 bg-[#FAF9F3] text-[#172B1F]'
                        }`}
                      >
                        <span className="font-bold">{pv.label}</span>
                        <span className="inline-flex items-center gap-1 rounded bg-[#F7D432] px-2 py-0.5 font-mono text-[10px] font-black text-[#172B1F]">
                          <ThumbsUp className="h-3 w-3" /> {pv.votes}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-between rounded-xl border-2 border-[#172B1F] bg-[#D7EBCF] p-3.5">
                <div className="flex items-center gap-2.5">
                  <Award className="h-5 w-5 text-[#225E3B]" />
                  <div>
                    <div className="font-mono text-[10px] font-black text-[#225E3B]">
                      KEYCHAIN COLLECTED
                    </div>
                    <div className="text-xs font-black text-[#172B1F]">{drawerStop.souvenirName}</div>
                  </div>
                </div>
                <span className="rounded bg-[#225E3B] px-2 py-0.5 font-mono text-[10px] font-bold text-[#F4F2E6]">
                  UNLOCKED ✔
                </span>
              </div>
            </div>

            <div className="mt-6 flex gap-2.5 border-t-2 border-[#172B1F]/15 pt-4">
              <button
                type="button"
                onClick={() => {
                  setDrawerStop(null);
                  setAuthModalOpen(true);
                }}
                className="flex-1 rounded-xl border-2 border-[#172B1F] bg-[#F7D432] py-3 font-mono text-xs font-black uppercase text-[#172B1F] shadow-[4px_4px_0px_#172B1F]"
              >
                Enter VibeRoom Free →
              </button>
            </div>
          </aside>
        </div>
      )}

      <Footer />
    </div>
  );
}
