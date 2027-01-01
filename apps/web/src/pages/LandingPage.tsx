import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Compass,
  Flag,
  KeyRound,
  Map as MapIcon,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Terminal,
  ThumbsUp,
  X,
} from 'lucide-react';
import { scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { Footer } from '../components/Footer.js';
import { Route66TerrainMap, type RouteStop } from '../components/Route66TerrainMap.js';
import { RouteCoastlineTransition } from '../components/RouteCoastlineTransition.js';
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';

interface ChapterDetail extends RouteStop {
  headline: string;
  editorialCopy: string;
  factChip: string;
  illustrationKind: 'canyon' | 'checkpoint' | 'diner' | 'arcade' | 'pier';
  drawerKind: 'desk' | 'scrub' | 'vibebar' | 'arcade' | 'pier';
}

const ROUTE_STOPS: ChapterDetail[] = [
  {
    id: 'stop-desk',
    mile: 'MILE 000',
    shield: '01',
    region: 'SOLO ORIGIN',
    title: 'Localhost Canyon',
    subtitle: 'Leaving 0-user weekend launches behind',
    souvenirName: 'Night Owl Keytag',
    souvenirTag: 'STOP 01 KEEPSAKE',
    xRatio: 0.42,
    zRatio: 0.08,
    headline: 'Building with AI got fast. Getting anyone to care did not.',
    editorialCopy:
      'Every weekend makers ship SaaS apps, dev utilities, and games in Claude Code, Cursor, or Antigravity — then stare at an empty traffic counter. Your drive starts by putting your live URL on the open road.',
    factChip: 'START · LOCALHOST',
    illustrationKind: 'canyon',
    drawerKind: 'desk',
  },
  {
    id: 'stop-scrub',
    mile: 'MILE 420',
    shield: '02',
    region: 'MOJAVE PASS',
    title: 'Secret Guard Checkpoint',
    subtitle: '.env & API keys scrubbed pre-share',
    souvenirName: 'Zero-Leak Charm',
    souvenirTag: 'STOP 02 KEEPSAKE',
    xRatio: 0.62,
    zRatio: 0.3,
    headline: 'Show your live build without ever leaking an API key.',
    editorialCopy:
      'Prompts, DOM captures, and chat lines pass through deterministic regex + entropy redaction before peers see them — and every screen-share table starts with a pre-flight key check.',
    factChip: 'CHECKPOINT · SCRUBBER',
    illustrationKind: 'checkpoint',
    drawerKind: 'scrub',
  },
  {
    id: 'stop-vibebar',
    mile: 'MILE 1180',
    shield: '03',
    region: 'ROADSIDE DINER',
    title: 'The Daily Vibe Bar',
    subtitle: '1–2 PM ET global hour · 1v1 pairs',
    souvenirName: 'Neon Bar Coaster',
    souvenirTag: 'STOP 03 KEEPSAKE',
    xRatio: 0.36,
    zRatio: 0.54,
    headline: 'One packed daily hour where builders pull up together.',
    editorialCopy:
      'Open daily 1:00–2:00 PM US Eastern (converted automatically to your country clock). Inspect apps by thumbnail, deployed link, features, and target users — then swap 20-minute screen-share feedback.',
    factChip: 'DINER · DAILY 1H',
    illustrationKind: 'diner',
    drawerKind: 'vibebar',
  },
  {
    id: 'stop-arcade',
    mile: 'MILE 1890',
    shield: '04',
    region: 'NEON ARCADE',
    title: 'Playable.sh Station',
    subtitle: '46 live browser & AI games',
    souvenirName: 'Arcade Token #66',
    souvenirTag: 'STOP 04 KEEPSAKE',
    xRatio: 0.65,
    zRatio: 0.76,
    headline: 'Try an app or game in 30 seconds. React in one tap.',
    editorialCopy:
      'Play 46 curated browser & AI-built games right inside VibeRoom Arcade — from Capybara Food Delivery and fly.pieter.com to 2048 and Diablo — or post your own interactive build with remix credit.',
    factChip: 'STATION · 46 GAMES',
    illustrationKind: 'arcade',
    drawerKind: 'arcade',
  },
  {
    id: 'stop-pier',
    mile: 'MILE 2448',
    shield: 'END',
    region: 'SANTA MONICA PIER',
    title: 'Ship Pier Finale',
    subtitle: 'Squads of 5 · Hackathons · 100% IP',
    souvenirName: 'Golden Pier Tag',
    souvenirTag: 'FINAL MILE KEEPSAKE',
    xRatio: 0.48,
    zRatio: 0.94,
    headline: 'Finish with real users, builders you trust, and 100% ownership.',
    editorialCopy:
      'Review two builds to unlock Spotlight promotion, team up inside 5-person squads with shared streaks, enter free weekly hackathons, and keep full ownership of every line you ship.',
    factChip: 'FINISH · SHIP PIER',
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

/** Pure tactile SVG postcard artwork matching Route 66 letterpress illustrations (zero stock/AI photos) */
function RoadsidePostcardArt({
  kind,
  mile,
}: {
  kind: ChapterDetail['illustrationKind'];
  mile: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border-2 border-[#382F26] bg-[#1B1511]">
      <svg viewBox="0 0 560 280" className="block h-56 w-full sm:h-64" aria-hidden="true">
        {/* Sun-baked desert horizon layers */}
        <rect width="560" height="280" fill={kind === 'diner' ? '#236B43' : kind === 'pier' ? '#2B221B' : '#D4671A'} />
        <circle cx="430" cy="86" r="54" fill="#FCD72A" opacity="0.92" />
        <circle cx="430" cy="86" r="78" fill="#FCD72A" opacity="0.16" />
        {/* Mesa / Mountain silhouette */}
        <path
          d="M0,195 L95,135 L175,168 L265,118 L360,162 L455,126 L560,175 L560,280 L0,280 Z"
          fill="#382F26"
        />
        <path
          d="M0,218 Q180,190 360,218 T560,206 L560,280 L0,280 Z"
          fill="#1B1511"
        />
        {/* Highway ribbon converging toward the horizon */}
        <path d="M210,280 L282,195 L306,195 L395,280 Z" fill="#2A221B" />
        <path
          d="M294,196 L302,280"
          stroke="#FCD72A"
          strokeWidth="3.5"
          strokeDasharray="10 10"
        />
        {/* Topographic embossed contour rings */}
        <path
          d="M-10,55 Q120,15 240,62 T570,48"
          fill="none"
          stroke="rgba(239,234,216,0.18)"
          strokeWidth="1.5"
        />
        <path
          d="M-10,95 Q150,55 270,98 T570,88"
          fill="none"
          stroke="rgba(239,234,216,0.12)"
          strokeWidth="1.2"
        />

        {/* Roadside landmark badge inside scene */}
        <g transform="translate(34, 34)">
          <rect width="128" height="44" rx="8" fill="#EFEAD8" stroke="#382F26" strokeWidth="2.5" />
          <text x="14" y="20" fontSize="10" fontWeight="900" fontFamily="monospace" fill="#D4671A">
            {mile}
          </text>
          <text x="14" y="35" fontSize="12" fontWeight="900" fontFamily="sans-serif" fill="#382F26">
            {kind.toUpperCase()} STOP
          </text>
        </g>

        {/* Postcard stamp accent */}
        <g transform="translate(454, 198)">
          <rect width="78" height="54" rx="6" fill="#EFEAD8" stroke="#382F26" strokeWidth="2" />
          <text x="39" y="24" textAnchor="middle" fontSize="10" fontWeight="900" fontFamily="monospace" fill="#382F26">
            RT 66
          </text>
          <text x="39" y="40" textAnchor="middle" fontSize="9" fontWeight="700" fontFamily="monospace" fill="#D4671A">
            VERIFIED
          </text>
        </g>
      </svg>
    </div>
  );
}

export function LandingPage() {
  const { setAuthModalOpen } = useAuth();
  const stopRefs = useRef<Record<string, HTMLElement | null>>({});

  // Topographic Route Loader Intro (0 -> 100%)
  const [loaderPct, setLoaderPct] = useState(0);
  const [loaderDone, setLoaderDone] = useState(false);

  // Active Stop + Souvenir Collection + Pull-Out Drawer
  const [activeStopId, setActiveStopId] = useState<string>(ROUTE_STOPS[0]!.id);
  const [visitedIds, setVisitedIds] = useState<string[]>([ROUTE_STOPS[0]!.id]);
  const [drawerStop, setDrawerStop] = useState<ChapterDetail | null>(null);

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
        window.setTimeout(() => setLoaderDone(true), 200);
      }
    }, 32);
    return () => window.clearInterval(timer);
  }, []);

  // Track which Roadside Story stop is currently centered in viewport
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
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

  const toggleVote = (id: string) => {
    const exists = votedIds.includes(id);
    setVotedIds((prev) => (exists ? prev.filter((x) => x !== id) : [...prev, id]));
    setPollVotes((prev) =>
      prev.map((p) => (p.id === id ? { ...p, votes: p.votes + (exists ? -1 : 1) } : p))
    );
  };

  return (
    <div className="min-h-screen bg-[#EFEAD8] text-[#382F26]">
      {/* =====================================================================
          TOPOGRAPHIC ROUTE LOADER CURTAIN (EXPEDIA ROUTE 66 COUNT-UP)
         ===================================================================== */}
      {!loaderDone && (
        <div
          className="vibe-route-orange fixed inset-0 z-50 flex flex-col items-center justify-center px-6 transition-transform duration-700 ease-out"
          style={{
            transform: loaderPct >= 100 ? 'translateY(-100%)' : 'translateY(0)',
          }}
        >
          <div className="w-full max-w-md space-y-5 text-center">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border-2 border-[#382F26] bg-[#EFEAD8] px-4 py-1 font-mono text-[10px] font-black text-[#382F26]">
              <Compass className="h-3.5 w-3.5 animate-spin text-[#D4671A]" style={{ animationDuration: '4s' }} />
              MAPPING THE BUILDER&apos;S ROUTE
            </div>

            <svg viewBox="0 0 360 80" className="mx-auto w-full max-w-sm">
              <path
                d="M 12 62 C 85 15, 130 72, 195 32 S 290 60, 348 18"
                fill="none"
                stroke="rgba(239,234,216,0.28)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M 12 62 C 85 15, 130 72, 195 32 S 290 60, 348 18"
                fill="none"
                stroke="#FCD72A"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray="420"
                strokeDashoffset={420 - (420 * loaderPct) / 100}
              />
            </svg>

            <div className="flex items-center justify-between font-mono text-xs font-black text-[#FFF7E4]">
              <span>LOCALHOST</span>
              <span className="text-xl text-[#FCD72A]">{loaderPct}%</span>
              <span>SHIP PIER</span>
            </div>

            <button
              type="button"
              onClick={() => setLoaderDone(true)}
              className="font-mono text-[11px] font-bold text-[#EFEAD8] underline"
            >
              Skip intro →
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          EXACT ROUTE 66 SEGMENTED BONE-CREAM HEADER + FLUSH YELLOW KEYCHAIN BAR
         ===================================================================== */}
      <header className="sticky top-0 z-40 border-b-2 border-[#382F26]/20 bg-[#EFEAD8]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1600px] items-stretch justify-between divide-x divide-[#382F26]/15">
          {/* Left: Brand Partner Lockup */}
          <div className="flex items-center gap-3 px-4 sm:px-6">
            <span className="rounded bg-[#FCD72A] px-2 py-0.5 font-mono text-[10px] font-black text-[#382F26] border border-[#382F26]">
              ↗ VibeRoom
            </span>
            <span className="hidden font-display text-xs tracking-tight text-[#382F26] underline decoration-[#FCD72A] decoration-4 underline-offset-4 sm:inline">
              Builder Club
            </span>
          </div>

          {/* Center: "24h Real [66] Real Stories" Emblem */}
          <div className="hidden flex-1 items-center justify-center gap-2 px-4 md:flex">
            <span className="font-display text-sm text-[#382F26]">24h</span>
            <span className="font-serif-italic text-xl text-[#382F26]">Real</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#382F26] bg-white font-display text-xs text-[#382F26]">
              66
            </span>
            <span className="font-display text-sm text-[#382F26]">Apps</span>
            <span className="font-serif-italic text-xl text-[#382F26]">Stories</span>
          </div>

          {/* Right Compartments + Flush Highway Yellow Keychain Block */}
          <div className="flex items-stretch divide-x divide-[#382F26]/15">
            <a
              href="#roadside-stories"
              className="hidden items-center gap-1.5 px-4 font-mono text-[10px] font-bold uppercase text-[#382F26] hover:bg-[#382F26]/5 sm:inline-flex"
            >
              <MapPin className="h-3.5 w-3.5 text-[#D4671A]" />
              STOPS
            </a>
            <a
              href="#explore-3d"
              className="hidden items-center gap-1.5 px-4 font-mono text-[10px] font-bold uppercase text-[#382F26] hover:bg-[#382F26]/5 sm:inline-flex"
            >
              <MapIcon className="h-3.5 w-3.5 text-[#D4671A]" />
              3D MAP
            </a>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-4 font-mono text-[10px] font-black uppercase text-[#382F26] hover:bg-[#382F26]/5"
            >
              SIGN IN
            </button>
            <a
              href="#keychains"
              className="flex items-center gap-3 bg-[#FCD72A] px-4 font-mono text-[10px] font-black uppercase leading-tight text-[#382F26] transition hover:bg-[#fde361] sm:px-5"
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
      </header>

      {/* =====================================================================
          BAND 1: BURNT CALIFORNIA ORANGE ROAD BAND (EXACT MATCH TO SCREENSHOT TOP)
         ===================================================================== */}
      <section className="vibe-route-orange relative pt-10 pb-8 sm:pt-14 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          {/* Route Milepost Header + Editorial Story Copy */}
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-black uppercase tracking-wider text-[#FFF7E4]">
                <Flag className="h-4 w-4 text-[#FCD72A]" />
                <span>{activeStop.title}</span>
              </div>

              <div className="font-display text-4xl uppercase tracking-tight text-[#FFF7E4] sm:text-5xl">
                2,448 MILES
              </div>

              <h1 className="font-display text-2xl uppercase leading-tight text-[#FFF7E4] sm:text-3xl">
                FROM LONELY LOCALHOST TO{' '}
                <span className="text-[#FCD72A]">REAL HUMAN FEEDBACK</span> TODAY.
              </h1>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-[#382F26] bg-[#FCD72A] px-6 py-3 font-mono text-xs font-black uppercase text-[#382F26] vibe-stamp-shadow transition hover:-translate-y-0.5"
                >
                  Enter VibeRoom Free
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#explore-3d"
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-[#FFF7E4]/40 bg-[#382F26]/25 px-5 py-3 font-mono text-xs font-bold uppercase text-[#FFF7E4] hover:bg-[#382F26]/45"
                >
                  Explore in 3D
                </a>
              </div>
            </div>

            {/* Center Curved Road Spline Visual + Stop Nodes (Just like Santa Monica loop in screenshot!) */}
            <div className="lg:col-span-3 flex flex-col items-center justify-center py-2">
              <svg viewBox="0 0 260 150" className="w-full max-w-[260px]" aria-hidden="true">
                <path
                  d="M28,118 C64,126 112,72 152,46 C188,24 222,42 192,76 C168,104 202,126 232,96"
                  fill="none"
                  stroke="#FCD72A"
                  strokeWidth="3.5"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
                {ROUTE_STOPS.map((st, idx) => {
                  const coords = [
                    [28, 118],
                    [82, 92],
                    [152, 46],
                    [192, 76],
                    [228, 96],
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
                        r={active ? 9 : 6}
                        fill={active ? '#FCD72A' : '#EFEAD8'}
                        stroke="#382F26"
                        strokeWidth="2.5"
                      />
                    </g>
                  );
                })}
              </svg>
              <div className="text-center leading-tight">
                <div className="font-serif-italic text-lg text-[#FCD72A]">End</div>
                <div className="font-display text-sm uppercase tracking-wide text-[#FFF7E4]">
                  SHIP PIER · 24H
                </div>
              </div>
            </div>

            {/* Right Editorial Narrative Copy (Exact match to screenshot top-right prose!) */}
            <div className="lg:col-span-4 space-y-3 text-xs leading-relaxed text-[#FFF7E4]/95 sm:text-sm">
              <p>
                Building with Claude Code, Cursor, or Antigravity makes shipping an app take a weekend — yet getting a single stranger to try it feels like crossing a desert.
              </p>
              <p>
                Then VibeRoom opens The Daily Vibe Bar ({barSchedule.localStartFormatted}–{barSchedule.localEndFormatted} in your local timezone). You list your app&apos;s thumbnail, deployed link, core features, and target users, share your screen live for 20 minutes, play 46 browser games, and finish with real people cheering your next launch.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ROUTE_STOPS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => jumpToStop(s.id, true)}
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-black transition ${
                      activeStopId === s.id
                        ? 'border-[#382F26] bg-[#FCD72A] text-[#382F26]'
                        : 'border-[#FFF7E4]/35 bg-black/15 text-[#FFF7E4] hover:border-[#FCD72A]'
                    }`}
                  >
                    {s.shield} · {s.title.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          EXACT ORGANIC MAP-SHORELINE TRANSITION: BURNT ORANGE -> BONE CREAM
         ===================================================================== */}
      <RouteCoastlineTransition topColor="#D4671A" bottomColor="#EFEAD8" />

      {/* =====================================================================
          BAND 2: BONE CREAM PAPER — "Must-See IN VIBEROOM / ROADSIDE STORIES"
         ===================================================================== */}
      <section id="roadside-stories" className="vibe-route-cream pb-16 pt-2">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
          {/* Exact Lockup from Screenshot: Brush Script "Must-See" + "IN VIBEROOM" + Oversized Charcoal Display */}
          <div className="text-center space-y-1">
            <div className="font-serif-italic text-3xl text-[#382F26] sm:text-4xl">
              Must-See
            </div>
            <div className="font-mono text-xs font-black uppercase tracking-[0.22em] text-[#382F26]">
              IN THE BUILDER&apos;S ROAD
            </div>
            <h2 className="font-display text-4xl uppercase tracking-tight text-[#3E352B] sm:text-6xl lg:text-7xl">
              ROADSIDE STORIES
            </h2>
          </div>

          {/* 5 Interactive Roadside Story Spreads (Custom Postcard Dioramas + Pull-Out Drawers) */}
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
                  className="animate-route-curtain grid items-center gap-7 rounded-2xl border-2 border-[#382F26] bg-[#F7F2E2] p-5 shadow-[6px_6px_0px_#382F26] sm:p-7 lg:grid-cols-12"
                >
                  <div className={`${isEven ? 'lg:order-1' : 'lg:order-2'} lg:col-span-6`}>
                    <RoadsidePostcardArt kind={stop.illustrationKind} mile={stop.mile} />
                  </div>

                  <div className={`${isEven ? 'lg:order-2' : 'lg:order-1'} lg:col-span-6 space-y-4`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-black uppercase">
                      <span className="rounded bg-[#D4671A] px-2.5 py-1 text-[#FFF7E4]">
                        {stop.factChip}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded border border-[#382F26]/30 bg-white px-2 py-0.5 text-[#382F26]">
                        {unlocked ? '✔ ' : ''}
                        {stop.souvenirName}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl uppercase leading-tight text-[#382F26] sm:text-3xl">
                      {stop.headline}
                    </h3>

                    <p className="text-sm leading-relaxed text-[#4C4136]">{stop.editorialCopy}</p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStopId(stop.id);
                          setVisitedIds((p) => (p.includes(stop.id) ? p : [...p, stop.id]));
                          setDrawerStop(stop);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border-2 border-[#382F26] bg-[#FCD72A] px-4 py-2.5 font-mono text-xs font-black uppercase text-[#382F26] shadow-[3px_3px_0px_#382F26] transition hover:-translate-y-0.5"
                      >
                        Open {stop.title} Drawer
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthModalOpen(true)}
                        className="rounded-xl border-2 border-[#382F26] bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#382F26] hover:bg-[#382F26] hover:text-[#EFEAD8]"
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
          ORGANIC MAP-SHORELINE TRANSITION #2: BONE CREAM -> CHARCOAL ASPHALT
         ===================================================================== */}
      <RouteCoastlineTransition topColor="#EFEAD8" bottomColor="#1B1511" flip />

      {/* =====================================================================
          BAND 3: EXPLORE IN 3D MAP + COLLECTIBLE KEYCHAINS + 3 HONEST RULES
         ===================================================================== */}
      <section id="explore-3d" className="vibe-kraft-board pb-14 pt-6 text-[#EFEAD8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded bg-[#FCD72A] px-2.5 py-0.5 font-mono text-[10px] font-black text-[#382F26]">
                INTERACTIVE 3D HIGHWAY · DRAG &amp; INSPECT
              </span>
              <h2 className="mt-2 font-display text-3xl uppercase text-[#EFEAD8] sm:text-4xl">
                Explore VibeRoom Road in 3D.
              </h2>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs text-[#FCD72A]">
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
            onSelectStop={(id) => jumpToStop(id, true)}
          />

          {/* Collectible Keychains Keepsake Tray */}
          <div id="keychains" className="rounded-2xl border-2 border-[#EFEAD8]/15 bg-[#221B15] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5 font-black text-[#FCD72A]">
                <KeyRound className="h-3.5 w-3.5" />
                COLLECT ALL STATE KEY CHAINS ({visitedIds.length} / {ROUTE_STOPS.length} UNLOCKED)
              </span>
              <span className="text-[#C2B89F]">Tap any keychain to jump straight to its Stop Drawer</span>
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
                        ? 'border-[#FCD72A] bg-[#2D241C]'
                        : unlocked
                          ? 'border-[#236B43] bg-[#18271D]'
                          : 'border-[#EFEAD8]/12 bg-[#1B1511] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 font-mono text-[10px] font-black ${
                        unlocked
                          ? 'border-[#1B1511] bg-[#FCD72A] text-[#1B1511]'
                          : 'border-[#EFEAD8]/25 bg-[#2B221B] text-[#C2B89F]'
                      }`}
                    >
                      {unlocked ? <Check className="h-4 w-4" /> : stop.shield}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-mono text-[9px] text-[#FCD72A]">{stop.mile}</div>
                      <div className="truncate text-xs font-bold text-[#EFEAD8]">{stop.souvenirName}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Safety & Ownership Cards */}
          <div id="safety" className="grid gap-4 md:grid-cols-3 text-xs">
            <div className="vibe-paper-note rounded-2xl p-5 space-y-1.5">
              <div className="font-mono text-[10px] font-black uppercase text-[#D4671A]">
                01 · FREE FOR BUILDERS
              </div>
              <p className="font-medium">
                Join free, list your app in The Daily Vibe Bar, play 46+ browser games, and enter weekly hackathons without paywalls.
              </p>
            </div>
            <div className="vibe-paper-note rounded-2xl p-5 space-y-1.5">
              <div className="font-mono text-[10px] font-black uppercase text-[#236B43]">
                02 · SANDBOXED &amp; SCRUBBED
              </div>
              <p className="font-medium">
                Coins unlock profile spotlight only — zero purchases or cash-out. Keys redact before publish; embeds run sandboxed.
              </p>
            </div>
            <div className="vibe-paper-note rounded-2xl p-5 space-y-1.5">
              <div className="font-mono text-[10px] font-black uppercase text-[#382F26]">
                03 · 18+ HUMANS &amp; 100% IP
              </div>
              <p className="font-medium">
                Accepted-friend DMs only, block/report safety controls, and builders keep 100% ownership of every product shipped.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          FLOATING BOTTOM-RIGHT "EXPLORE IN 3D" STADIUM PILL (EXACT SCREENSHOT MATCH)
         ===================================================================== */}
      <a
        href="#explore-3d"
        className="fixed bottom-4 right-4 z-40 hidden items-center gap-2 rounded-full border-2 border-[#382F26] bg-[#EFEAD8] p-1.5 pr-2 shadow-2xl transition hover:-translate-y-0.5 sm:inline-flex"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4671A] text-[#FFF7E4]">
          <Compass className="h-4 w-4" />
        </span>
        <span className="rounded-full bg-[#FCD72A] px-3 py-1.5 font-mono text-[10px] font-black uppercase text-[#382F26]">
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
            className="animate-fade-up flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l-2 border-[#382F26] bg-[#EFEAD8] p-6 text-[#382F26] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b-2 border-[#382F26]/15 pb-4">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] font-black text-[#D4671A]">
                    <span>{drawerStop.mile}</span>
                    <span>·</span>
                    <span>{drawerStop.region}</span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl uppercase text-[#382F26]">
                    {drawerStop.title}
                  </h3>
                  <p className="text-xs text-[#594B3E]">{drawerStop.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerStop(null)}
                  className="rounded-lg border border-[#382F26]/25 p-1.5 text-[#382F26] hover:bg-[#382F26]/10"
                  aria-label="Close stop drawer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {drawerStop.drawerKind === 'scrub' && (
                <div className="space-y-3 rounded-2xl border-2 border-[#382F26] bg-[#1B1511] p-4 text-[#EFEAD8]">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#FCD72A]">
                      <Terminal className="h-3.5 w-3.5" /> LIVE SECRET SCRUBBER
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (sampleIdx + 1) % DIRTY_SECRET_SAMPLES.length;
                        setSampleIdx(next);
                        setSecretInput(DIRTY_SECRET_SAMPLES[next]!);
                      }}
                      className="inline-flex items-center gap-1 text-[#FCD72A] hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" /> Cycle Sample Key
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={secretInput}
                    onChange={(e) => setSecretInput(e.target.value)}
                    className="w-full rounded-xl border border-[#EFEAD8]/20 bg-[#14110E] p-2.5 font-mono text-[11px] text-[#EFEAD8]"
                  />
                  <div className="rounded-xl border border-[#236B43] bg-[#18271D] p-3 font-mono text-[11px]">
                    <div className="text-[10px] font-bold text-[#FCD72A]">
                      {scrubbed.findings.length} secret(s) auto-redacted:
                    </div>
                    <div className="mt-1 break-all">{scrubbed.redactedText}</div>
                  </div>
                </div>
              )}

              {drawerStop.drawerKind === 'arcade' && (
                <div className="space-y-3">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#D4671A]">
                    46 Playable.sh Games Waiting Inside
                  </div>
                  {ARCADE_GALLERY.map((g) => (
                    <div
                      key={g.title}
                      className="flex items-center gap-3 rounded-xl border-2 border-[#382F26] bg-white p-2.5"
                    >
                      <img
                        src={g.thumb}
                        alt={g.title}
                        className="h-14 w-24 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-black text-[#382F26]">{g.title}</div>
                        <div className="font-mono text-[10px] text-[#594B3E]">{g.maker}</div>
                      </div>
                      <span className="rounded bg-[#D4671A] px-2 py-0.5 font-mono text-[9px] font-bold text-[#FFF7E4]">
                        {g.genre}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {drawerStop.drawerKind === 'vibebar' && (
                <div className="rounded-2xl border-2 border-[#382F26] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between font-mono text-[10px] font-black">
                    <span>SAMPLE LIVE BAR WINDOW CARD</span>
                    <span className="rounded bg-[#236B43] px-2 py-0.5 text-[#EFEAD8]">
                      FINTECH SAAS
                    </span>
                  </div>
                  <div className="text-lg font-black text-[#382F26]">LedgerPulse · Invoice OCR</div>
                  <p className="text-xs text-[#4C4136]">
                    <strong>Deployed:</strong> ledgerpulse.vercel.app ·{' '}
                    <strong>For:</strong> Solo founders &amp; boutique studios.
                  </p>
                  <div className="rounded-lg bg-[#D4671A] p-2.5 font-mono text-[11px] font-bold text-[#FFF7E4]">
                    Next Vibe Bar: {barSchedule.localStartFormatted} ({barSchedule.localZoneName})
                  </div>
                </div>
              )}

              {(drawerStop.drawerKind === 'desk' || drawerStop.drawerKind === 'pier') && (
                <div className="space-y-3 rounded-2xl border-2 border-[#382F26] bg-white p-4">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#D4671A]">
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
                            ? 'border-[#382F26] bg-[#FCD72A]/25 text-[#382F26]'
                            : 'border-[#382F26]/20 bg-[#F7F2E2] text-[#382F26]'
                        }`}
                      >
                        <span className="font-bold">{pv.label}</span>
                        <span className="inline-flex items-center gap-1 rounded bg-[#FCD72A] px-2 py-0.5 font-mono text-[10px] font-black text-[#382F26]">
                          <ThumbsUp className="h-3 w-3" /> {pv.votes}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="rounded-xl border-2 border-[#382F26] bg-[#FCD72A]/35 p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Award className="h-5 w-5 text-[#D4671A]" />
                  <div>
                    <div className="font-mono text-[10px] font-black text-[#D4671A]">
                      KEYCHAIN COLLECTED
                    </div>
                    <div className="text-xs font-black text-[#382F26]">{drawerStop.souvenirName}</div>
                  </div>
                </div>
                <span className="rounded bg-[#236B43] px-2 py-0.5 font-mono text-[10px] font-bold text-[#EFEAD8]">
                  UNLOCKED ✔
                </span>
              </div>
            </div>

            <div className="mt-6 flex gap-2.5 border-t-2 border-[#382F26]/15 pt-4">
              <button
                type="button"
                onClick={() => {
                  setDrawerStop(null);
                  setAuthModalOpen(true);
                }}
                className="flex-1 rounded-xl border-2 border-[#382F26] bg-[#FCD72A] py-3 font-mono text-xs font-black uppercase text-[#382F26] shadow-[4px_4px_0px_#382F26]"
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
