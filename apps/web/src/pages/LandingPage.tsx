import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  Gamepad2,
  Layers,
  Lock,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Terminal,
  ThumbsUp,
  Video,
  Zap,
} from 'lucide-react';
import { scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { Footer } from '../components/Footer.js';
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';

const HERO_CLIPS = [
  {
    id: 'build',
    label: '01 Workshop',
    tag: 'MULTI-APP LAB',
    title: 'Ship in hours, get eyes today',
    videoUrl: '/videos/stark-build.mp4',
  },
  {
    id: 'scrub',
    label: '02 Scrub Guard',
    tag: '.ENV PROTECTED',
    title: 'Keys redacted before screen share',
    videoUrl: '/videos/hud-glasses-code.mp4',
  },
  {
    id: 'sync',
    label: '03 Vibe Bar',
    tag: '1–2 PM ET GLOBAL',
    title: 'One synchronized builder hour',
    videoUrl: '/videos/arc-sync.mp4',
  },
] as const;

const VIBE_BAR_PROTOTYPE_APPS = [
  {
    id: 'ledgerpulse',
    name: 'LedgerPulse',
    category: 'Fintech SaaS',
    maker: 'Mira Chen',
    time: '10:38',
    builtWith: 'Claude Code',
    url: 'ledgerpulse.vercel.app',
    audience: 'Freelancers & boutique design agencies',
    summary: 'Snap a messy receipt, tap items to claim, and send a 1-click WhatsApp split link.',
    features: ['Invoice OCR', 'Cashflow Runway', 'WhatsApp Client Pings'],
    roastAsk: 'Check whether the 30-second mobile onboarding feels clear before signup.',
  },
  {
    id: 'explaintree',
    name: 'ExplainTree',
    category: 'Postgres DevTool',
    maker: 'Devon Brooks',
    time: '10:31',
    builtWith: 'Cursor',
    url: 'explaintree.dev',
    audience: 'Backend engineers debugging slow queries',
    summary: 'Paste EXPLAIN ANALYZE JSON and spot sequential scans + lock waits in 3 seconds.',
    features: ['Flamegraph Zoom', 'Seq-Scan Detector', 'Index Advisor'],
    roastAsk: 'Critique dark-mode pinch zoom speed on 400-node query trees.',
  },
  {
    id: 'clinicsync',
    name: 'ClinicSync AI',
    category: 'HealthTech Workflow',
    maker: 'Sara Patel',
    time: '09:44',
    builtWith: 'Antigravity',
    url: 'clinicsync.app',
    audience: 'Independent clinics & therapists',
    summary: 'Automated intake checklists and no-show reminders tuned for 2-person clinic desks.',
    features: ['Intake Builder', 'Slot Follow-Ups', 'Insurance Checks'],
    roastAsk: 'Review receptionist tablet layout & intake copy clarity.',
  },
  {
    id: 'vibeware-app',
    name: 'Vibeware Arcade',
    category: 'Browser Game',
    maker: 'mattgordonxyz',
    time: '09:08',
    builtWith: 'AI Vibe Coded',
    url: 'vibeware.vercel.app',
    audience: 'Indie game fans & micro-game remixers',
    summary: 'Play fast browser challenges directly inside VibeRoom or remix with maker credit.',
    features: ['Instant Canvas Play', 'Daily Drop Score', '1-Click Remix Credit'],
    roastAsk: 'Beat the top score and leave 1 line on physics feel.',
  },
] as const;

const ARCADE_TEASERS = [
  {
    title: 'Capybara Food Delivery',
    maker: 'leo · Claude Code',
    year: '2026',
    thumb: 'https://playable.sh/og/game-capybara.jpg',
    genre: 'Adventure',
  },
  {
    title: 'fly.pieter.com',
    maker: 'Pieter Levels · Cursor',
    year: '2025',
    thumb: 'https://playable.sh/og/game-fly.jpg',
    genre: 'MMO Flight',
  },
  {
    title: 'Vibeware',
    maker: 'mattgordonxyz',
    year: '2025',
    thumb: 'https://playable.sh/og/game-vibeware.jpg',
    genre: 'Arcade',
  },
] as const;

const DIRTY_SECRET_SAMPLES = [
  `DATABASE_URL=postgres://admin:s3cr3tPass!@db.prod.co/app\nOPENAI_API_KEY=${['sk', 'proj', '94kL0pQz81mVnX2rT7yWAbC'].join('-')}`,
  `STRIPE_SECRET_KEY=${['sk', 'live', '51N9xYzAbC1234567890DemoKey'].join('_')}\nSUPABASE_KEY=${['eyJhbGci', 'OiJIUzI1NiIs', 'fakePayload'].join('')}`,
  `GITHUB_TOKEN=${['ghp', 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8'].join('_')}\nBOT_SECRET=demo-super-secret-value-991`,
];

const ROADMAP_POLL_INITIAL = [
  { id: 'poll-1', label: 'Instant 30s Mobile Preview Cards in Feed', votes: 42 },
  { id: 'poll-2', label: 'Live Yjs Cursor Pinning Over Screenshots', votes: 37 },
  { id: 'poll-3', label: 'Weekend Mini-Hackathon Squad Matchmaker', votes: 29 },
];

const VALUES_NOTES = [
  {
    num: '01',
    title: 'Real humans, never empty rooms.',
    body: 'Instead of round-the-clock silence, everyone meets in one synchronized Daily Vibe Bar window.',
  },
  {
    num: '02',
    title: 'Give two honest reviews first.',
    body: 'Review two live builds to unlock Spotlight promotion so new launches never go unnoticed.',
  },
  {
    num: '03',
    title: 'Scrubbed before screens go live.',
    body: 'Secrets and .env values redact automatically before prompts or screen-share chat reach peers.',
  },
  {
    num: '04',
    title: 'Builders keep 100% of their IP.',
    body: 'Free to join, free weekly hackathons, zero token purchases, and full ownership of your code.',
  },
];

export function LandingPage() {
  const { setAuthModalOpen } = useAuth();
  const heroRef = useRef<HTMLElement | null>(null);
  const pixelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [heroProgress, setHeroProgress] = useState(0);

  // Live Vibe Bar Clock
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const barSchedule = getVibeBarSchedule(now);

  // Hero clip switcher
  const [clipIdx, setClipIdx] = useState(0);
  const [clipPinned, setClipPinned] = useState(false);
  useEffect(() => {
    if (clipPinned) return;
    const t = window.setInterval(() => setClipIdx((i) => (i + 1) % HERO_CLIPS.length), 5800);
    return () => window.clearInterval(t);
  }, [clipPinned]);
  const activeClip = HERO_CLIPS[clipIdx]!;

  // Interactive Cheval-style Vibe Bar prototype state (v1 / v2 / v3)
  const [protoVersion, setProtoVersion] = useState<'v1' | 'v2' | 'v3'>('v2');
  const [selectedAppIdx, setSelectedAppIdx] = useState(0);
  const [protoSearch, setProtoSearch] = useState('');
  const filteredProtoApps = VIBE_BAR_PROTOTYPE_APPS.filter((a) => {
    const q = protoSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      a.name.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.builtWith.toLowerCase().includes(q)
    );
  });
  const activeProtoApp = filteredProtoApps[selectedAppIdx] ?? VIBE_BAR_PROTOTYPE_APPS[0]!;

  // Secret Scrubber + Screenshot Pin Interactive Prototype
  const [sampleIdx, setSampleIdx] = useState(0);
  const [secretInput, setSecretInput] = useState(DIRTY_SECRET_SAMPLES[0]!);
  const [selectedPin, setSelectedPin] = useState<'ocr' | 'cta'>('ocr');
  const scrubbedResult = scrubSecrets(secretInput);

  // Hype burst dock
  const [hypeCount, setHypeCount] = useState(142);
  const [bursts, setBursts] = useState<{ id: number; glyph: string; left: number }[]>([]);

  // Interactive Roadmap Poll
  const [pollVotes, setPollVotes] = useState(ROADMAP_POLL_INITIAL);
  const [votedIds, setVotedIds] = useState<string[]>([]);

  // Subtle emerald pixel-dither sky canvas inspired by andreas.vision's atmospheric sky
  useEffect(() => {
    const canvas = pixelCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const dots = Array.from({ length: 68 }, (_, i) => ({
      x: (i * 97) % 100,
      y: (i * 53) % 100,
      size: i % 5 === 0 ? 4 : i % 2 === 0 ? 3 : 2,
      speed: 0.008 + (i % 7) * 0.003,
      tone: i % 9 === 0 ? 'rgba(250, 204, 21, 0.35)' : i % 2 === 0 ? 'rgba(134, 239, 172, 0.24)' : 'rgba(74, 222, 128, 0.16)',
    }));

    const render = () => {
      const w = (canvas.width = canvas.offsetWidth || 1200);
      const h = (canvas.height = canvas.offsetHeight || 720);
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.x = (d.x + d.speed) % 102;
        const px = Math.floor(((d.x - 1) / 100) * w);
        const py = Math.floor((d.y / 100) * h);
        ctx.fillStyle = d.tone;
        ctx.fillRect(px, py, d.size, d.size);
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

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
    const glyphs = ['🔥', '⚡', '🚀', '🎯'];
    const idBase = Date.now();
    const spawned = Array.from({ length: 4 }, (_, i) => ({
      id: idBase + i,
      glyph: glyphs[(idBase + i) % glyphs.length]!,
      left: 18 + i * 20,
    }));
    setBursts((prev) => [...prev.slice(-8), ...spawned]);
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
    <div className="min-h-screen bg-[#050806] text-[#f2fbf5]">
      {/* Minimalist Top Bar */}
      <header className="sticky top-0 z-40 border-b border-emerald-200/10 bg-[#050806]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="vibe-accent-grad flex h-7 w-7 items-center justify-center rounded-lg shadow">
              <Radio className="h-3.5 w-3.5" />
            </span>
            <span className="font-display text-base font-medium tracking-tight text-white">
              VibeRoom
            </span>
            <span className="hidden h-1.5 w-1.5 rounded-full bg-[#facc15] sm:inline-block" title="Live Club" />
            <span className="hidden font-mono text-[10px] text-[#8fae9a] sm:inline">
              builders who ship together
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[#8fae9a] md:flex">
            <a href="#work" className="transition hover:text-[#bbf7d0]">
              Prototypes
            </a>
            <a href="#arcade-telemetry" className="transition hover:text-[#bbf7d0]">
              Arcade &amp; Lab
            </a>
            <a href="#values" className="transition hover:text-[#facc15]">
              Story &amp; Values
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-full border border-emerald-200/15 bg-[#0a140d] px-3.5 py-1.5 text-xs font-medium text-[#e4f7ea] transition hover:border-[#4ade80]/50"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="vibe-accent-grad rounded-full px-4 py-1.5 text-xs font-semibold transition hover:opacity-95"
            >
              Enter club
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          OPENING VIEWPORT (ANDREAS.VISION POETIC HERO + LIVE CLIP + 3-IN-1 DOCK)
         ===================================================================== */}
      <section
        ref={heroRef}
        className="relative flex min-h-[calc(100vh-3.5rem)] flex-col justify-between overflow-hidden border-b border-emerald-200/10"
      >
        {/* Atmospheric Pixel-Dither Emerald Sky + Slide-1-Only Curtain Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            opacity: Math.max(0.08, 1 - heroProgress * 1.25),
            transform: `translate3d(0, ${Math.round(-heroProgress * 44)}px, 0)`,
          }}
        >
          <img
            src="/hero/late-night-builder.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-28 mix-blend-luminosity"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 85% 65% at 50% 0%, rgba(34, 197, 94, 0.24), rgba(5, 8, 6, 0.88) 72%)',
            }}
          />
          <canvas ref={pixelCanvasRef} className="absolute inset-0 h-full w-full" />
        </div>

        {/* Main Hero Narrative + Live Interactive Preview Stage */}
        <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12">
          {/* Left Narrative Voice (Inspired by andreas.vision) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/15 bg-[#09140d]/85 px-3 py-1 font-mono text-[11px] text-[#bbf7d0] backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[#facc15]" />
              Daily Vibe Bar · {barSchedule.localStartFormatted}–{barSchedule.localEndFormatted} ({barSchedule.localZoneName})
            </div>

            <h1 className="font-display text-4xl font-medium leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl">
              Builders who ship with{' '}
              <span className="font-serif-italic text-[#86efac]">real human</span>{' '}
              <span className="font-serif-italic text-[#facc15]">eyes</span>.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#bdd6c5] sm:text-base">
              Building with AI is easy now — getting anyone to care is not. I built VibeRoom so makers bring live apps into one daily room, swap honest 20-minute screen shares, play 46 browser games, and turn lonely launches into momentum within a day.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="vibe-accent-grad inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold shadow-lg transition hover:-translate-y-0.5"
              >
                Enter VibeRoom Free
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#work"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-[#09140d]/85 px-5 py-3 text-xs font-medium text-[#e4f7ea] backdrop-blur-sm transition hover:border-[#86efac]/50"
              >
                Inspect Live Prototypes
                <ArrowDown className="h-3.5 w-3.5 text-[#facc15]" />
              </a>
            </div>

            {/* Andreas-style quiet proof strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-emerald-200/10 pt-4 font-mono text-[11px] text-[#8fae9a]">
              <span>so far: <strong className="text-[#bbf7d0]">46</strong> playable games</span>
              <span>·</span>
              <span><strong className="text-[#facc15]">64</strong> pairing shards</span>
              <span>·</span>
              <span><strong className="text-white">2 reviews</strong> unlocks spotlight</span>
            </div>
          </div>

          {/* Right Live Moving Studio Monitor (White/Mint Edge + Green Film) */}
          <div className="lg:col-span-5">
            <div className="vibe-tilt-card tilt-p05 overflow-hidden rounded-2xl border border-emerald-200/20 bg-[#07100a] shadow-2xl">
              <div className="relative">
                <video
                  key={activeClip.videoUrl}
                  src={activeClip.videoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-56 w-full object-cover sm:h-64"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07100a] via-transparent to-[#07100a]/45" />
                <div className="absolute left-3.5 top-3.5 flex items-center gap-2 rounded-full bg-black/70 px-2.5 py-1 font-mono text-[10px] text-[#86efac] backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#facc15]" />
                  {activeClip.tag}
                </div>
              </div>

              <div className="space-y-3 border-t border-emerald-200/10 p-4">
                <div className="flex gap-1.5 font-mono text-[10px]">
                  {HERO_CLIPS.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setClipPinned(true);
                        setClipIdx(idx);
                      }}
                      className={`flex-1 rounded-lg px-2 py-1.5 font-medium transition ${
                        idx === clipIdx
                          ? 'bg-[#bbf7d0] text-[#05140b]'
                          : 'bg-white/[0.04] text-[#8fae9a] hover:text-white'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-white">{activeClip.title}</span>
                  <span className="font-mono text-[10px] text-[#4ade80]">LIVE FEED</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 3-Column Kinetic Strip inside Opening Viewport */}
        <div className="relative z-10 border-t border-emerald-200/10 bg-[#050907]/90 backdrop-blur-md">
          <div className="mx-auto grid max-w-6xl gap-3 px-4 py-3 sm:px-6 md:grid-cols-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200/10 bg-[#09120c] px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#facc15]">
                  <Clock className="h-3 w-3 shrink-0" /> VIBE BAR · 1–2 PM ET
                </div>
                <div className="truncate text-xs font-semibold text-white">
                  {barSchedule.isOpenNow ? `Open now · ${barSchedule.countdownText}` : `Opens in ${barSchedule.countdownText}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="shrink-0 rounded-full bg-[#facc15] px-3 py-1 font-mono text-[10px] font-bold text-[#05140b] transition hover:bg-[#bbf7d0]"
              >
                RSVP
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200/10 bg-[#09120c] px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={ARCADE_TEASERS[0].thumb}
                  alt={ARCADE_TEASERS[0].title}
                  className="h-9 w-14 shrink-0 rounded-md border border-emerald-200/15 object-cover"
                />
                <div className="min-w-0">
                  <div className="font-mono text-[10px] text-[#4ade80]">PLAYABLE.SH ARCADE</div>
                  <div className="truncate text-xs font-semibold text-white">46 browser &amp; AI games</div>
                </div>
              </div>
              <a
                href="#arcade-telemetry"
                className="shrink-0 font-mono text-[10px] text-[#bbf7d0] hover:text-[#facc15]"
              >
                Inspect →
              </a>
            </div>

            <div className="relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border border-emerald-200/10 bg-[#09120c] px-3.5 py-2.5">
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
                <div className="font-mono text-[10px] text-[#8fae9a]">COMMUNITY ENERGY</div>
                <div className="truncate text-xs font-semibold text-white">{hypeCount} builders cheered</div>
              </div>
              <button
                type="button"
                onClick={triggerHypeBurst}
                className="vibe-accent-grad shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold transition active:scale-95"
              >
                <Zap className="h-3 w-3" /> Boost
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          WORK / CASE STUDY 01: INTERACTIVE VIBE BAR BROWSER (CHEVAL-INSPIRED)
          Crisp Mint-White Surface + Light Green Selection + Pinch of Yellow
         ===================================================================== */}
      <section id="work" className="vibe-kraft-board border-b border-emerald-200/10 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#4ade80]">
                Case 01 · Interactive Prototype
              </span>
              <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-white sm:text-4xl">
                A Vibe Bar window that reads in{' '}
                <span className="font-serif-italic text-[#86efac]">one pass</span>.
              </h2>
              <p className="text-xs leading-relaxed text-[#8fae9a] sm:text-sm">
                Switch between <strong className="text-white">v1 App Cards</strong>, <strong className="text-white">v2 64-Shard Pairing</strong>, and <strong className="text-white">v3 Live Screen Share</strong> directly inside the prototype below — styled in crisp mint-white just like a real desktop studio.
              </p>
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-emerald-200/15 bg-[#09140d] p-1 font-mono text-[11px]">
              {(
                [
                  { id: 'v1', label: 'v1: App Card' },
                  { id: 'v2', label: 'v2: 64-Shard Queue' },
                  { id: 'v3', label: 'v3: Live Critique' },
                ] as const
              ).map((ver) => (
                <button
                  key={ver.id}
                  type="button"
                  onClick={() => setProtoVersion(ver.id)}
                  className={`rounded-full px-3 py-1 font-medium transition ${
                    protoVersion === ver.id
                      ? 'bg-[#bbf7d0] text-[#05140b]'
                      : 'text-[#8fae9a] hover:text-white'
                  }`}
                >
                  {ver.label}
                </button>
              ))}
            </div>
          </div>

          {/* EMBEDDED CRISP MINT-WHITE PROTOTYPE WINDOW */}
          <div className="vibe-paper-note overflow-hidden rounded-2xl">
            {/* Browser / Studio Window Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-900/10 bg-white/80 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-900/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-900/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#4ade80]" />
                <span className="ml-2 font-mono text-[11px] font-semibold text-[#05140b]">
                  viberoom.club/vibe-bar/{protoVersion}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3 w-3 text-emerald-900/50" />
                  <input
                    value={protoSearch}
                    onChange={(e) => {
                      setProtoSearch(e.target.value);
                      setSelectedAppIdx(0);
                    }}
                    placeholder="Search apps or stack..."
                    className="w-44 rounded-lg border border-emerald-900/15 bg-[#f2fbf5] py-1 pl-7 pr-2 text-[11px] text-[#05140b] placeholder:text-emerald-900/45 focus:border-emerald-700 focus:outline-none sm:w-56"
                  />
                </div>
                <span className="rounded-md bg-[#facc15] px-2 py-1 font-mono text-[10px] font-bold text-[#05140b]">
                  ⌘K
                </span>
              </div>
            </div>

            {/* 3-Pane Studio Prototype Grid */}
            <div className="grid md:grid-cols-12">
              {/* Left Rail */}
              <div className="border-b border-emerald-900/10 bg-[#eaf8ef] p-4 md:col-span-3 md:border-b-0 md:border-r space-y-4">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-900/60">
                  Daily Bar Run
                </div>
                <div className="space-y-1 text-xs">
                  {[
                    { label: 'App Window', count: filteredProtoApps.length, active: true },
                    { label: 'Pair Queue', count: '64 shards', active: protoVersion === 'v2' },
                    { label: 'Live Screens', count: '20m slots', active: protoVersion === 'v3' },
                    { label: 'Accepted DMs', count: 'Friends', active: false },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 font-medium ${
                        row.active ? 'bg-[#05140b] text-[#bbf7d0]' : 'text-[#0b2917]/75'
                      }`}
                    >
                      <span>{row.label}</span>
                      <span className="font-mono text-[10px] opacity-80">{row.count}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-emerald-900/15 bg-white p-3 text-[11px] text-[#0b2917]">
                  <span className="font-mono text-[9px] font-bold uppercase text-emerald-700">
                    Local Window
                  </span>
                  <div className="mt-0.5 font-semibold">
                    {barSchedule.localStartFormatted} – {barSchedule.localEndFormatted}
                  </div>
                </div>
              </div>

              {/* Middle App List (Click any row!) */}
              <div className="border-b border-emerald-900/10 bg-white/95 p-3 md:col-span-4 md:border-b-0 md:border-r space-y-1.5">
                <div className="px-2 pb-1 font-mono text-[10px] font-bold uppercase text-emerald-900/55">
                  Checked-in Builds · Tap to inspect
                </div>
                {filteredProtoApps.map((app, idx) => {
                  const selected = app.id === activeProtoApp.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => setSelectedAppIdx(idx)}
                      className={`w-full rounded-xl px-3 py-2.5 text-left transition ${
                        selected
                          ? 'bg-[#dcfce7] ring-1 ring-emerald-600/35'
                          : 'hover:bg-[#f2fbf5]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-[#05140b]">
                        <span className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#05140b] font-mono text-[10px] text-[#4ade80]">
                            {app.name[0]}
                          </span>
                          {app.name}
                        </span>
                        <span className="font-mono text-[10px] text-emerald-800/60">{app.time}</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between pl-7 font-mono text-[10px] text-emerald-900/70">
                        <span>{app.category}</span>
                        <span>{app.builtWith}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Live Inspector (Changes cleanly across v1 / v2 / v3) */}
              <div className="bg-[#f8fdfa] p-5 md:col-span-5 flex flex-col justify-between space-y-4">
                <div key={`${activeProtoApp.id}-${protoVersion}`} className="animate-fade-up space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#dcfce7] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                      {activeProtoApp.category} · {activeProtoApp.builtWith}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-800">
                      {activeProtoApp.url} <ExternalLink className="h-2.5 w-2.5" />
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-medium text-[#05140b]">
                      {activeProtoApp.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#143320]">
                      {activeProtoApp.summary}
                    </p>
                  </div>

                  {protoVersion === 'v1' && (
                    <div className="space-y-2.5 rounded-xl border border-emerald-900/12 bg-white p-3.5 text-xs">
                      <div className="font-mono text-[10px] font-bold uppercase text-emerald-800">
                        Core Features &amp; Audience
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeProtoApp.features.map((f) => (
                          <span key={f} className="rounded-md bg-[#eefaf2] px-2 py-1 text-[11px] font-medium text-[#05140b]">
                            {f}
                          </span>
                        ))}
                      </div>
                      <div className="border-t border-emerald-900/10 pt-2 text-[11px] text-[#143320]">
                        <strong>For:</strong> {activeProtoApp.audience}
                      </div>
                    </div>
                  )}

                  {protoVersion === 'v2' && (
                    <div className="space-y-2.5 rounded-xl border border-emerald-900/15 bg-[#05140b] p-3.5 text-xs text-[#e4f7ea]">
                      <div className="flex items-center justify-between font-mono text-[10px] text-[#4ade80]">
                        <span>SHARDED MATCH READY</span>
                        <span className="rounded bg-[#facc15] px-1.5 py-0.5 font-bold text-[#05140b]">
                          O(1) PAIR
                        </span>
                      </div>
                      <p className="text-[11px] text-[#bdd6c5]">
                        Matched with <strong className="text-white">{activeProtoApp.maker}</strong> on{' '}
                        <strong className="text-[#86efac]">{activeProtoApp.builtWith}</strong>. Ready for 20-minute screen share.
                      </p>
                    </div>
                  )}

                  {protoVersion === 'v3' && (
                    <div className="space-y-2 rounded-xl border border-emerald-900/15 bg-[#fffef0] p-3.5 text-xs text-[#05140b]">
                      <div className="font-mono text-[10px] font-bold uppercase text-amber-700">
                        Live Roast Focus
                      </div>
                      <p className="font-medium">&ldquo;{activeProtoApp.roastAsk}&rdquo;</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-emerald-900/10 pt-3">
                  <span className="font-mono text-[10px] text-emerald-900/65">
                    By {activeProtoApp.maker}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="rounded-full bg-[#05140b] px-4 py-1.5 font-mono text-[11px] font-semibold text-[#bbf7d0] transition hover:bg-[#14532d]"
                  >
                    Open in Vibe Bar →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* =====================================================================
              BAND 2: 3 COMPLEMENTARY PROTOTYPE PANELS IN ONE CLEAN VIEWPORT
             ===================================================================== */}
          <div id="arcade-telemetry" className="grid gap-5 lg:grid-cols-12 items-stretch">
            {/* PANEL A (5 cols): SECRET GUARD + ANCHORED CRITIQUE PROTOTYPE */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/15 bg-[#08110b] p-5 shadow-xl">
              <div className="space-y-1.5">
                <span className="font-mono text-[10px] font-medium uppercase text-[#4ade80]">
                  Case 02 · Security &amp; Critique
                </span>
                <h3 className="font-display text-xl font-medium text-white">
                  Auto-scrubbed prompts &amp; pinned{' '}
                  <span className="font-serif-italic text-[#86efac]">snapshot</span> feedback.
                </h3>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-emerald-200/15 bg-black">
                <video
                  src="/videos/hud-glasses-code.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-36 w-full object-cover opacity-80"
                />
                {/* Clickable Pin Example */}
                <button
                  type="button"
                  onClick={() => setSelectedPin('ocr')}
                  className={`absolute left-[26%] top-[44%] flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-bold transition ${
                    selectedPin === 'ocr'
                      ? 'bg-[#facc15] text-[#05140b] ring-4 ring-[#facc15]/30'
                      : 'bg-[#4ade80] text-[#05140b]'
                  }`}
                >
                  1
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPin('cta')}
                  className={`absolute left-[68%] top-[58%] flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-bold transition ${
                    selectedPin === 'cta'
                      ? 'bg-[#facc15] text-[#05140b] ring-4 ring-[#facc15]/30'
                      : 'bg-[#4ade80] text-[#05140b]'
                  }`}
                >
                  2
                </button>
                <div className="border-t border-white/10 bg-[#07100a] px-3 py-2 font-mono text-[10px] text-[#bbf7d0]">
                  {selectedPin === 'ocr'
                    ? 'Pin #1: "Normalize iOS EXIF orientation before OCR box overlay."'
                    : 'Pin #2: "Move WhatsApp tester button right above fold on mobile."'}
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-emerald-200/10 bg-[#050907] p-3">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="inline-flex items-center gap-1 text-[#4ade80]">
                    <Terminal className="h-3 w-3" /> Live Scrub Tester
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = (sampleIdx + 1) % DIRTY_SECRET_SAMPLES.length;
                      setSampleIdx(next);
                      setSecretInput(DIRTY_SECRET_SAMPLES[next]!);
                    }}
                    className="inline-flex items-center gap-1 text-[#facc15] hover:underline"
                  >
                    <RefreshCw className="h-2.5 w-2.5" /> Next sample
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={secretInput}
                  onChange={(e) => setSecretInput(e.target.value)}
                  className="w-full rounded-lg border border-emerald-200/15 bg-[#09120c] px-2.5 py-1.5 font-mono text-[10px] text-[#d3ebd9] focus:border-[#4ade80] focus:outline-none"
                />
                <div className="rounded-lg bg-[#0d1f13] px-2.5 py-1.5 font-mono text-[10px] text-[#bbf7d0]">
                  <span className="text-[#facc15]">{scrubbedResult.findings.length} scrubbed:</span>{' '}
                  <span className="break-all">{scrubbedResult.redactedText}</span>
                </div>
              </div>
            </div>

            {/* PANEL B (4 cols): SCHNEIDER-INSPIRED ARCADE TELEMETRY & 46 GAMES */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/15 bg-[#08110b] p-5 shadow-xl">
              <div className="space-y-1.5">
                <span className="font-mono text-[10px] font-medium uppercase text-[#facc15]">
                  Case 03 · Playable.sh Arcade
                </span>
                <h3 className="font-display text-xl font-medium text-white">
                  Instant browser games,{' '}
                  <span className="font-serif-italic text-[#86efac]">zero</span> installs.
                </h3>
              </div>

              {/* Clean Engineering Telemetry Strip */}
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-emerald-200/12 bg-[#050907] p-3 font-mono">
                <div>
                  <div className="text-lg font-semibold text-[#4ade80]">46</div>
                  <div className="text-[9px] text-[#8fae9a]">LIVE GAMES</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-white">28</div>
                  <div className="text-[9px] text-[#8fae9a]">IN-APP PLAY</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-[#facc15]">+20</div>
                  <div className="text-[9px] text-[#8fae9a]">KARMA/RUN</div>
                </div>
              </div>

              <div className="space-y-2">
                {ARCADE_TEASERS.map((g, idx) => (
                  <button
                    key={g.title}
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className={`vibe-tilt-card ${
                      idx % 2 === 0 ? 'tilt-n05' : 'tilt-p05'
                    } flex w-full items-center gap-3 rounded-xl border border-emerald-200/12 bg-[#050a07] p-2 text-left hover:border-[#4ade80]/60`}
                  >
                    <img
                      src={g.thumb}
                      alt={g.title}
                      className="h-11 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-white">{g.title}</div>
                      <div className="truncate font-mono text-[10px] text-[#8fae9a]">{g.maker}</div>
                    </div>
                    <span className="rounded bg-[#0d2416] px-2 py-0.5 font-mono text-[9px] text-[#86efac]">
                      {g.genre}
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="vibe-accent-grad flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold transition hover:opacity-95"
              >
                <Gamepad2 className="h-3.5 w-3.5" /> Open Fullscreen Arcade
              </button>
            </div>

            {/* PANEL C (3 cols): LIVE ROADMAP POLL */}
            <div className="lg:col-span-3 flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/15 bg-[#08110b] p-5 shadow-xl">
              <div className="space-y-1.5">
                <span className="font-mono text-[10px] font-medium uppercase text-[#86efac]">
                  Case 04 · Co-Designed
                </span>
                <h3 className="font-display text-xl font-medium text-white">
                  Vote what ships next.
                </h3>
                <p className="text-xs text-[#8fae9a]">
                  Builders propose features and vote top picks straight into builds.
                </p>
              </div>

              <div className="space-y-2">
                {pollVotes.map((item) => {
                  const voted = votedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePollVote(item.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                        voted
                          ? 'border-[#4ade80] bg-[#0f2618] text-white'
                          : 'border-emerald-200/10 bg-[#050907] text-[#bdd6c5] hover:border-emerald-200/30'
                      }`}
                    >
                      <span className="text-[11px] font-medium leading-snug">{item.label}</span>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                          voted ? 'bg-[#facc15] text-[#05140b]' : 'bg-white/10 text-[#bbf7d0]'
                        }`}
                      >
                        <ThumbsUp className="h-2.5 w-2.5" />
                        {item.votes}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-emerald-200/12 bg-[#050907] p-3 text-[11px] text-[#8fae9a] space-y-1">
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#facc15]">
                  <Check className="h-3 w-3" /> DISCIPLINED STAGES
                </div>
                <div>Test → Build → Play → Grow. Every stage earns the next.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ABOUT & FOUR HONEST VALUES (ANDREAS.VISION EDITORIAL CLOSING SECTION)
         ===================================================================== */}
      <section id="values" className="vibe-cork-surface border-b border-emerald-200/10 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#4ade80]">
              About · Why VibeRoom Exists
            </span>
            <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-white sm:text-4xl">
              Four quiet rules we{' '}
              <span className="font-serif-italic text-[#facc15]">refuse</span> to break.
            </h2>
            <p className="text-xs leading-relaxed text-[#bdd6c5] sm:text-sm">
              AI tools made shipping apps fast, yet casual builders churn when nobody cares. VibeRoom earns return visits through real friendships, candid feedback, and full builder ownership.
            </p>

            <div className="flex flex-wrap gap-2 pt-2 text-[11px] font-mono text-[#8fae9a]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/15 bg-[#07100a] px-3 py-1">
                <Video className="h-3 w-3 text-[#4ade80]" /> 1v1 Screen Share
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/15 bg-[#07100a] px-3 py-1">
                <Layers className="h-3 w-3 text-[#facc15]" /> Yjs Whiteboards
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/15 bg-[#07100a] px-3 py-1">
                <ShieldCheck className="h-3 w-3 text-[#86efac]" /> 18+ Humans Only
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            {VALUES_NOTES.map((v, idx) => (
              <div
                key={v.num}
                className={`vibe-paper-note vibe-tilt-card ${
                  idx % 2 === 0 ? 'tilt-n05' : 'tilt-p05'
                } rounded-2xl p-5 space-y-2`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] font-bold text-emerald-800">
                  <span>VALUE {v.num}</span>
                  <span className="h-2 w-2 rounded-full bg-[#facc15]" />
                </div>
                <h3 className="font-display text-lg font-medium text-[#05140b]">{v.title}</h3>
                <p className="text-xs leading-relaxed text-[#143320]">{v.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Clean Final Invitation */}
        <div className="mx-auto mt-12 max-w-4xl px-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-emerald-200/15 bg-[#07100a] p-6 text-center sm:flex-row sm:text-left">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#facc15]">
                <Lock className="h-3 w-3" /> READY TO SHOW WHAT YOU BUILT?
              </div>
              <h3 className="mt-1 font-display text-xl font-medium text-white">
                Step into today&apos;s Daily Vibe Bar in 30 seconds.
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="vibe-yellow-grad shrink-0 inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold transition hover:-translate-y-0.5"
            >
              Sign In with Google
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* FLOATING SIGNATURE GLASS PILL DOCK (INSPIRED BY ANDREAS.VISION) */}
      <nav
        aria-label="Quick sections"
        className="vibe-studio-pill fixed bottom-4 left-1/2 z-40 hidden -translate-x-1/2 items-center gap-1 rounded-full px-2 py-1.5 font-mono text-[11px] sm:inline-flex"
      >
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="rounded-full px-3 py-1 text-[#bbf7d0] hover:bg-white/10">
          Vision
        </a>
        <a href="#work" className="rounded-full px-3 py-1 text-[#bbf7d0] hover:bg-white/10">
          Prototypes
        </a>
        <a href="#arcade-telemetry" className="rounded-full px-3 py-1 text-[#bbf7d0] hover:bg-white/10">
          Arcade
        </a>
        <a href="#values" className="rounded-full px-3 py-1 text-[#bbf7d0] hover:bg-white/10">
          Values
        </a>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="ml-1 rounded-full bg-[#facc15] px-3.5 py-1 font-bold text-[#05140b] transition hover:bg-[#bbf7d0]"
        >
          Enter Club
        </button>
      </nav>

      <Footer />
    </div>
  );
}
