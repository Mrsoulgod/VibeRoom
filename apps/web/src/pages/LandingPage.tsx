import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Award,
  Check,
  Clock,
  Compass,
  KeyRound,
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
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';

interface ChapterDetail extends RouteStop {
  headline: string;
  editorialCopy: string;
  factChip: string;
  videoUrl: string;
  cardTone: 'cream' | 'asphalt' | 'terracotta' | 'shield';
  drawerKind: 'desk' | 'scrub' | 'vibebar' | 'arcade' | 'pier';
}

const ROUTE_STOPS: ChapterDetail[] = [
  {
    id: 'stop-desk',
    mile: 'MILE 000',
    shield: 'ST 01',
    region: 'SOLO ORIGIN',
    title: 'Localhost Canyon',
    subtitle: 'Where 3 AM builds wait for user #1',
    souvenirName: 'Night Owl Keytag',
    souvenirTag: 'UNLOCKED AT MILE 000',
    xRatio: 0.42,
    zRatio: 0.08,
    headline: 'Building with AI got effortless. Getting anyone to care did not.',
    editorialCopy:
      'Every weekend thousands of builders ship SaaS tools, AI utilities, and games in Claude Code, Cursor, or Antigravity — only to watch traffic flatline at zero. Your road trip begins by leaving isolated localhost behind.',
    factChip: 'STOP 01 · PROBLEM',
    videoUrl: '/videos/stark-build.mp4',
    cardTone: 'cream',
    drawerKind: 'desk',
  },
  {
    id: 'stop-scrub',
    mile: 'MILE 420',
    shield: 'ST 02',
    region: 'MOJAVE CHECKPOINT',
    title: 'Secret Guard Pass',
    subtitle: '.env & API keys redacted pre-share',
    souvenirName: 'Zero-Leak Charm',
    souvenirTag: 'SECURITY CHECKPOINT',
    xRatio: 0.62,
    zRatio: 0.3,
    headline: 'Share your live build without ever leaking a key.',
    editorialCopy:
      'Before prompts, DOM captures, or chat lines leave your browser, VibeRoom’s regex and entropy scrubber redacts API keys and database URLs cleanly — plus every screen share starts with a key-hide check.',
    factChip: 'STOP 02 · SCRUBBING',
    videoUrl: '/videos/hud-glasses-code.mp4',
    cardTone: 'asphalt',
    drawerKind: 'scrub',
  },
  {
    id: 'stop-vibebar',
    mile: 'MILE 1180',
    shield: 'ST 03',
    region: 'DESERT DINER',
    title: 'The Daily Vibe Bar',
    subtitle: '1–2 PM ET global hour · 1v1 pairs',
    souvenirName: 'Neon Bar Coaster',
    souvenirTag: 'DAILY 1H WINDOW',
    xRatio: 0.36,
    zRatio: 0.54,
    headline: 'One packed daily hour where builders pull up together.',
    editorialCopy:
      'Instead of round-the-clock silence, everyone meets in one synchronized window (auto-tuned to your country timezone). Browse apps by thumbnail, deployed link, features, and target users, then pair in 20-minute tables.',
    factChip: 'STOP 03 · VIBE BAR',
    videoUrl: '/videos/arc-sync.mp4',
    cardTone: 'cream',
    drawerKind: 'vibebar',
  },
  {
    id: 'stop-arcade',
    mile: 'MILE 1890',
    shield: 'ST 04',
    region: 'ROADSIDE ARCADE',
    title: 'Playable.sh Station',
    subtitle: '46 live browser & AI games',
    souvenirName: 'Arcade Token #66',
    souvenirTag: '46 PLAYABLE GAMES',
    xRatio: 0.65,
    zRatio: 0.76,
    headline: 'Try an app or game in 30 seconds. React in one tap.',
    editorialCopy:
      'Explore 46 curated browser & AI-made games right inside VibeRoom Arcade — from Capybara Food Delivery and fly.pieter.com to classics like 2048 and Diablo — or post your own build with remix credit.',
    factChip: 'STOP 04 · ARCADE',
    videoUrl: '/videos/live-ship-code.mp4',
    cardTone: 'terracotta',
    drawerKind: 'arcade',
  },
  {
    id: 'stop-pier',
    mile: 'MILE 2448',
    shield: 'END',
    region: 'PACIFIC PIER',
    title: 'Santa Monica Ship Pier',
    subtitle: 'Squads of 5, Hackathons & 100% IP',
    souvenirName: 'Golden Pier Emblem',
    souvenirTag: 'DESTINATION REACHED',
    xRatio: 0.48,
    zRatio: 0.94,
    headline: 'Leave with real users, honest friends, and full ownership.',
    editorialCopy:
      'Give two blunt reviews to boost your own Spotlight rank, join a 5-builder squad with a shared weekly streak, enter free themed hackathons, and keep 100% of every product you build.',
    factChip: 'STOP 05 · SHIP & GROW',
    videoUrl: '/videos/stark-build.mp4',
    cardTone: 'shield',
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
  const heroRef = useRef<HTMLElement | null>(null);
  const stopRefs = useRef<Record<string, HTMLElement | null>>({});

  // Topographic Route Loader Intro (0 -> 100 MI)
  const [loaderPct, setLoaderPct] = useState(0);
  const [loaderDone, setLoaderDone] = useState(false);

  // Scroll + Route Navigation State
  const [heroProgress, setHeroProgress] = useState(0);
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

  // Interactive Drawer Labs State
  const [sampleIdx, setSampleIdx] = useState(0);
  const [secretInput, setSecretInput] = useState(DIRTY_SECRET_SAMPLES[0]!);
  const scrubbed = scrubSecrets(secretInput);
  const [pollVotes, setPollVotes] = useState(ROADMAP_POLL);
  const [votedIds, setVotedIds] = useState<string[]>([]);

  // Fast Topographic Map Loader Count-Up
  useEffect(() => {
    let pct = 0;
    const step = window.setInterval(() => {
      pct = Math.min(100, pct + 8);
      setLoaderPct(pct);
      if (pct >= 100) {
        window.clearInterval(step);
        window.setTimeout(() => setLoaderDone(true), 220);
      }
    }, 35);
    return () => window.clearInterval(step);
  }, []);

  // Scroll Tracking for Hero Curtain & Active Milepost Stop
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (heroRef.current) {
          const rect = heroRef.current.getBoundingClientRect();
          setHeroProgress(Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height))));
        }
        const mid = window.innerHeight * 0.45;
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
      const found = ROUTE_STOPS.find((s) => s.id === stopId) ?? null;
      setDrawerStop(found);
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
    <div className="min-h-screen bg-[#14110E] text-[#F4EBCC]">
      {/* =====================================================================
          TOPOGRAPHIC ROUTE LOADER CURTAIN (0 -> 100 MI)
         ===================================================================== */}
      {!loaderDone && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#14110E] vibe-topo-lines px-6 transition-transform duration-700 ease-out"
          style={{
            transform: loaderPct >= 100 ? 'translateY(-100%)' : 'translateY(0)',
          }}
        >
          <div className="w-full max-w-md space-y-5 text-center">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#FDDB32]/40 bg-[#1D1712] px-3.5 py-1 font-mono text-[10px] font-bold text-[#FDDB32]">
              <Compass className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '4s' }} />
              MAPPING THE BUILDER&apos;S ROUTE
            </div>

            <svg viewBox="0 0 360 80" className="mx-auto w-full max-w-sm">
              <path
                d="M 12 62 C 85 15, 130 72, 195 32 S 290 60, 348 18"
                fill="none"
                stroke="rgba(244,235,204,0.16)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M 12 62 C 85 15, 130 72, 195 32 S 290 60, 348 18"
                fill="none"
                stroke="#FDDB32"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="420"
                strokeDashoffset={420 - (420 * loaderPct) / 100}
              />
            </svg>

            <div className="flex items-center justify-between font-mono text-xs text-[#F4EBCC]">
              <span>MILE 000 · LOCALHOST</span>
              <span className="text-lg font-black text-[#FDDB32]">{loaderPct}%</span>
              <span>MILE 2448 · SHIP PIER</span>
            </div>

            <button
              type="button"
              onClick={() => setLoaderDone(true)}
              className="font-mono text-[10px] text-[#B8AD92] underline hover:text-[#FDDB32]"
            >
              Skip intro →
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          TOP HIGHWAY HEADER BAR
         ===================================================================== */}
      <header className="sticky top-0 z-40 border-b border-[#F4EBCC]/15 bg-[#14110E]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#14110E] bg-[#FDDB32] font-display text-sm text-[#14110E] vibe-stamp-shadow">
              66
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base tracking-tight text-[#F4EBCC]">
                  VIBEROOM
                </span>
                <span className="hidden rounded bg-[#D94E34] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#F4EBCC] sm:inline">
                  EXPERIENCE THE BUILD
                </span>
              </div>
              <div className="hidden font-mono text-[9px] text-[#B8AD92] sm:block">
                {activeStop.mile} · {activeStop.title.toUpperCase()}
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-5 font-mono text-[11px] font-semibold text-[#B8AD92] md:flex">
            <a href="#route-map" className="hover:text-[#FDDB32]">
              3D Route Map
            </a>
            <a href="#chapters" className="hover:text-[#FDDB32]">
              5 Road Stops
            </a>
            <a href="#souvenirs" className="hover:text-[#FDDB32]">
              Keychains ({visitedIds.length}/5)
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-lg border border-[#F4EBCC]/25 bg-[#211B16] px-3.5 py-1.5 font-mono text-[11px] font-bold text-[#F4EBCC] hover:border-[#FDDB32]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="vibe-yellow-grad rounded-lg border-2 border-[#14110E] px-4 py-1.5 font-mono text-[11px] font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
            >
              Join Free
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          HERO HORIZON SECTION (SUN-BAKED CALIFORNIA HIGHWAY STORYTELLING)
         ===================================================================== */}
      <section
        ref={heroRef}
        className="relative flex min-h-[calc(100vh-3.5rem)] flex-col justify-between overflow-hidden border-b border-[#F4EBCC]/15"
      >
        {/* Warm Desert Highway Horizon Curtain — Slides & Fades on Scroll */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            opacity: Math.max(0.15, 1 - heroProgress * 1.1),
            transform: `translate3d(0, ${Math.round(-heroProgress * 46)}px, 0) scale(${(1 + heroProgress * 0.06).toFixed(3)})`,
          }}
        >
          <img
            src="/hero/late-night-builder.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-45 sepia-[.35]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(20,17,14,0.72) 0%, rgba(33,24,16,0.58) 48%, #14110E 100%)',
            }}
          />
          <div className="vibe-topo-lines absolute inset-0 opacity-75" />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            {/* Authentic Route 66 State Marker Badge */}
            <div className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#14110E] bg-[#F4EBCC] px-3.5 py-1.5 font-mono text-[11px] font-black text-[#14110E] vibe-stamp-yellow">
              <span className="rounded bg-[#D94E34] px-1.5 py-0.5 text-[9px] text-[#F4EBCC]">
                ROUTE VB · 01
              </span>
              <span>THE GOLDEN STATE OF SHIPPED APPS</span>
            </div>

            <h1 className="font-display text-4xl uppercase leading-[0.95] tracking-tight text-[#F4EBCC] drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-7xl">
              THE BUILDER&apos;S{' '}
              <span className="block text-[#FDDB32]">CENTENNIAL</span>{' '}
              <span className="font-serif-italic lowercase font-normal text-[#F4EBCC]">
                road to real users.
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#E3D8BA] sm:text-base">
              Leave lonely localhost behind. Cruise through <strong>five live stops</strong> — from our pre-share <strong>Secret Guard Pass</strong> and daily <strong>1–2 PM ET Vibe Bar</strong> to <strong>46 playable browser games</strong> — and collect honest feedback within 24 hours.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="vibe-yellow-grad inline-flex items-center gap-2 rounded-xl border-2 border-[#14110E] px-6 py-3.5 font-mono text-xs font-black uppercase vibe-stamp-shadow transition hover:-translate-y-0.5"
              >
                Hit the Road (Free)
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#route-map"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#F4EBCC]/30 bg-[#1B1612]/90 px-5 py-3.5 font-mono text-xs font-bold text-[#F4EBCC] backdrop-blur-sm hover:border-[#FDDB32]"
              >
                Explore 3D Highway Map
                <ArrowDown className="h-4 w-4 text-[#FDDB32]" />
              </a>
            </div>
          </div>

          {/* Right Framed Vintage Road-Trip Cinema Reel */}
          <div className="lg:col-span-5">
            <div className="vibe-paper-note vibe-tape-strip overflow-hidden rounded-2xl p-3 space-y-3">
              <div className="flex items-center justify-between font-mono text-[10px] font-black text-[#14110E]">
                <span>POSTCARD · VIBEROOM FILM</span>
                <span className="rounded bg-[#236B43] px-2 py-0.5 text-[#F4EBCC]">
                  {barSchedule.localStartFormatted} LOCAL BAR
                </span>
              </div>
              <div className="relative overflow-hidden rounded-xl border-2 border-[#14110E] bg-black">
                <video
                  src="/videos/stark-build.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-56 w-full object-cover sm:h-64"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-mono text-[10px] text-[#F4EBCC]">
                  <span>&ldquo;24h Human Feedback Target&rdquo;</span>
                  <span className="rounded bg-[#FDDB32] px-1.5 py-0.5 font-black text-[#14110E]">
                    LIVE REEL
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] font-bold text-[#473B2E]">
                <span>5 Interactive Stops Below</span>
                <span>0% Cash-Out · 100% Your IP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Route Mileage Progress Bar along bottom of Hero */}
        <div className="relative z-10 border-t border-[#F4EBCC]/15 bg-[#18130F]/95 px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 font-mono text-[11px]">
            <div className="flex items-center gap-2 text-[#FDDB32]">
              <Clock className="h-3.5 w-3.5" />
              <span>
                DAILY VIBE BAR ({barSchedule.usWindowFormatted}) →{' '}
                <strong className="text-[#F4EBCC]">
                  {barSchedule.localStartFormatted} – {barSchedule.localEndFormatted}
                </strong>{' '}
                ({barSchedule.isOpenNow ? 'OPEN NOW' : `OPENS IN ${barSchedule.countdownText}`})
              </span>
            </div>
            <div className="flex items-center gap-2">
              {ROUTE_STOPS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jumpToStop(s.id)}
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-bold transition ${
                    activeStopId === s.id
                      ? 'border-[#14110E] bg-[#FDDB32] text-[#14110E]'
                      : 'border-[#F4EBCC]/20 bg-[#211B16] text-[#B8AD92] hover:text-[#F4EBCC]'
                  }`}
                >
                  {s.shield}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          INTERACTIVE 3D ROUTE MAP + COLLECTIBLE SOUVENIR KEYCHAINS
         ===================================================================== */}
      <section id="route-map" className="vibe-kraft-board vibe-topo-lines border-b border-[#F4EBCC]/15 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded bg-[#D94E34] px-2.5 py-0.5 font-mono text-[10px] font-black text-[#F4EBCC]">
                INTERACTIVE 3D MAP · DRAG &amp; EXPLORE
              </span>
              <h2 className="mt-2 font-display text-3xl uppercase text-[#F4EBCC] sm:text-4xl">
                Cruise the Highway. Unlock Every Stop.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => jumpToStop(activeStop.id, true)}
              className="vibe-yellow-grad inline-flex items-center gap-2 rounded-xl border-2 border-[#14110E] px-4 py-2 font-mono text-xs font-black vibe-stamp-shadow"
            >
              <MapPin className="h-3.5 w-3.5" />
              Open {activeStop.title} Drawer
            </button>
          </div>

          <Route66TerrainMap
            stops={ROUTE_STOPS}
            activeStopId={activeStopId}
            visitedIds={visitedIds}
            onSelectStop={(id) => jumpToStop(id, true)}
          />

          {/* COLLECTIBLE SOUVENIR KEYCHAINS BAR */}
          <div id="souvenirs" className="rounded-2xl border-2 border-[#F4EBCC]/15 bg-[#18130F]/95 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5 font-black text-[#FDDB32]">
                <KeyRound className="h-3.5 w-3.5" />
                COLLECTABLE BUILDER KEYCHAINS ({visitedIds.length} / {ROUTE_STOPS.length} UNLOCKED)
              </span>
              <span className="text-[#B8AD92]">
                Scroll past stops or tap pins on the 3D map to collect all 5 souvenirs
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {ROUTE_STOPS.map((stop) => {
                const unlocked = visitedIds.includes(stop.id);
                const selected = activeStopId === stop.id;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => jumpToStop(stop.id, true)}
                    className={`flex items-center gap-2.5 rounded-xl border-2 p-2.5 text-left transition ${
                      selected
                        ? 'border-[#FDDB32] bg-[#282018]'
                        : unlocked
                          ? 'border-[#236B43] bg-[#19281D]'
                          : 'border-[#F4EBCC]/12 bg-[#14110E] opacity-65 hover:opacity-100'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 font-mono text-[10px] font-black ${
                        unlocked
                          ? 'border-[#14110E] bg-[#FDDB32] text-[#14110E]'
                          : 'border-[#F4EBCC]/20 bg-[#211B16] text-[#B8AD92]'
                      }`}
                    >
                      {unlocked ? <Check className="h-4 w-4" /> : stop.shield}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-mono text-[9px] text-[#FDDB32]">
                        {stop.mile}
                      </div>
                      <div className="truncate text-xs font-bold text-[#F4EBCC]">
                        {stop.souvenirName}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCROLL-DRIVEN EDITORIAL CHAPTERS (CURTAIN REVEAL + PULL-OUT DRAWERS)
         ===================================================================== */}
      <section id="chapters" className="vibe-cork-surface border-b border-[#F4EBCC]/15 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
          {ROUTE_STOPS.map((stop, idx) => {
            const isEven = idx % 2 === 0;
            const toneStyle =
              stop.cardTone === 'cream'
                ? 'vibe-paper-note'
                : stop.cardTone === 'terracotta'
                  ? 'border-2 border-[#14110E] bg-[#D94E34] text-[#F4EBCC] vibe-stamp-yellow'
                  : stop.cardTone === 'shield'
                    ? 'border-2 border-[#14110E] bg-[#236B43] text-[#F4EBCC] vibe-stamp-yellow'
                    : 'border-2 border-[#F4EBCC]/20 bg-[#18130F] text-[#F4EBCC] vibe-stamp-shadow';

            return (
              <article
                key={stop.id}
                ref={(el) => {
                  stopRefs.current[stop.id] = el;
                }}
                className={`animate-route-curtain grid items-center gap-7 rounded-2xl p-6 sm:p-8 lg:grid-cols-12 ${toneStyle}`}
              >
                {/* Video / Motion Billboard Column */}
                <div className={`${isEven ? 'lg:order-1' : 'lg:order-2'} lg:col-span-6`}>
                  <div className="relative overflow-hidden rounded-xl border-2 border-[#14110E] bg-black shadow-xl">
                    <video
                      src={stop.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="h-60 w-full object-cover sm:h-72"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />
                    <div className="absolute left-3 top-3 flex items-center gap-2 font-mono text-[10px] font-black">
                      <span className="rounded bg-[#FDDB32] px-2 py-0.5 text-[#14110E]">
                        {stop.mile}
                      </span>
                      <span className="rounded bg-[#14110E]/85 px-2 py-0.5 text-[#F4EBCC]">
                        {stop.region}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Magazine Editorial Story Column */}
                <div className={`${isEven ? 'lg:order-2' : 'lg:order-1'} lg:col-span-6 space-y-4`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-black uppercase">
                    <span className="rounded bg-[#14110E] px-2.5 py-1 text-[#FDDB32]">
                      {stop.factChip}
                    </span>
                    <span>SOUVENIR: {stop.souvenirName}</span>
                  </div>

                  <h3 className="font-display text-2xl uppercase leading-tight sm:text-3xl">
                    {stop.headline}
                  </h3>

                  <p className="text-sm leading-relaxed opacity-90">{stop.editorialCopy}</p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStopId(stop.id);
                        setVisitedIds((p) => (p.includes(stop.id) ? p : [...p, stop.id]));
                        setDrawerStop(stop);
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border-2 border-[#14110E] bg-[#FDDB32] px-4 py-2.5 font-mono text-xs font-black text-[#14110E] vibe-stamp-shadow transition hover:-translate-y-0.5"
                    >
                      Open Interactive Stop Drawer
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthModalOpen(true)}
                      className="rounded-xl border-2 border-current px-4 py-2.5 font-mono text-xs font-bold opacity-85 hover:opacity-100"
                    >
                      Enter Live Room
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          PULL-OUT STOP DETAIL DRAWER (ROUTE 66 SIGNATURE INTERACTION)
         ===================================================================== */}
      {drawerStop && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
          onClick={() => setDrawerStop(null)}
        >
          <aside
            className="animate-fade-up flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l-2 border-[#FDDB32]/40 bg-[#14110E] p-6 text-[#F4EBCC] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#F4EBCC]/15 pb-4">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] font-black text-[#FDDB32]">
                    <span>{drawerStop.mile}</span>
                    <span>·</span>
                    <span>{drawerStop.region}</span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl uppercase text-[#F4EBCC]">
                    {drawerStop.title}
                  </h3>
                  <p className="text-xs text-[#B8AD92]">{drawerStop.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerStop(null)}
                  className="rounded-lg border border-[#F4EBCC]/20 p-1.5 text-[#B8AD92] hover:text-white"
                  aria-label="Close stop drawer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Stop-Specific Interactive Toy Inside Drawer */}
              {drawerStop.drawerKind === 'scrub' && (
                <div className="space-y-3 rounded-2xl border-2 border-[#F4EBCC]/20 bg-[#1B1612] p-4">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#FDDB32]">
                      <Terminal className="h-3.5 w-3.5" /> LIVE SECRET SCRUBBER
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (sampleIdx + 1) % DIRTY_SECRET_SAMPLES.length;
                        setSampleIdx(next);
                        setSecretInput(DIRTY_SECRET_SAMPLES[next]!);
                      }}
                      className="inline-flex items-center gap-1 text-[#FDDB32] hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" /> Cycle Sample Key
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={secretInput}
                    onChange={(e) => setSecretInput(e.target.value)}
                    className="w-full rounded-xl border border-[#F4EBCC]/20 bg-[#14110E] p-2.5 font-mono text-[11px] text-[#F4EBCC]"
                  />
                  <div className="rounded-xl border border-[#236B43] bg-[#162319] p-3 font-mono text-[11px] text-[#F4EBCC]">
                    <div className="text-[10px] font-bold text-[#FDDB32]">
                      {scrubbed.findings.length} secret(s) auto-redacted:
                    </div>
                    <div className="mt-1 break-all">{scrubbed.redactedText}</div>
                  </div>
                </div>
              )}

              {drawerStop.drawerKind === 'arcade' && (
                <div className="space-y-3">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#FDDB32]">
                    46 Playable.sh Games Waiting Inside
                  </div>
                  {ARCADE_GALLERY.map((g) => (
                    <div
                      key={g.title}
                      className="flex items-center gap-3 rounded-xl border border-[#F4EBCC]/15 bg-[#1B1612] p-2.5"
                    >
                      <img
                        src={g.thumb}
                        alt={g.title}
                        className="h-14 w-24 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-black text-[#F4EBCC]">{g.title}</div>
                        <div className="font-mono text-[10px] text-[#B8AD92]">{g.maker}</div>
                      </div>
                      <span className="rounded bg-[#D94E34] px-2 py-0.5 font-mono text-[9px] font-bold text-[#F4EBCC]">
                        {g.genre}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {drawerStop.drawerKind === 'vibebar' && (
                <div className="vibe-paper-note rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between font-mono text-[10px] font-black">
                    <span>SAMPLE LIVE BAR WINDOW CARD</span>
                    <span className="rounded bg-[#236B43] px-2 py-0.5 text-[#F4EBCC]">
                      FINTECH SAAS
                    </span>
                  </div>
                  <div className="text-lg font-black">LedgerPulse · Invoice OCR</div>
                  <p className="text-xs">
                    <strong>Deployed:</strong> ledgerpulse.vercel.app ·{' '}
                    <strong>For:</strong> Solo founders &amp; boutique studios.
                  </p>
                  <div className="rounded-lg bg-[#14110E] p-2.5 font-mono text-[11px] text-[#FDDB32]">
                    Pair Table Match Ready · Next Bar: {barSchedule.localStartFormatted} ({barSchedule.localZoneName})
                  </div>
                </div>
              )}

              {(drawerStop.drawerKind === 'desk' || drawerStop.drawerKind === 'pier') && (
                <div className="space-y-3 rounded-2xl border border-[#F4EBCC]/15 bg-[#1B1612] p-4">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#FDDB32]">
                    Vote What Ships Next Along the Route
                  </div>
                  {pollVotes.map((pv) => {
                    const voted = votedIds.includes(pv.id);
                    return (
                      <button
                        key={pv.id}
                        type="button"
                        onClick={() => toggleVote(pv.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs ${
                          voted
                            ? 'border-[#FDDB32] bg-[#282018] text-white'
                            : 'border-[#F4EBCC]/12 bg-[#14110E] text-[#E3D8BA]'
                        }`}
                      >
                        <span>{pv.label}</span>
                        <span className="inline-flex items-center gap-1 rounded bg-[#FDDB32] px-2 py-0.5 font-mono text-[10px] font-black text-[#14110E]">
                          <ThumbsUp className="h-3 w-3" /> {pv.votes}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="rounded-xl border border-[#FDDB32]/30 bg-[#1B1612] p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Award className="h-5 w-5 text-[#FDDB32]" />
                  <div>
                    <div className="font-mono text-[10px] text-[#FDDB32]">SOUVENIR COLLECTED</div>
                    <div className="text-xs font-bold">{drawerStop.souvenirName}</div>
                  </div>
                </div>
                <span className="rounded bg-[#236B43] px-2 py-0.5 font-mono text-[10px] font-bold text-[#F4EBCC]">
                  UNLOCKED ✔
                </span>
              </div>
            </div>

            <div className="mt-6 flex gap-2.5 border-t border-[#F4EBCC]/15 pt-4">
              <button
                type="button"
                onClick={() => {
                  setDrawerStop(null);
                  setAuthModalOpen(true);
                }}
                className="vibe-yellow-grad flex-1 rounded-xl border-2 border-[#14110E] py-3 font-mono text-xs font-black uppercase vibe-stamp-shadow"
              >
                Enter VibeRoom Free →
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* =====================================================================
          RULES, SAFETY & FINAL CALL TO CRUISE
         ===================================================================== */}
      <section id="safety" className="vibe-kraft-board border-b border-[#F4EBCC]/15 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-3 text-xs">
            <div className="vibe-paper-note rounded-2xl p-5 space-y-1.5">
              <div className="font-mono text-[10px] font-black uppercase text-[#D94E34]">
                01 · FREE FOR BUILDERS
              </div>
              <p className="font-medium">
                Join free, list any app in the Daily Vibe Bar, play 46+ browser games, and enter weekly hackathons without paywalls.
              </p>
            </div>
            <div className="vibe-paper-note rounded-2xl p-5 space-y-1.5">
              <div className="font-mono text-[10px] font-black uppercase text-[#236B43]">
                02 · SANDBOXED &amp; SCRUBBED
              </div>
              <p className="font-medium">
                Coins unlock profile visibility only — zero purchases or cash-out. Keys &amp; tokens scrub before publish; apps run sandboxed.
              </p>
            </div>
            <div className="vibe-paper-note rounded-2xl p-5 space-y-1.5">
              <div className="font-mono text-[10px] font-black uppercase text-[#14110E]">
                03 · 18+ HUMANS &amp; 100% IP
              </div>
              <p className="font-medium">
                Accepted-friends DM only, instant block/report controls, and every maker keeps 100% ownership of their work.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
