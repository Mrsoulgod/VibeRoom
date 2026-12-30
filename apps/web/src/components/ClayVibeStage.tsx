import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  Layers,
  MessageCircle,
  MessageSquare,
  Mic,
  ShieldCheck,
  TrendingUp,
  Users,
  Video,
} from 'lucide-react';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function segment(progress: number, start: number, end: number): number {
  return clamp01((progress - start) / Math.max(0.0001, end - start));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface CollageAppItem {
  id: string;
  name: string;
  category: string;
  builtWith: string;
  audience: string;
  deployedUrl: string;
  whatsappLabel: string;
  features: string[];
  critiqueNote: string;
  accent: string;
  metricLabel: string;
  metricValue: string;
}

const COLLAGE_APPS: CollageAppItem[] = [
  {
    id: 'ledgerpulse',
    name: 'LedgerPulse',
    category: 'Fintech SaaS',
    builtWith: 'Claude Code',
    audience: 'Freelancers & Boutique Studios',
    deployedUrl: 'ledgerpulse.vercel.app',
    whatsappLabel: 'WhatsApp Beta Group',
    features: ['GST Invoice OCR', 'Cashflow Runway', 'Client Payment Links'],
    critiqueNote: 'Needs UX review on mobile invoice approval flow',
    accent: '#8ce619',
    metricLabel: 'MRR Forecast',
    metricValue: '+28.4%',
  },
  {
    id: 'explaintree',
    name: 'ExplainTree',
    category: 'DevTool',
    builtWith: 'Cursor',
    audience: 'Backend & Postgres Teams',
    deployedUrl: 'explaintree.dev',
    whatsappLabel: 'WhatsApp Dev Thread',
    features: ['EXPLAIN Flamegraph', 'Seq-Scan Detector', 'Index Recommender'],
    critiqueNote: 'Looking for help optimizing D3 zoom performance',
    accent: '#facc15',
    metricLabel: 'Query Speedup',
    metricValue: '14.2x',
  },
  {
    id: 'clinicsync',
    name: 'ClinicSync AI',
    category: 'HealthTech',
    builtWith: 'Antigravity',
    audience: 'Independent Clinics & Therapists',
    deployedUrl: 'clinicsync.app',
    whatsappLabel: 'WhatsApp Tester Line',
    features: ['Patient Intake Forms', 'Slot Follow-Ups', 'Insurance Checklists'],
    critiqueNote: 'Testing receptionist onboarding clarity in 60s',
    accent: '#38bdf8',
    metricLabel: 'No-Show Drop',
    metricValue: '-41%',
  },
  {
    id: 'dropcart',
    name: 'DropCart Studio',
    category: 'E-Commerce',
    builtWith: 'Lovable',
    audience: 'D2C Storefront Founders',
    deployedUrl: 'dropcart.shop',
    whatsappLabel: 'WhatsApp Store Ops',
    features: ['1-Page Checkout', 'Bundle Upsells', 'WhatsApp Order Alerts'],
    critiqueNote: 'Roast cart drawer contrast & mobile thumb reach',
    accent: '#fb923c',
    metricLabel: 'Checkout Lift',
    metricValue: '+19.8%',
  },
];

interface ClayVibeStageProps {
  /** Scroll progress across the Hero section [0 .. 1] */
  progress: number;
}

/**
 * Spatial 3D Box-Collage Choreography:
 * Combines continuous subtle motion, pointer-reactive perspective tilt, animated SVG data-ribbons,
 * and scroll-linked fan-out across 4 real app categories + a live 1-on-1 screen-share critique stage.
 */
export function ClayVibeStage({ progress }: ClayVibeStageProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [userPinned, setUserPinned] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [pulseTick, setPulseTick] = useState(0);

  // Smooth autonomous cycle when user hasn't manually pinned an app card
  useEffect(() => {
    const interval = window.setInterval(() => {
      setPulseTick((t) => (t + 1) % 100);
      if (!userPinned) {
        setSelectedIdx((i) => (i + 1) % COLLAGE_APPS.length);
      }
    }, 3400);
    return () => window.clearInterval(interval);
  }, [userPinned]);

  // Synchronize with deep scroll only if not manually pinned
  useEffect(() => {
    if (userPinned || progress < 0.08) return;
    const mapped = Math.min(
      COLLAGE_APPS.length - 1,
      Math.floor(progress * COLLAGE_APPS.length)
    );
    setSelectedIdx(mapped);
  }, [progress, userPinned]);

  const fanT = easeOutCubic(segment(progress, 0.0, 0.55));
  const roomT = easeOutCubic(segment(progress, 0.25, 0.8));
  const activeApp = COLLAGE_APPS[selectedIdx]!;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({ rx: -ny * 5, ry: nx * 6 });
  };

  const handlePointerLeave = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-[530px] w-full overflow-hidden bg-[#090c08] px-4 py-7 select-none sm:px-6 lg:px-8"
      style={{ perspective: '1600px' }}
    >
      {/* Subtle Isometric Architectural Grid Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(rgba(140,230,25,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(140,230,25,0.14) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
          maskImage: 'radial-gradient(ellipse at center, black 45%, transparent 90%)',
        }}
      />

      {/* Ambient Kinetic Glows */}
      <div
        className="animate-drift-glow pointer-events-none absolute left-1/4 top-10 h-80 w-80 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(140,230,25,0.22) 0%, transparent 70%)' }}
      />
      <div
        className="animate-drift-glow pointer-events-none absolute right-1/4 bottom-6 h-80 w-80 rounded-full blur-3xl"
        style={{
          animationDelay: '2.2s',
          background: 'radial-gradient(circle, rgba(250,204,21,0.18) 0%, transparent 70%)',
        }}
      />

      {/* Animated SVG Signal Wires Connecting Collage Tiles to Central Vibe Bar Stage */}
      <svg
        viewBox="0 0 1200 520"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
      >
        <defs>
          <linearGradient id="collageRibbonA" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8ce619" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#8ce619" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#facc15" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="collageRibbonB" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#facc15" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#8ce619" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        <path
          d="M 270 125 C 345 125, 340 215, 415 215"
          fill="none"
          stroke="url(#collageRibbonA)"
          strokeWidth="2"
          strokeDasharray="8 8"
          className="animate-packet-flow"
        />
        <path
          d="M 270 395 C 345 395, 340 315, 415 315"
          fill="none"
          stroke="url(#collageRibbonA)"
          strokeWidth="2"
          strokeDasharray="8 8"
          className="animate-packet-flow"
        />
        <path
          d="M 930 135 C 855 135, 860 220, 785 220"
          fill="none"
          stroke="url(#collageRibbonB)"
          strokeWidth="2"
          strokeDasharray="8 8"
          className="animate-packet-flow"
        />
        <path
          d="M 930 395 C 855 395, 860 320, 785 320"
          fill="none"
          stroke="url(#collageRibbonB)"
          strokeWidth="2"
          strokeDasharray="8 8"
          className="animate-packet-flow"
        />
      </svg>

      {/* 3D INTERACTIVE BOX-COLLAGE LAYOUT */}
      <div
        className="relative z-10 grid items-center gap-4 lg:grid-cols-12"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* LEFT COLLAGE WING: 2 Interactive App Boxes */}
        <div className="space-y-4 lg:col-span-3">
          {COLLAGE_APPS.slice(0, 2).map((app, i) => {
            const active = selectedIdx === i;
            const tx = lerp(i === 0 ? 18 : 26, 0, fanT);
            const rot = lerp(i === 0 ? -4.5 : 3.5, i === 0 ? -1.5 : 1.2, fanT);
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => {
                  setUserPinned(true);
                  setSelectedIdx(i);
                }}
                style={{
                  transform: `translate3d(${tx}px, 0, ${active ? 24 : 0}px) rotate(${rot}deg)`,
                  transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease',
                }}
                className={`group w-full rounded-2xl border p-3.5 text-left backdrop-blur-md ${
                  active
                    ? 'border-[#8ce619] bg-[#141d10]/95 shadow-[0_14px_34px_rgba(140,230,25,0.2)]'
                    : 'border-white/15 bg-[#10140f]/90 hover:border-[#8ce619]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[9px]">
                  <span
                    className="rounded px-1.5 py-0.5 font-black text-[#141711]"
                    style={{ backgroundColor: app.accent }}
                  >
                    {app.category}
                  </span>
                  <span className="text-[#9da694]">{app.builtWith}</span>
                </div>

                {/* Mini Live Visual Widget inside Collage Tile */}
                <div className="mt-2.5 flex items-end justify-between rounded-xl border border-white/10 bg-[#070a06] px-2.5 py-2">
                  <div>
                    <div className="text-xs font-black text-white">{app.name}</div>
                    <div className="font-mono text-[9px] text-[#8ce619]">{app.deployedUrl}</div>
                  </div>
                  {i === 0 ? (
                    <svg viewBox="0 0 64 26" className="h-7 w-16 overflow-visible">
                      <path
                        d="M2 22 L16 15 L28 18 L44 8 L62 3"
                        fill="none"
                        stroke="#8ce619"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle cx="62" cy="3" r="3" fill="#facc15" />
                    </svg>
                  ) : (
                    <div className="flex items-end gap-1 h-6">
                      {[10, 22, 14, 24, 18].map((h, barIdx) => (
                        <span
                          key={barIdx}
                          className="w-1.5 rounded-t bg-[#facc15]"
                          style={{
                            height: `${Math.max(8, (h + ((pulseTick + barIdx * 3) % 6)))}px`,
                            transition: 'height 400ms ease',
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-2 flex items-center justify-between text-[10px] text-[#c6cebf]">
                  <span className="truncate">For: {app.audience}</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 text-[#8ce619] opacity-70 group-hover:opacity-100" />
                </div>
              </button>
            );
          })}
        </div>

        {/* CENTER HERO STAGE: LIVE VIBE BAR MULTI-APP WINDOW + 1-ON-1 CRITIQUE CARD */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-2xl border-2 border-[#8ce619]/45 bg-[#0d120b]/95 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
            {/* Subtle Animated Scanline Sheen */}
            <div className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-[#8ce619]/10 to-transparent" />

            {/* Window Chrome Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff6242]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#facc15]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#8ce619]" />
                <span className="ml-1 font-mono text-[10px] font-black tracking-wider text-white">
                  VIBE BAR APP WINDOW
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[9px]">
                {COLLAGE_APPS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setUserPinned(true);
                      setSelectedIdx(idx);
                    }}
                    className={`rounded-md px-2 py-0.5 font-bold transition ${
                      selectedIdx === idx
                        ? 'bg-[#8ce619] text-[#141711]'
                        : 'border border-white/10 bg-white/[0.04] text-[#9da694] hover:text-white'
                    }`}
                  >
                    {item.category.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Focused App Card inside Window (animates cleanly per selection) */}
            <div key={activeApp.id} className="animate-fade-up mt-3.5 grid gap-3 sm:grid-cols-12">
              {/* Thumbnail + Deployed / WhatsApp Links */}
              <div className="sm:col-span-6 flex flex-col justify-between rounded-xl border border-white/12 bg-[#070a06] p-3 space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-[9px]">
                    <span
                      className="rounded px-2 py-0.5 font-black text-[#141711]"
                      style={{ backgroundColor: activeApp.accent }}
                    >
                      {activeApp.category}
                    </span>
                    <span className="text-[#9da694]">Built with {activeApp.builtWith}</span>
                  </div>

                  {/* Thumbnail Canvas */}
                  <div className="relative overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-[#162112] via-[#0b0e09] to-[#19160a] p-3">
                    <div className="flex items-center justify-between text-[9px] font-mono text-[#9da694]">
                      <span>APP THUMBNAIL</span>
                      <span className="font-bold text-[#8ce619]">
                        {activeApp.metricLabel}: {activeApp.metricValue}
                      </span>
                    </div>
                    <div className="mt-2 font-display text-lg font-black text-white">
                      {activeApp.name}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-[#facc15]">
                      <Users className="h-3 w-3 shrink-0" />
                      <span className="truncate">For: {activeApp.audience}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 font-mono text-[9px]">
                  <div className="flex items-center justify-center gap-1 rounded-lg border border-[#8ce619]/40 bg-[#8ce619]/10 py-1.5 font-bold text-[#8ce619]">
                    <ExternalLink className="h-2.5 w-2.5" />
                    <span className="truncate">{activeApp.deployedUrl}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/10 py-1.5 font-bold text-emerald-300">
                    <MessageCircle className="h-2.5 w-2.5" />
                    <span className="truncate">{activeApp.whatsappLabel}</span>
                  </div>
                </div>
              </div>

              {/* Core Features + Critique Room State */}
              <div className="sm:col-span-6 flex flex-col justify-between space-y-2.5">
                <div className="rounded-xl border border-white/12 bg-[#111610] p-3 space-y-2">
                  <div className="font-mono text-[9px] font-bold uppercase text-[#9da694]">
                    Core Features
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeApp.features.map((feat) => (
                      <span
                        key={feat}
                        className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#080b07] px-2 py-0.5 text-[10px] font-medium text-[#f3efe4]"
                      >
                        <CheckCircle2 className="h-2.5 w-2.5 text-[#8ce619]" />
                        {feat}
                      </span>
                    ))}
                  </div>
                  <div className="border-t border-white/10 pt-2 text-[10px] text-[#c6cebf]">
                    <span className="font-bold text-[#facc15]">Help Wanted: </span>
                    {activeApp.critiqueNote}
                  </div>
                </div>

                {/* Live 1v1 Pairing Strip */}
                <div
                  className="rounded-xl border border-[#8ce619]/35 bg-[#090e07] p-2.5 space-y-1.5"
                  style={{ opacity: 0.72 + roomT * 0.28 }}
                >
                  <div className="flex items-center justify-between font-mono text-[9px]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#8ce619]">
                      <Video className="h-3 w-3" />
                      1-ON-1 TABLE READY
                    </span>
                    <span className="text-[#facc15]">64 Shards · Live Chat</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-[#141a11] px-2.5 py-1.5 text-[10px] text-white">
                    <span>Click &quot;Critique / Help Live&quot; → screen share</span>
                    <span className="rounded bg-[#8ce619] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#141711]">
                      JOIN
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLLAGE WING: AI / E-Commerce Boxes + Live Audio & Secret Guard */}
        <div className="space-y-4 lg:col-span-3">
          {COLLAGE_APPS.slice(2, 4).map((app, idx) => {
            const globalIdx = idx + 2;
            const active = selectedIdx === globalIdx;
            const tx = lerp(idx === 0 ? -18 : -24, 0, fanT);
            const rot = lerp(idx === 0 ? 4.2 : -3.2, idx === 0 ? 1.5 : -1.2, fanT);
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => {
                  setUserPinned(true);
                  setSelectedIdx(globalIdx);
                }}
                style={{
                  transform: `translate3d(${tx}px, 0, ${active ? 24 : 0}px) rotate(${rot}deg)`,
                  transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease',
                }}
                className={`group w-full rounded-2xl border p-3.5 text-left backdrop-blur-md ${
                  active
                    ? 'border-[#facc15] bg-[#17160d]/95 shadow-[0_14px_34px_rgba(250,204,21,0.18)]'
                    : 'border-white/15 bg-[#10140f]/90 hover:border-[#facc15]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[9px]">
                  <span
                    className="rounded px-1.5 py-0.5 font-black text-[#141711]"
                    style={{ backgroundColor: app.accent }}
                  >
                    {app.category}
                  </span>
                  <span className="text-[#9da694]">{app.builtWith}</span>
                </div>

                <div className="mt-2.5 flex items-center justify-between rounded-xl border border-white/10 bg-[#070a06] px-2.5 py-2">
                  <div>
                    <div className="text-xs font-black text-white">{app.name}</div>
                    <div className="font-mono text-[9px] text-[#facc15]">{app.deployedUrl}</div>
                  </div>
                  {idx === 0 ? (
                    <Cpu className="h-5 w-5 text-sky-400" />
                  ) : (
                    <TrendingUp className="h-5 w-5 text-orange-400" />
                  )}
                </div>

                <div className="mt-2 flex items-center justify-between text-[10px] text-[#c6cebf]">
                  <span className="truncate">For: {app.audience}</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 text-[#facc15] opacity-70 group-hover:opacity-100" />
                </div>
              </button>
            );
          })}

          {/* Compact Live Call & Secret Scrub Status Cutout */}
          <div className="rounded-2xl border border-[#8ce619]/30 bg-[#0d120b]/95 p-3 font-mono text-[9px] space-y-1.5">
            <div className="flex items-center justify-between text-[#8ce619]">
              <span className="inline-flex items-center gap-1 font-bold">
                <ShieldCheck className="h-3 w-3" />
                SECRET SCRUBBER ACTIVE
              </span>
              <span className="inline-flex items-center gap-1 text-[#facc15]">
                <Mic className="h-3 w-3" /> LIVE
              </span>
            </div>
            <div className="flex items-center justify-between rounded bg-[#070906] px-2 py-1 text-zinc-300">
              <span className="inline-flex items-center gap-1">
                <Code2 className="h-3 w-3 text-[#8ce619]" />
                KEY=[REDACTED]
              </span>
              <span className="inline-flex items-center gap-1 text-[#8ce619]">
                <MessageSquare className="h-3 w-3" />
                +10 Karma
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Hint Strip */}
      <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-[10px] text-[#9da694]">
        <span className="inline-flex items-center gap-1.5 text-white">
          <Layers className="h-3.5 w-3.5 text-[#8ce619]" />
          Click any app card above to inspect its thumbnail, deployed/WhatsApp links, features &amp; target users
        </span>
        <span className="text-[#facc15]">
          {userPinned ? 'Custom selection pinned' : 'Auto-cycling live showcase · scroll to fan collage'}
        </span>
      </div>
    </div>
  );
}
