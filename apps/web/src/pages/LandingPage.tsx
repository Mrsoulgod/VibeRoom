import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  Bus,
  Check,
  Clock,
  Compass,
  Flag,
  KeyRound,
  Map as MapIcon,
  MapPin,
  RefreshCw,
  Stethoscope,
  Terminal,
  ThumbsUp,
  X,
} from 'lucide-react';
import { scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { Footer } from '../components/Footer.js';
import { BubblyCoastline, BubblyRevealStage } from '../components/BubblyTransition.js';
import { Route66WebGLWorld, type WebGLStopMarker } from '../components/Route66WebGLWorld.js';
import {
  CODER_VEHICLES,
  CoderVanSprite,
  RoadsideStoryDiorama,
  type CoderVehicleId,
  type DioramaSceneKind,
} from '../components/CoderVanIllustration.js';
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';

interface BuilderRoadStop extends WebGLStopMarker {
  region: string;
  subtitle: string;
  builderName: string;
  builderRole: string;
  medicalProblem: string;
  headline: string;
  editorialCopy: string;
  coderLog: string;
  factChip: string;
  souvenirName: string;
  sceneKind: DioramaSceneKind;
  drawerKind: 'desk' | 'scrub' | 'vibebar' | 'arcade' | 'pier';
}

const ROUTE_STOPS: BuilderRoadStop[] = [
  {
    id: 'stop-maya',
    shield: '01',
    mile: 'MILE 000',
    t: 0.08,
    region: 'STOP 01 · RURAL TRIAGE CLINIC',
    title: 'Maya · TriageLens AI',
    builder: '@maya_med',
    builderName: 'Maya Patel',
    builderRole: 'Nursing Grad & Solo Builder · Claude Code',
    appName: 'TriageLens',
    medicalProblem: 'ER & rural clinic intake prioritization',
    subtitle: 'AI symptom triage built in 48 hours — waiting for its first clinical tester',
    headline: 'Maya built an ER triage web app in a weekend. Nobody tested it.',
    editorialCopy:
      'Maya prompted TriageLens in Claude Code to cut handwritten clinic intake delays by 42%. By Friday at 2 AM it was deployed live — yet zero clinicians had opened the link. Calling the VibeRoom Bus pulls Maya’s deploy straight onto the builder highway so peers test it inside 24 hours.',
    coderLog: 'next deploy triage-lens  ->  200 OK  ->  Bus Dispatched to Stop 01',
    factChip: 'MEDICAL AI · STOP 01',
    souvenirName: 'Triage Cross Tag #01',
    sceneKind: 'triage',
    drawerKind: 'desk',
  },
  {
    id: 'stop-devon',
    shield: '02',
    mile: 'MILE 490',
    t: 0.26,
    region: 'STOP 02 · MOJAVE .ENV CHECKPOINT',
    title: 'Devon · PostureSync PT',
    builder: '@devon_pt',
    builderName: 'Devon Brooks',
    builderRole: 'Physio Dev · Cursor + WebRTC',
    appName: 'PostureSync',
    medicalProblem: 'Home physical therapy knee & spine angle tracking',
    subtitle: 'Real-time joint tracking scrubbed clean of patient & API keys',
    headline: 'Show your live medical prototype without leaking a single API key.',
    editorialCopy:
      'Devon’s WebRTC posture tracker helps post-op patients exercise safely at home. Before demoing to strangers on screen share, the Mojave Checkpoint scrubs his pasted OpenAI keys, Supabase service tokens, and test patient payloads automatically.',
    coderLog: 'scrubSecrets(stream)  ->  OPENAI_KEY & PHI tokens redacted',
    factChip: '.ENV & PHI GUARD · STOP 02',
    souvenirName: 'Zero-Leak Keytag #02',
    sceneKind: 'hipaa',
    drawerKind: 'scrub',
  },
  {
    id: 'stop-elena',
    shield: '03',
    mile: 'MILE 980',
    t: 0.44,
    region: 'STOP 03 · DAILY VIBE BAR DINER',
    title: 'Elena · PulseBeat ECG',
    builder: '@elena_dx',
    builderName: 'Dr. Elena Vance',
    builderRole: 'Cardiology Resident · Lovable + TS',
    appName: 'PulseBeat',
    medicalProblem: 'Interactive 12-lead ECG arrhythmia simulator',
    subtitle: 'Live 1–2 PM ET builder hour · 20-minute 1v1 screen-share critiques',
    headline: 'Everyone pulls into the Vibe Diner for one packed hour every day.',
    editorialCopy:
      'Open daily 1:00–2:00 PM ET (converted automatically to your local timezone), the Bus parks at The Daily Vibe Diner. Elena shares her live PulseBeat URL, features, and target med-student audience — pairing 1-on-1 to catch mobile pinch-zoom bugs live.',
    coderLog: 'VIBE_BAR_DAILY=13:00 ET  ->  1v1 Screen Share + Instant Bug Fix',
    factChip: 'DAILY VIBE BAR · STOP 03',
    souvenirName: 'Diner ECG Token #03',
    sceneKind: 'ecg',
    drawerKind: 'vibebar',
  },
  {
    id: 'stop-tariq',
    shield: '04',
    mile: 'MILE 1480',
    t: 0.62,
    region: 'STOP 04 · SPOTLIGHT GARAGE',
    title: 'Tariq · DoseClock Rx',
    builder: '@tariq_rx',
    builderName: 'Tariq Hassan',
    builderRole: 'Pharmacist Builder · Antigravity',
    appName: 'DoseClock',
    medicalProblem: 'Elderly multi-pill schedule & interaction alerts',
    subtitle: 'Review 2 apps first to lift your build to Spotlight #1',
    headline: 'Give two honest reviews to boost your health app onto the top feed.',
    editorialCopy:
      'Caregivers struggle tracking 6+ daily prescriptions. Tariq critiques two fellow builders’ apps first via the Give-Before-You-Get rule, leveling up his Karma to pin DoseClock atop Homepage Showcase and earn 18 real UX suggestions before dinner.',
    coderLog: 'reviews_given = 2  ->  DoseClock promoted to Top Showcase',
    factChip: 'GIVE BEFORE YOU GET · STOP 04',
    souvenirName: 'DoseClock Badge #04',
    sceneKind: 'dose',
    drawerKind: 'desk',
  },
  {
    id: 'stop-priya',
    shield: '05',
    mile: 'MILE 1960',
    t: 0.8,
    region: 'STOP 05 · PLAYABLE DRIVE-IN',
    title: 'Priya · NeuroTap Rehab',
    builder: '@priya_rehab',
    builderName: 'Priya Nair',
    builderRole: 'OT Game Maker · Three.js',
    appName: 'NeuroTap',
    medicalProblem: 'Stroke hand-coordination rehab disguised as browser games',
    subtitle: '30-second instant playtest + 46 live Playable.sh indie games',
    headline: 'Try a live rehab game or indie web build in 30 seconds — zero friction.',
    editorialCopy:
      'At the Drive-In Station, builders jump straight into NeuroTap finger-reflex drills alongside 46 curated Playable.sh web games right inside VibeRoom Arcade. Test in 30 seconds, react in one tap, or remix with full maker credit.',
    coderLog: 'sandbox="allow-scripts"  ->  46 live browser builds instant-play',
    factChip: 'PLAYABLE LAB · STOP 05',
    souvenirName: 'Drive-In Pass #05',
    sceneKind: 'rehab',
    drawerKind: 'arcade',
  },
  {
    id: 'stop-pier',
    shield: 'END',
    mile: 'MILE 2448',
    t: 0.96,
    region: 'STOP 06 · SHIP PIER TERMINUS',
    title: 'Ship Pier · 5-Coder Squad',
    builder: '@squad_66',
    builderName: 'Full Builder Convoy',
    builderRole: '5-Person Accountability Squad',
    appName: 'Ship Pier',
    medicalProblem: 'From lone prototype to shipped product with real weekly users',
    subtitle: 'Weekly theme hackathons, 5-builder squads & 100% owner IP',
    headline: 'The Bus reaches Ship Pier — five builders, weekly shipping, 100% your IP.',
    editorialCopy:
      'At Mile 2448, Maya, Devon, Elena, Tariq, and Priya park side-by-side at Ship Pier. Keep weekly shipping streaks inside 5-builder squads, compete in free hackathons, and retain 100% ownership of every product shipped.',
    coderLog: 'route_complete=2448mi  ->  squad_streak=active  ->  owner_ip=100%',
    factChip: 'SHIP PIER FINALE · STOP 06',
    souvenirName: 'Ship Pier Emblem #06',
    sceneKind: 'pier',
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
  `PATIENT_DEMO_TOKEN=pt_live_842910x\nOPENAI_API_KEY=${['sk', 'proj', '94kL0pQz81mVnX2rT7yWAbC'].join('-')}`,
  `STRIPE_SECRET_KEY=${['sk', 'live', '51N9xYzAbC1234567890DemoKey'].join('_')}\nDATABASE_URL=postgres://admin:s3cr3tPass!@db.clinic.co/app`,
  `GITHUB_TOKEN=${['ghp', 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8'].join('_')}\nSUPABASE_SERVICE_ROLE=demo-secret-token-991`,
];

const ROADMAP_POLL = [
  { id: 'r-1', label: 'Hospital & Clinic Tester Matchmaking Tag in Vibe Bar', votes: 54 },
  { id: 'r-2', label: '30-Second Interactive Preview Embeds in Feed', votes: 43 },
  { id: 'r-3', label: '5-Builder Weekly Medical & SaaS Demo Stream', votes: 37 },
];

export function LandingPage() {
  const { setAuthModalOpen } = useAuth();
  const stopRefs = useRef<Record<string, HTMLElement | null>>({});

  // Topographic Bus Loader Intro (0 -> 100%)
  const [loaderPct, setLoaderPct] = useState(0);
  const [loaderDone, setLoaderDone] = useState(false);

  // Selected Vehicle + Active Builder Stop + Souvenirs + Scroll Progress
  const [vehicleId, setVehicleId] = useState<CoderVehicleId>('camper');
  const [activeStopId, setActiveStopId] = useState<string>(ROUTE_STOPS[0]!.id);
  const [visitedIds, setVisitedIds] = useState<string[]>([ROUTE_STOPS[0]!.id]);
  const [drawerStop, setDrawerStop] = useState<BuilderRoadStop | null>(null);
  const [scrollRatio, setScrollRatio] = useState(0);

  // Live Vibe Bar Clock
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const barSchedule = getVibeBarSchedule(now);

  // Drawer interactive state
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
    }, 30);
    return () => window.clearInterval(timer);
  }, []);

  // Track vertical scroll to drive the Winding Road Bus + highlight active builder
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        setScrollRatio(Math.max(0, Math.min(1, window.scrollY / maxScroll)));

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
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const callBusToStop = (stopId: string, openDrawer = false) => {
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

  const activeIdx = Math.max(
    0,
    ROUTE_STOPS.findIndex((s) => s.id === activeStopId)
  );
  const activeStop = ROUTE_STOPS[activeIdx] ?? ROUTE_STOPS[0]!;
  const nextStop = ROUTE_STOPS[(activeIdx + 1) % ROUTE_STOPS.length]!;
  const currentMiles = Math.round(scrollRatio * 2448);

  const toggleVote = (id: string) => {
    const exists = votedIds.includes(id);
    setVotedIds((prev) => (exists ? prev.filter((x) => x !== id) : [...prev, id]));
    setPollVotes((prev) =>
      prev.map((p) => (p.id === id ? { ...p, votes: p.votes + (exists ? -1 : 1) } : p))
    );
  };

  return (
    <div className="min-h-screen bg-[#0A0D0B] text-[#EFF6EA]">
      {/* =====================================================================
          BUBBLY INTRO LOADER CURTAIN (0 -> 100% WITH LIGHT GREEN BUS)
         ===================================================================== */}
      {!loaderDone && (
        <div
          className="vibe-route-sage fixed inset-0 z-50 flex flex-col items-center justify-center px-6 transition-transform duration-700 ease-out"
          style={{
            transform: loaderPct >= 100 ? 'translateY(-100%)' : 'translateY(0)',
          }}
        >
          <div className="w-full max-w-md space-y-4 text-center">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#0A0D0B] px-4 py-1.5 font-mono text-[10px] font-black text-[#95DF75]">
              <Compass className="h-3.5 w-3.5 animate-spin text-[#FAE03C]" style={{ animationDuration: '4s' }} />
              BOARDING THE VIBEROOM BUILDER BUS
            </div>

            <div className="relative mx-auto w-full max-w-sm pt-2">
              <div
                className="transition-all duration-100"
                style={{ marginLeft: `calc(${Math.max(4, Math.min(76, loaderPct * 0.76))}%)` }}
              >
                <CoderVanSprite vehicleId={vehicleId} driving className="h-12 w-22" />
              </div>
              <svg viewBox="0 0 360 32" className="mx-auto w-full">
                <path
                  d="M 12 18 C 90 4, 150 28, 225 14 S 300 26, 348 12"
                  fill="none"
                  stroke="rgba(10,13,11,0.22)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M 12 18 C 90 4, 150 28, 225 14 S 300 26, 348 12"
                  fill="none"
                  stroke="#FAE03C"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray="420"
                  strokeDashoffset={420 - (420 * loaderPct) / 100}
                />
              </svg>
            </div>

            <div className="flex items-center justify-between font-mono text-xs font-black text-[#0A0D0B]">
              <span>STOP 01 · MAYA</span>
              <span className="rounded-full bg-[#FAE03C] px-3.5 py-0.5 text-lg text-[#0A0D0B]">
                {loaderPct}%
              </span>
              <span>SHIP PIER</span>
            </div>

            <button
              type="button"
              onClick={() => setLoaderDone(true)}
              className="font-mono text-[11px] font-bold text-[#0A0D0B] underline"
            >
              Skip intro →
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          SEGMENTED ROUTE 66 EDITORIAL HEADER + CALL BUS TELEMETRY STRIP
         ===================================================================== */}
      <header className="sticky top-0 z-40 border-b border-[#0A0D0B]/15 bg-[#EFF6EA]/95 text-[#0A0D0B] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1600px] items-stretch justify-between divide-x divide-[#0A0D0B]/15">
          {/* Left Lockup */}
          <div className="flex items-center gap-3 px-4 sm:px-6">
            <span className="rounded-md bg-[#0A0D0B] px-2.5 py-1 font-mono text-[10px] font-black text-[#95DF75]">
              ↗ VibeRoom
            </span>
            <span className="hidden font-display text-xs tracking-tight text-[#0A0D0B] underline decoration-[#95DF75] decoration-4 underline-offset-4 sm:inline">
              Web Coder Tour
            </span>
          </div>

          {/* Center Route Badge */}
          <div className="hidden flex-1 items-center justify-center gap-2 px-4 md:flex">
            <span className="font-display text-sm text-[#0A0D0B]">6</span>
            <span className="font-serif-italic text-xl text-[#1B4D28]">Builders</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#0A0D0B] bg-[#95DF75] font-display text-xs text-[#0A0D0B]">
              66
            </span>
            <span className="font-display text-sm text-[#0A0D0B]">Medical &amp; Web</span>
            <span className="font-serif-italic text-xl text-[#1B4D28]">Stories</span>
          </div>

          {/* Right Compartments */}
          <div className="flex items-stretch divide-x divide-[#0A0D0B]/15">
            <button
              type="button"
              onClick={() => callBusToStop(nextStop.id, false)}
              className="hidden items-center gap-1.5 bg-[#95DF75]/45 px-4 font-mono text-[10px] font-black uppercase text-[#0A0D0B] transition hover:bg-[#95DF75] sm:inline-flex"
            >
              <Bus className="h-3.5 w-3.5" />
              CALL BUS -&gt; {nextStop.shield}
            </button>
            <a
              href="#explore-3d"
              className="hidden items-center gap-1.5 px-4 font-mono text-[10px] font-bold uppercase text-[#0A0D0B] hover:bg-[#95DF75]/25 sm:inline-flex"
            >
              <MapIcon className="h-3.5 w-3.5" />
              3D HIGHWAY
            </a>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-4 font-mono text-[10px] font-black uppercase text-[#0A0D0B] hover:bg-[#95DF75]/25"
            >
              SIGN IN
            </button>
            <a
              href="#keychains"
              className="flex items-center gap-3 bg-[#FAE03C] px-4 font-mono text-[10px] font-black uppercase leading-tight text-[#0A0D0B] transition hover:bg-[#fde96b] sm:px-5"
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

        {/* Sticky Moving Highway Bus Strip Synced to Scroll */}
        <div className="border-t border-[#0A0D0B]/10 bg-[#0A0D0B] px-4 py-1.5 text-[#EFF6EA] sm:px-6">
          <div className="mx-auto flex max-w-[1520px] items-center gap-3">
            <span className="hidden shrink-0 font-mono text-[10px] font-black text-[#95DF75] sm:inline">
              MILE {String(currentMiles).padStart(4, '0')} / 2448
            </span>

            <div className="relative h-6 flex-1 rounded-full bg-[#161E18] px-3">
              <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FAE03C]/70" />
              {/* Mini clickable stop dots */}
              {ROUTE_STOPS.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => callBusToStop(st.id, false)}
                  title={`${st.shield}: ${st.builderName} — ${st.appName}`}
                  style={{ left: `${8 + idx * 17}%` }}
                  className={`absolute top-1/2 z-10 h-2.5 w-2.5 -translate-y-1/2 rounded-full transition ${
                    st.id === activeStopId
                      ? 'scale-125 bg-[#FAE03C] ring-4 ring-[#95DF75]/45'
                      : 'bg-[#95DF75]/65 hover:bg-[#FAE03C]'
                  }`}
                />
              ))}
              <div
                className="pointer-events-none absolute top-1/2 z-20 -translate-y-1/2 transition-all duration-150 ease-out"
                style={{ left: `calc(${Math.max(1, Math.min(91, scrollRatio * 91))}%)` }}
              >
                <CoderVanSprite
                  vehicleId={vehicleId}
                  driving={scrollRatio > 0.01 && scrollRatio < 0.99}
                  headlights={false}
                  className="h-6 w-11"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => callBusToStop(activeStop.id, true)}
              className="shrink-0 rounded-full bg-[#FAE03C] px-3 py-0.5 font-mono text-[9px] font-black text-[#0A0D0B]"
            >
              AT {activeStop.appName.toUpperCase()} · {activeStop.builder}
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          BAND 1: LIGHT GREEN TOPOGRAPHIC HERO + LIVE WEBGL 3D BUS HIGHWAY
         ===================================================================== */}
      <section className="vibe-route-sage relative overflow-hidden pb-10 pt-10 sm:pb-14 sm:pt-14">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Open Floating Editorial Hero Copy (Zero boxy rectangles!) */}
            <div className="space-y-5 lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#0A0D0B] px-3.5 py-1 font-mono text-[10px] font-black uppercase tracking-wider text-[#95DF75]">
                <Stethoscope className="h-3.5 w-3.5 text-[#FAE03C]" />
                <span>BUS PICKING UP 6 MEDICAL &amp; WEB BUILDERS</span>
              </div>

              <div className="font-display text-5xl uppercase tracking-tight text-[#0A0D0B] sm:text-6xl">
                2,448 MILES
              </div>

              <h1 className="font-display text-2xl uppercase leading-[1.08] text-[#0A0D0B] sm:text-4xl">
                ONE CODER BUS. SIX REAL BUILDS.{' '}
                <span className="inline-block rounded-lg bg-[#FAE03C] px-2.5 py-0.5 text-[#0A0D0B]">
                  REAL USERS TODAY.
                </span>
              </h1>

              <p className="text-sm font-medium leading-relaxed text-[#0A0D0B]/90 sm:text-base">
                Watch our Light-Green Camper Bus travel person-to-person down the highway — from{' '}
                <strong>Maya&apos;s rural ER triage app</strong> and <strong>Elena&apos;s 12-lead ECG sandbox</strong> to{' '}
                <strong>Priya&apos;s stroke rehab games</strong> — picking up testers in The Daily Vibe Bar (
                {barSchedule.localStartFormatted}–{barSchedule.localEndFormatted} local).
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => callBusToStop(ROUTE_STOPS[0]!.id, false)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0A0D0B] px-6 py-3.5 font-mono text-xs font-black uppercase text-[#FAE03C] shadow-xl transition hover:-translate-y-0.5"
                >
                  <Bus className="h-4 w-4 text-[#95DF75]" />
                  Follow Bus From Stop 01
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FAE03C] px-6 py-3.5 font-mono text-xs font-black uppercase text-[#0A0D0B] shadow-lg transition hover:-translate-y-0.5"
                >
                  Park Your App Free
                </button>
              </div>

              {/* Quick Vehicle Selector Pills (frameless pill row) */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="font-mono text-[10px] font-black uppercase text-[#0A0D0B]/80">
                  Rig:
                </span>
                {CODER_VEHICLES.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVehicleId(v.id)}
                    className={`rounded-full px-3 py-1 font-mono text-[10px] font-black transition ${
                      vehicleId === v.id
                        ? 'bg-[#0A0D0B] text-[#FAE03C]'
                        : 'bg-[#EFF6EA]/75 text-[#0A0D0B] hover:bg-[#FAE03C]'
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Right 7 Columns: REAL Three.js WebGL 3D Winding Highway + Moving Camper Bus */}
            <div className="lg:col-span-7">
              <Route66WebGLWorld
                stops={ROUTE_STOPS}
                activeStopId={activeStopId}
                visitedIds={visitedIds}
                vehicleId={vehicleId}
                heightClassName="h-[380px] sm:h-[460px]"
                autoDrive={false}
                onSelectStop={(id) => callBusToStop(id, false)}
              />
            </div>
          </div>

          {/* Open Quick Jump Strip Between All 6 Builders */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {ROUTE_STOPS.map((s) => {
              const active = s.id === activeStopId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => callBusToStop(s.id, false)}
                  className={`flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-[10px] font-black transition ${
                    active
                      ? 'bg-[#0A0D0B] text-[#FAE03C] shadow-lg'
                      : 'bg-[#EFF6EA]/80 text-[#0A0D0B] hover:bg-[#FAE03C]'
                  }`}
                >
                  <span className="rounded-full bg-[#95DF75] px-1.5 py-0.5 text-[9px] text-[#0A0D0B]">
                    {s.shield}
                  </span>
                  <span>{s.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          BUBBLY GOOEY METABALL TRANSITION #1: LIGHT GREEN -> JET BLACK
         ===================================================================== */}
      <BubblyCoastline topColor="#95DF75" bottomColor="#0A0D0B" />

      {/* =====================================================================
          BAND 2: JET BLACK + WINDING CENTRAL ROAD SPINE — 6 BUILDER STOPS
         ===================================================================== */}
      <section id="roadside-stories" className="vibe-kraft-board relative pb-20 pt-4 text-[#EFF6EA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Expedia-style Editorial Header */}
          <div className="mb-16 space-y-2 text-center">
            <div className="font-serif-italic text-3xl text-[#95DF75] sm:text-4xl">
              Follow the Bus
            </div>
            <div className="font-mono text-xs font-black uppercase tracking-[0.24em] text-[#FAE03C]">
              SIX BUILDERS SOLVING REAL MEDICAL &amp; SOFTWARE PROBLEMS
            </div>
            <h2 className="font-display text-4xl uppercase tracking-tight text-[#EFF6EA] sm:text-6xl lg:text-7xl">
              ROADSIDE STORIES
            </h2>
          </div>

          {/* Winding Road Wrapper: Continuous Dashed Yellow Center Spine Connecting Stop 1 -> 6 */}
          <div className="relative">
            {/* Winding Vertical Highway Line Down the Spine on Desktop */}
            <svg
              viewBox="0 0 120 1200"
              preserveAspectRatio="none"
              className="pointer-events-none absolute left-1/2 top-0 hidden h-full w-28 -translate-x-1/2 lg:block"
              aria-hidden="true"
            >
              <path
                d="M60,0 C110,120 10,240 60,360 C110,480 10,600 60,720 C110,840 10,960 60,1080 C90,1140 60,1200 60,1200"
                fill="none"
                stroke="#18221A"
                strokeWidth="26"
                strokeLinecap="round"
              />
              <path
                d="M60,0 C110,120 10,240 60,360 C110,480 10,600 60,720 C110,840 10,960 60,1080 C90,1140 60,1200 60,1200"
                fill="none"
                stroke="#95DF75"
                strokeOpacity="0.45"
                strokeWidth="28"
                strokeDasharray="2 30"
              />
              <path
                d="M60,0 C110,120 10,240 60,360 C110,480 10,600 60,720 C110,840 10,960 60,1080 C90,1140 60,1200 60,1200"
                fill="none"
                stroke="#FAE03C"
                strokeWidth="4"
                strokeDasharray="16 14"
              />
            </svg>

            <div className="space-y-24">
              {ROUTE_STOPS.map((stop, idx) => {
                const isEven = idx % 2 === 0;
                const isBusHere = stop.id === activeStopId;
                const unlocked = visitedIds.includes(stop.id);

                return (
                  <article
                    key={stop.id}
                    ref={(el) => {
                      stopRefs.current[stop.id] = el;
                    }}
                    className="relative grid items-center gap-10 lg:grid-cols-12"
                  >
                    {/* Center Road Shield Marker (Bus Parks Right Beside Active Builder!) */}
                    <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 lg:flex">
                      {isBusHere && (
                        <div className="pointer-events-auto flex flex-col items-center gap-1 animate-pop-in">
                          <CoderVanSprite vehicleId={vehicleId} driving className="h-10 w-20 drop-shadow-[0_6px_14px_rgba(250,224,60,0.45)]" />
                          <div className="rounded-full bg-[#FAE03C] px-2.5 py-0.5 font-mono text-[9px] font-black text-[#0A0D0B] shadow-lg">
                            BUS PARKED HERE
                          </div>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => callBusToStop(stop.id, true)}
                        className={`pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border-2 font-mono text-xs font-black shadow-xl transition ${
                          isBusHere
                            ? 'scale-125 border-[#0A0D0B] bg-[#FAE03C] text-[#0A0D0B]'
                            : 'border-[#95DF75] bg-[#0A0D0B] text-[#95DF75] hover:bg-[#95DF75] hover:text-[#0A0D0B]'
                        }`}
                      >
                        {stop.shield}
                      </button>
                    </div>

                    {/* Side A: BUBBLY-REVEALED ORGANIC PORTAL (NO SQUARE BORDERS!) */}
                    <div className={`${isEven ? 'lg:order-1 lg:pr-10' : 'lg:order-2 lg:pl-10'} lg:col-span-6`}>
                      <BubblyRevealStage>
                        <RoadsideStoryDiorama
                          kind={stop.sceneKind}
                          mile={stop.mile}
                          builderHandle={stop.builder}
                          appName={stop.appName}
                          vehicleId={vehicleId}
                        />
                      </BubblyRevealStage>
                    </div>

                    {/* Side B: OPEN EDITORIAL STORY COPY DIRECTLY ON TEXTURED BLACK CANVAS */}
                    <div
                      className={`${isEven ? 'lg:order-2 lg:pl-12' : 'lg:order-1 lg:pr-12'} space-y-4 lg:col-span-6`}
                    >
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase">
                        <span className="rounded-full bg-[#95DF75] px-3 py-1 text-[#0A0D0B]">
                          {stop.factChip}
                        </span>
                        <span className="rounded-full bg-[#161E18] px-3 py-1 text-[#FAE03C]">
                          {stop.mile}
                        </span>
                        {unlocked && (
                          <span className="rounded-full bg-[#FAE03C] px-2.5 py-1 text-[#0A0D0B]">
                            ✔ {stop.souvenirName}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 text-xs font-bold text-[#95DF75]">
                        <Activity className="h-4 w-4 text-[#FAE03C]" />
                        <span>
                          {stop.builderName} ({stop.builder}) ·{' '}
                          <span className="text-[#EFF6EA]">{stop.medicalProblem}</span>
                        </span>
                      </div>

                      <h3 className="font-display text-2xl uppercase leading-tight text-[#EFF6EA] sm:text-4xl">
                        {stop.headline}
                      </h3>

                      <p className="text-sm leading-relaxed text-[#A9BCA7]">{stop.editorialCopy}</p>

                      <div className="inline-block rounded-full bg-[#161E18] px-4 py-1.5 font-mono text-[11px] text-[#95DF75]">
                        <span className="text-[#FAE03C]">$ </span>
                        {stop.coderLog}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => callBusToStop(stop.id, true)}
                          className="inline-flex items-center gap-2 rounded-full bg-[#FAE03C] px-5 py-2.5 font-mono text-xs font-black uppercase text-[#0A0D0B] transition hover:scale-[1.03]"
                        >
                          <Bus className="h-3.5 w-3.5" />
                          {isBusHere ? `Open ${stop.appName} Drawer` : `Call Bus to ${stop.builderName.split(' ')[0]}`}
                        </button>
                        <button
                          type="button"
                          onClick={() => setAuthModalOpen(true)}
                          className="rounded-full bg-[#95DF75]/15 px-5 py-2.5 font-mono text-xs font-bold uppercase text-[#95DF75] transition hover:bg-[#95DF75] hover:text-[#0A0D0B]"
                        >
                          Join Build Session →
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BUBBLY GOOEY METABALL TRANSITION #2: JET BLACK -> PALE MINT CREAM
         ===================================================================== */}
      <BubblyCoastline topColor="#0A0D0B" bottomColor="#EFF6EA" flip />

      {/* =====================================================================
          BAND 3: PALE MINT CREAM — 3D ROUTE EXPLORER + KEYCHAINS + HONEST RULES
         ===================================================================== */}
      <section id="explore-3d" className="vibe-route-cream pb-16 pt-4 text-[#0A0D0B]">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-[#0A0D0B] px-3 py-1 font-mono text-[10px] font-black text-[#95DF75]">
                LIVE THREE.JS WEBGL HIGHWAY · DRAG &amp; CALL BUS
              </span>
              <h2 className="mt-2 font-display text-3xl uppercase text-[#0A0D0B] sm:text-5xl">
                Drive Person-to-Person in 3D.
              </h2>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs font-black text-[#0A0D0B]">
              <Clock className="h-4 w-4 text-[#1B4D28]" />
              <span>
                Next Vibe Bar: {barSchedule.localStartFormatted} ({barSchedule.localZoneName})
              </span>
            </div>
          </div>

          <Route66WebGLWorld
            stops={ROUTE_STOPS}
            activeStopId={activeStopId}
            visitedIds={visitedIds}
            vehicleId={vehicleId}
            heightClassName="h-[420px] sm:h-[500px]"
            autoDrive
            onSelectStop={(id) => callBusToStop(id, true)}
          />

          {/* Collectible Keychains Keepsake Row */}
          <div id="keychains" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5 font-black text-[#0A0D0B]">
                <KeyRound className="h-3.5 w-3.5 text-[#1B4D28]" />
                COLLECT ALL 6 BUILDER KEY CHAINS ({visitedIds.length} / {ROUTE_STOPS.length} UNLOCKED)
              </span>
              <span className="text-[#1B4D28]">Tap any keychain to call the Bus straight to that builder</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              {ROUTE_STOPS.map((stop) => {
                const unlocked = visitedIds.includes(stop.id);
                const selected = activeStopId === stop.id;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => callBusToStop(stop.id, true)}
                    className={`flex items-center gap-3 rounded-2xl p-3 text-left transition ${
                      selected
                        ? 'bg-[#0A0D0B] text-[#FAE03C] shadow-xl'
                        : unlocked
                          ? 'bg-[#95DF75] text-[#0A0D0B]'
                          : 'bg-[#0A0D0B]/10 text-[#0A0D0B] hover:bg-[#FAE03C]'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-black ${
                        unlocked
                          ? 'bg-[#FAE03C] text-[#0A0D0B]'
                          : 'bg-[#0A0D0B] text-[#95DF75]'
                      }`}
                    >
                      {unlocked ? <Check className="h-4 w-4" /> : stop.shield}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-mono text-[9px] opacity-80">{stop.appName}</div>
                      <div className="truncate text-xs font-black">{stop.souvenirName}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Honest Principles (Floating Notes — no heavy dark frames) */}
          <div id="safety" className="grid gap-6 text-xs md:grid-cols-3">
            <div className="rounded-3xl bg-[#95DF75]/45 p-6 space-y-2">
              <div className="font-mono text-[10px] font-black uppercase text-[#0A0D0B]">
                01 · FREE FOR MEDICAL &amp; WEB CODERS
              </div>
              <p className="text-sm font-medium text-[#0A0D0B]">
                Showcase clinical AI tools, SaaS utilities, or browser games in The Daily Vibe Bar with zero paywalls.
              </p>
            </div>
            <div className="rounded-3xl bg-[#FAE03C]/55 p-6 space-y-2">
              <div className="font-mono text-[10px] font-black uppercase text-[#0A0D0B]">
                02 · .ENV &amp; SANDBOX GUARD
              </div>
              <p className="text-sm font-medium text-[#0A0D0B]">
                Secrets scrub automatically before share; embedded apps &amp; games run isolated in sandboxed iframes.
              </p>
            </div>
            <div className="rounded-3xl bg-[#0A0D0B] p-6 space-y-2 text-[#EFF6EA]">
              <div className="font-mono text-[10px] font-black uppercase text-[#95DF75]">
                03 · 18+ HUMANS &amp; 100% YOUR IP
              </div>
              <p className="text-sm font-medium text-[#EFF6EA]/90">
                Give 2 honest reviews to unlock Spotlight. Builders keep 100% ownership of everything shipped.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          FLOATING BOTTOM-RIGHT "EXPLORE IN 3D" STADIUM PILL
         ===================================================================== */}
      <a
        href="#explore-3d"
        className="fixed bottom-4 right-4 z-40 hidden items-center gap-2 rounded-full bg-[#0A0D0B] p-1.5 pr-2 shadow-2xl transition hover:-translate-y-0.5 sm:inline-flex"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#95DF75] text-[#0A0D0B]">
          <Compass className="h-4 w-4" />
        </span>
        <span className="rounded-full bg-[#FAE03C] px-3 py-1.5 font-mono text-[10px] font-black uppercase text-[#0A0D0B]">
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
            className="animate-fade-up flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l-2 border-[#95DF75] bg-[#0A0D0B] p-6 text-[#EFF6EA] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#95DF75]/20 pb-4">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] font-black text-[#95DF75]">
                    <span>{drawerStop.mile}</span>
                    <span>·</span>
                    <span>{drawerStop.builder}</span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl uppercase text-[#EFF6EA]">
                    {drawerStop.appName} — {drawerStop.builderName}
                  </h3>
                  <p className="text-xs text-[#A9BCA7]">{drawerStop.medicalProblem}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerStop(null)}
                  className="rounded-full bg-[#161E18] p-2 text-[#EFF6EA] hover:bg-[#95DF75] hover:text-[#0A0D0B]"
                  aria-label="Close stop drawer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {drawerStop.drawerKind === 'scrub' && (
                <div className="space-y-3 rounded-2xl bg-[#161E18] p-4">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#FAE03C]">
                      <Terminal className="h-3.5 w-3.5" /> LIVE SECRET &amp; PHI SCRUBBER
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (sampleIdx + 1) % DIRTY_SECRET_SAMPLES.length;
                        setSampleIdx(next);
                        setSecretInput(DIRTY_SECRET_SAMPLES[next]!);
                      }}
                      className="inline-flex items-center gap-1 text-[#95DF75] hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" /> Cycle Sample Key
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={secretInput}
                    onChange={(e) => setSecretInput(e.target.value)}
                    className="w-full rounded-xl border border-[#95DF75]/25 bg-[#0A0D0B] p-2.5 font-mono text-[11px] text-[#EFF6EA]"
                  />
                  <div className="rounded-xl bg-[#0A0D0B] p-3 font-mono text-[11px]">
                    <div className="text-[10px] font-bold text-[#FAE03C]">
                      {scrubbed.findings.length} secret(s) auto-redacted:
                    </div>
                    <div className="mt-1 break-all text-[#95DF75]">{scrubbed.redactedText}</div>
                  </div>
                </div>
              )}

              {drawerStop.drawerKind === 'arcade' && (
                <div className="space-y-3">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#95DF75]">
                    NeuroTap Rehab + 46 Playable.sh Builds Inside
                  </div>
                  {ARCADE_GALLERY.map((g) => (
                    <div
                      key={g.title}
                      className="flex items-center gap-3 rounded-2xl bg-[#161E18] p-2.5"
                    >
                      <img
                        src={g.thumb}
                        alt={g.title}
                        className="h-14 w-24 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-black text-[#EFF6EA]">{g.title}</div>
                        <div className="font-mono text-[10px] text-[#A9BCA7]">{g.maker}</div>
                      </div>
                      <span className="rounded-full bg-[#95DF75] px-2.5 py-0.5 font-mono text-[9px] font-black text-[#0A0D0B]">
                        {g.genre}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {drawerStop.drawerKind === 'vibebar' && (
                <div className="space-y-3 rounded-2xl bg-[#161E18] p-4">
                  <div className="flex items-center justify-between font-mono text-[10px] font-black">
                    <span className="text-[#95DF75]">LIVE VIBE BAR MEDICAL WINDOW</span>
                    <span className="rounded-full bg-[#FAE03C] px-2.5 py-0.5 text-[#0A0D0B]">
                      CARDIOLOGY ED
                    </span>
                  </div>
                  <div className="text-lg font-black text-[#EFF6EA]">PulseBeat · 12-Lead ECG Sandbox</div>
                  <p className="text-xs text-[#A9BCA7]">
                    <strong>Deployed:</strong> pulsebeat-ecg.vercel.app ·{' '}
                    <strong>Features:</strong> Live arrhythmia strips, caliper tool ·{' '}
                    <strong>For:</strong> Med students &amp; ICU nurses.
                  </p>
                  <div className="rounded-xl bg-[#95DF75] p-2.5 font-mono text-[11px] font-black text-[#0A0D0B]">
                    Next Vibe Bar: {barSchedule.localStartFormatted} ({barSchedule.localZoneName})
                  </div>
                </div>
              )}

              {(drawerStop.drawerKind === 'desk' || drawerStop.drawerKind === 'pier') && (
                <div className="space-y-3 rounded-2xl bg-[#161E18] p-4">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#95DF75]">
                    Vote Next Bus Feature Along the Route
                  </div>
                  {pollVotes.map((pv) => {
                    const voted = votedIds.includes(pv.id);
                    return (
                      <button
                        key={pv.id}
                        type="button"
                        onClick={() => toggleVote(pv.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs transition ${
                          voted
                            ? 'bg-[#95DF75] text-[#0A0D0B]'
                            : 'bg-[#0A0D0B] text-[#EFF6EA] hover:bg-[#1E2B20]'
                        }`}
                      >
                        <span className="font-bold">{pv.label}</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAE03C] px-2.5 py-0.5 font-mono text-[10px] font-black text-[#0A0D0B]">
                          <ThumbsUp className="h-3 w-3" /> {pv.votes}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-between rounded-2xl bg-[#161E18] p-3.5">
                <div className="flex items-center gap-2.5">
                  <Award className="h-5 w-5 text-[#FAE03C]" />
                  <div>
                    <div className="font-mono text-[10px] font-black text-[#95DF75]">
                      KEYCHAIN COLLECTED
                    </div>
                    <div className="text-xs font-black text-[#EFF6EA]">{drawerStop.souvenirName}</div>
                  </div>
                </div>
                <span className="rounded-full bg-[#FAE03C] px-2.5 py-0.5 font-mono text-[10px] font-black text-[#0A0D0B]">
                  UNLOCKED ✔
                </span>
              </div>
            </div>

            <div className="mt-6 flex gap-2.5 border-t border-[#95DF75]/20 pt-4">
              <button
                type="button"
                onClick={() => {
                  setDrawerStop(null);
                  setAuthModalOpen(true);
                }}
                className="flex-1 rounded-full bg-[#FAE03C] py-3.5 font-mono text-xs font-black uppercase text-[#0A0D0B]"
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
