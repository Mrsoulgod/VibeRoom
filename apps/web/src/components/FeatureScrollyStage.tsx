import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Gamepad2,
  Globe,
  Lock,
  Radio,
  ShieldCheck,
  Terminal,
  Trophy,
  Video,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';

interface FeatureBeat {
  id: string;
  step: string;
  tag: string;
  title: string;
  subtitle: string;
  points: string[];
  accent: string;
}

const FEATURE_BEATS: FeatureBeat[] = [
  {
    id: 'vibe-bar',
    step: '01',
    tag: 'THE DAILY VIBE BAR · 1–2 PM ET',
    title: 'One daily hour where every builder shows up together.',
    subtitle:
      '24/7 matching feels empty on day one. Synchronizing everyone into one daily hour (converted automatically to your country timezone) packs every room.',
    points: [
      '64-shard O(1) matchmaking pairs makers by stack & project type',
      '5m check-in → two 20m live screen-share critiques → 15m wrap-up',
      'One-click Skip, Block & Report keep every table safe and useful',
    ],
    accent: '#8ce619',
  },
  {
    id: 'scrubber',
    step: '02',
    tag: 'PRE-SHARE SECURITY · ZERO LEAKS',
    title: 'Regex + entropy secret scrubbing before anything goes live.',
    subtitle:
      'Sharing Claude Code, Cursor, or live app screens shouldn’t leak an API key. Prompts, chats, and DOM snapshots are scrubbed automatically.',
    points: [
      'Redacts OpenAI, Supabase, Stripe & .env secrets before storage',
      'Explicit "I Hid My Secrets" gate before WebRTC screen share starts',
      'EXIF stripping & host-approved preview URLs on every session',
    ],
    accent: '#facc15',
  },
  {
    id: 'give-get',
    step: '03',
    tag: 'GIVE BEFORE YOU GET · SPOTLIGHT',
    title: 'Review two peer builds to boost your own launch to #1.',
    subtitle:
      'Instead of posting links into a void, VibeRoom pairs curiosity with fairness: helpful reviews directly earn Community Karma & Homepage reach.',
    points: [
      'Give 2 quick reactions/reviews to unlock your own spotlight drop',
      'Karma multiplier (1.0x → 2.5x) elevates your build on the Leaderboard',
      'Accepted-friends-only DMs turn critics into weekend co-founders',
    ],
    accent: '#38bdf8',
  },
  {
    id: 'sandbox',
    step: '04',
    tag: 'SANDBOXED APP LAB & WEEKLY HACKATHONS',
    title: 'Play & test live apps in isolated sandboxes — keep 100% IP.',
    subtitle:
      'Run 46+ real browser games and community HTML5 prototypes inside locked sandboxes, or enter free weekly themed hackathons.',
    points: [
      'Strict sandbox origin isolation (no cookie or account leakage)',
      'Remix shared builds with automatic credit back to the original maker',
      'Weekly free hackathon judged on Usefulness, Execution & Originality',
    ],
    accent: '#ff6242',
  },
];

export function FeatureScrollyStage() {
  const { setAuthModalOpen } = useAuth();
  const [activeIdx, setActiveIdx] = useState(0);
  const [pulseTick, setPulseTick] = useState(0);
  const beatRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPulseTick((t) => (t + 1) % 100);
    }, 1200);
    return () => window.clearInterval(timer);
  }, []);

  // Scroll-driven beat activation via IntersectionObserver
  useEffect(() => {
    const els = beatRefs.current.filter(Boolean) as HTMLDivElement[];
    if (els.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-beat-idx'));
            if (!Number.isNaN(idx)) setActiveIdx(idx);
          }
        });
      },
      { rootMargin: '-32% 0px -42% 0px', threshold: 0.1 }
    );

    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const currentBeat = FEATURE_BEATS[activeIdx] ?? FEATURE_BEATS[0]!;

  return (
    <section
      id="scrolly-features"
      className="relative border-y border-white/10 bg-[#080b08] py-20 px-4 sm:px-6"
    >
      {/* Subtle architectural blueprint dot-grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(140, 230, 25, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(140, 230, 25, 0.06) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#8ce619]">
              SYSTEM BLUEPRINT · SCROLL TO WALK THROUGH
            </span>
            <h2 className="font-display text-3xl font-black text-[#f3efe4] sm:text-4xl">
              How every part of VibeRoom works{' '}
              <span className="font-editorial italic font-normal text-[#facc15]">together</span>.
            </h2>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            {FEATURE_BEATS.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  beatRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className={`rounded-lg border px-2.5 py-1 font-black transition ${
                  activeIdx === idx
                    ? 'border-[#8ce619] bg-[#8ce619] text-[#141711]'
                    : 'border-white/15 bg-[#10140f] text-[#9da694] hover:text-white'
                }`}
              >
                {b.step}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* LEFT: 4 SCROLLYTELLING CHAPTERS */}
          <div className="lg:col-span-5 space-y-8 lg:space-y-20 lg:py-6">
            {FEATURE_BEATS.map((beat, idx) => {
              const active = activeIdx === idx;
              return (
                <div
                  key={beat.id}
                  ref={(el) => {
                    beatRefs.current[idx] = el;
                  }}
                  data-beat-idx={idx}
                  onClick={() => setActiveIdx(idx)}
                  className={`cursor-pointer border-l-2 pl-5 py-2 transition-all duration-300 ${
                    active
                      ? 'border-[#8ce619] opacity-100'
                      : 'border-white/10 opacity-45 hover:opacity-80'
                  }`}
                >
                  <div className="flex items-center gap-2 font-mono text-[10px] font-black uppercase">
                    <span
                      className="rounded px-1.5 py-0.5 text-[#141711]"
                      style={{ backgroundColor: beat.accent }}
                    >
                      {beat.step}
                    </span>
                    <span style={{ color: beat.accent }}>{beat.tag}</span>
                  </div>

                  <h3 className="mt-2.5 font-display text-2xl font-black text-white leading-snug">
                    {beat.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-[#b7c0b0] sm:text-sm">
                    {beat.subtitle}
                  </p>

                  <ul className="mt-3.5 space-y-1.5">
                    {beat.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-xs text-[#d6ded0]">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          style={{ color: beat.accent }}
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* RIGHT: STICKY ANIMATED BLUEPRINT / VOX-COLLAGE STAGE */}
          <div className="lg:col-span-7 lg:sticky lg:top-20">
            <div className="relative overflow-hidden rounded-2xl border border-[#8ce619]/30 bg-[#070b07] p-5 sm:p-6 shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
              {/* Blueprint Drafting Grid */}
              <div
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(56,189,248,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.08) 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />

              {/* Top Schematic Telemetry Header */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 font-mono text-[10px]">
                <span className="inline-flex items-center gap-2 text-[#8ce619] font-bold">
                  <Radio className="h-3.5 w-3.5 animate-pulse" />
                  BLUEPRINT SPEC // MODULE {currentBeat.step}
                </span>
                <span className="text-[#9da694]">
                  FIG {currentBeat.step}.A · {currentBeat.id.toUpperCase()}
                </span>
              </div>

              {/* DYNAMIC BLUEPRINT VISUALIZATION PER SCROLL BEAT */}
              <div key={currentBeat.id} className="animate-fade-up relative z-10 min-h-[380px] py-5 flex flex-col justify-between">
                {currentBeat.id === 'vibe-bar' && (
                  <div className="space-y-5">
                    {/* Animated Global Time Sync Bar */}
                    <div className="grid grid-cols-3 gap-2 font-mono text-[10px]">
                      {[
                        { city: 'NEW YORK · ET', time: '1:00 PM' },
                        { city: 'LONDON · GMT', time: '6:00 PM' },
                        { city: 'MUMBAI · IST', time: '11:30 PM' },
                      ].map((tz, i) => (
                        <div
                          key={tz.city}
                          className={`rounded-lg border p-2.5 transition ${
                            pulseTick % 3 === i
                              ? 'border-[#8ce619] bg-[#8ce619]/10'
                              : 'border-white/10 bg-[#0d120c]'
                          }`}
                        >
                          <div className="text-[#9da694]">{tz.city}</div>
                          <div className="mt-0.5 text-sm font-black text-white">{tz.time}</div>
                        </div>
                      ))}
                    </div>

                    {/* SVG Animated Shard Routing Schematic */}
                    <div className="relative rounded-xl border border-dashed border-[#8ce619]/40 bg-[#0a0f0a] p-4">
                      <svg viewBox="0 0 600 175" className="w-full h-40">
                        <defs>
                          <linearGradient id="bpLine1" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#8ce619" />
                            <stop offset="100%" stopColor="#facc15" />
                          </linearGradient>
                        </defs>
                        {/* Left Builder Node */}
                        <rect x="14" y="24" width="150" height="52" rx="10" fill="#121810" stroke="#8ce619" strokeWidth="1.5" />
                        <text x="28" y="47" fill="#8ce619" fontSize="11" fontFamily="monospace" fontWeight="bold">@mira · SaaS</text>
                        <text x="28" y="64" fill="#c6cebf" fontSize="10" fontFamily="sans-serif">ReceiptRadar OCR</text>

                        <rect x="14" y="102" width="150" height="52" rx="10" fill="#121810" stroke="#38bdf8" strokeWidth="1.5" />
                        <text x="28" y="125" fill="#38bdf8" fontSize="11" fontFamily="monospace" fontWeight="bold">@devon · DevTool</text>
                        <text x="28" y="142" fill="#c6cebf" fontSize="10" fontFamily="sans-serif">ExplainTree SQL</text>

                        {/* Animated Packet Connectors */}
                        <path d="M 164 50 C 230 50, 225 88, 285 88" fill="none" stroke="url(#bpLine1)" strokeWidth="2" strokeDasharray="6 6" className="animate-packet-flow" />
                        <path d="M 164 128 C 230 128, 225 88, 285 88" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="6 6" className="animate-packet-flow" />

                        {/* Central Shard Router */}
                        <circle cx="322" cy="88" r="34" fill="#141b11" stroke="#facc15" strokeWidth="2" strokeDasharray="4 3" />
                        <text x="322" y="84" textAnchor="middle" fill="#facc15" fontSize="10" fontFamily="monospace" fontWeight="bold">SHARD #19</text>
                        <text x="322" y="99" textAnchor="middle" fill="#8ce619" fontSize="9" fontFamily="monospace">O(1) PAIR</text>

                        <path d="M 356 88 L 424 88" fill="none" stroke="#8ce619" strokeWidth="2.5" strokeDasharray="5 5" className="animate-packet-flow" />

                        {/* Live Screen Share Stage Output */}
                        <rect x="424" y="42" width="162" height="92" rx="12" fill="#152012" stroke="#8ce619" strokeWidth="2" />
                        <text x="505" y="72" textAnchor="middle" fill="#ffffff" fontSize="12" fontFamily="sans-serif" fontWeight="bold">1-on-1 Table Live</text>
                        <text x="505" y="92" textAnchor="middle" fill="#8ce619" fontSize="10" fontFamily="monospace">P2P WebRTC Screen</text>
                        <rect x="454" y="104" width="102" height="18" rx="6" fill="#8ce619" />
                        <text x="505" y="117" textAnchor="middle" fill="#141711" fontSize="9" fontFamily="monospace" fontWeight="bold">20m SWAP ACTIVE</text>
                      </svg>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9da694] font-mono">
                      <span className="inline-flex items-center gap-1.5 text-[#8ce619]">
                        <Globe className="h-3.5 w-3.5" /> 64 Shard Buckets Ready
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#facc15]">
                        <Video className="h-3.5 w-3.5" /> Cam / Mic / Screen Toggle
                      </span>
                    </div>
                  </div>
                )}

                {currentBeat.id === 'scrubber' && (
                  <div className="space-y-5">
                    <div className="relative overflow-hidden rounded-xl border border-[#facc15]/40 bg-[#0c100b] p-4 font-mono text-xs space-y-3">
                      {/* Animated Laser Sweep */}
                      <div className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-[#facc15]/15 to-transparent" />

                      <div className="flex items-center justify-between text-[10px] text-[#facc15]">
                        <span className="inline-flex items-center gap-1.5 font-bold">
                          <Terminal className="h-3.5 w-3.5" /> INCOMING PROMPT &amp; .ENV STREAM
                        </span>
                        <span>REGEX + ENTROPY SCAN</span>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-black/70 p-3 text-[11px] space-y-1.5">
                        <div className="text-zinc-500">// Captured before public post</div>
                        <div className="text-rose-400 line-through opacity-75">
                          OPENAI_API_KEY=sk-proj-94f8aK2xLmQp001...
                        </div>
                        <div className="text-[#8ce619] font-bold">
                          OPENAI_API_KEY=[REDACTED:openai_secret]
                        </div>
                        <div className="text-rose-400 line-through opacity-75">
                          SUPABASE_SERVICE_ROLE=eyJhbGciOiJIUzI1Ni...
                        </div>
                        <div className="text-[#8ce619] font-bold">
                          SUPABASE_SERVICE_ROLE=[REDACTED:jwt_token]
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <div className="rounded-lg border border-[#8ce619]/40 bg-[#8ce619]/10 p-2.5 text-[#8ce619]">
                          <strong>EXIF Stripped</strong> · 0 GPS / Camera Leaks
                        </div>
                        <div className="rounded-lg border border-[#facc15]/40 bg-[#facc15]/10 p-2.5 text-[#facc15]">
                          <strong>Pre-Share Gate</strong> · Confirm Keys Hidden
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between font-mono text-[11px] text-[#9da694]">
                      <span className="inline-flex items-center gap-1.5 text-[#8ce619]">
                        <ShieldCheck className="h-4 w-4" /> Row Level Security on every table
                      </span>
                      <span>DOMPurify Sanitized</span>
                    </div>
                  </div>
                )}

                {currentBeat.id === 'give-get' && (
                  <div className="space-y-5">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {[
                        { label: 'Review #1 Complete', app: 'ReceiptRadar', pts: '+30 Karma', done: true },
                        { label: 'Review #2 Complete', app: 'ExplainTree', pts: '+30 Karma', done: pulseTick % 2 === 0 || true },
                      ].map((rev) => (
                        <div
                          key={rev.label}
                          className="rounded-xl border border-sky-400/40 bg-[#0d1419] p-3.5 space-y-1.5"
                        >
                          <div className="flex items-center justify-between font-mono text-[10px]">
                            <span className="text-sky-300 font-bold">{rev.label}</span>
                            <span className="text-[#8ce619]">{rev.pts}</span>
                          </div>
                          <div className="text-sm font-black text-white">{rev.app}</div>
                          <div className="font-mono text-[10px] text-[#c6cebf]">
                            Blunt UX feedback delivered ✔
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Spotlight Lift Bar */}
                    <div className="rounded-xl border border-[#facc15]/50 bg-[#14170e] p-4 space-y-3">
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="inline-flex items-center gap-1.5 font-black text-[#facc15]">
                          <Crown className="h-4 w-4" /> SPOTLIGHT RANK MULTIPLIER
                        </span>
                        <span className="text-[#8ce619] font-bold">2.10x ACTIVE BOOST</span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-black">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#8ce619] to-[#facc15] transition-all duration-700"
                          style={{ width: `${68 + (pulseTick % 26)}%` }}
                        />
                      </div>
                      <p className="text-xs text-[#d4dcd0]">
                        Your app rises straight onto the top Homepage Spotlight where every member sees it first.
                      </p>
                    </div>
                  </div>
                )}

                {currentBeat.id === 'sandbox' && (
                  <div className="space-y-5">
                    <div className="rounded-xl border border-dashed border-[#ff6242]/60 bg-[#130d0b] p-4 space-y-3">
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#ff866d]">
                          <Lock className="h-3.5 w-3.5" /> ISOLATED SANDBOX ORIGIN
                        </span>
                        <span className="text-[#8ce619]">46+ LIVE GAMES &amp; APPS</span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 font-mono text-[10px]">
                        <div className="rounded-lg border border-white/10 bg-black/60 p-2.5 text-center">
                          <Gamepad2 className="mx-auto h-4 w-4 text-[#8ce619]" />
                          <div className="mt-1 font-bold text-white">Play Live</div>
                          <div className="text-[9px] text-zinc-400">Zero cookies shared</div>
                        </div>
                        <div className="rounded-lg border border-white/10 bg-black/60 p-2.5 text-center">
                          <Trophy className="mx-auto h-4 w-4 text-[#facc15]" />
                          <div className="mt-1 font-bold text-white">Weekly Theme</div>
                          <div className="text-[9px] text-zinc-400">Free entry</div>
                        </div>
                        <div className="rounded-lg border border-white/10 bg-black/60 p-2.5 text-center">
                          <ShieldCheck className="mx-auto h-4 w-4 text-sky-400" />
                          <div className="mt-1 font-bold text-white">100% Yours</div>
                          <div className="text-[9px] text-zinc-400">Code &amp; IP kept</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between font-mono text-[11px] text-[#9da694]">
                      <span>Non-cashout community coins only</span>
                      <span className="text-[#facc15]">Remixes credit original maker</span>
                    </div>
                  </div>
                )}

                {/* Sticky Stage Footer Action */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2 font-mono text-[10px] text-[#9da694]">
                    <Clock className="h-3.5 w-3.5 text-[#8ce619]" />
                    <span>Built for real shipping cadence — zero filler</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#8ce619] px-4 py-2 text-xs font-black text-[#141711] transition hover:bg-[#facc15]"
                  >
                    Enter VibeRoom Free
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
