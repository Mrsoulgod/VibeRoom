import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Crop,
  Film,
  Heart,
  Layers,
  Lock,
  MessageSquare,
  Mic,
  MonitorUp,
  Scissors,
  ShieldCheck,
  Terminal,
  Video,
} from 'lucide-react';
import { KineticWords } from './KineticText.js';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function seg(p: number, start: number, end: number): number {
  return clamp01((p - start) / Math.max(0.0001, end - start));
}

/**
 * Tracks scroll progress [0 .. 1] across a tall sticky scrollytelling chapter.
 */
function useStickyChapterProgress(ref: React.RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const calc = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, -rect.top);
      setProgress(clamp01(scrolled / total));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(calc);
    };
    calc();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref]);

  return progress;
}

export function FeatureStories() {
  return (
    <div className="divide-y divide-[#8ce619]/10">
      <VibeConnectChapter />
      <CommunityMediaChapter />
      <SystemStudioChapter />
      <SecretReplayChapter />
    </div>
  );
}

/* ========================================================================== */
/* CHAPTER 1: 1-on-1 Live VibeConnect (Vox Collage + 1.5x/1x Video Split)     */
/* ========================================================================== */
function VibeConnectChapter() {
  const ref = useRef<HTMLElement | null>(null);
  const p = useStickyChapterProgress(ref);

  const wireT = seg(p, 0.08, 0.42);
  const splitT = seg(p, 0.28, 0.65);
  const chatT = seg(p, 0.64, 0.90);
  const cursorX = lerp(18, 72, seg(p, 0.45, 0.85));
  const cursorY = lerp(65, 32, seg(p, 0.45, 0.85));

  return (
    <section ref={ref} className="vibe-grid-bg relative min-h-[240vh]">
      <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] items-center overflow-hidden">
        {/* Ambient radial green glow */}
        <div
          className="pointer-events-none absolute right-10 top-1/4 h-96 w-96 rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(140,230,25,0.16), transparent 70%)',
            transform: `scale(${lerp(0.8, 1.25, p)})`,
          }}
        />

        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          {/* Left: Kinetic Word-by-Word Typography */}
          <div className="space-y-5 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8ce619]/35 bg-[#8ce619]/10 px-3 py-1 text-xs font-semibold text-[#8ce619]">
              <Video className="h-3.5 w-3.5" />
              <span>Chapter 01 · 1-on-1 VibeConnect</span>
              <span className="font-mono text-[10px] opacity-75">{Math.round(p * 100)}%</span>
            </div>

            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              <KineticWords
                text="One click pairs you into a live 1.5x screen share and video sprint."
                progress={p}
                start={0.02}
                end={0.55}
                highlightWords={['1.5x', 'screen', 'share', 'live']}
              />
            </h2>

            <p className="text-sm leading-relaxed text-[#a8b8a2] sm:text-base">
              <KineticWords
                text="Our matchmaking pairs complementary stack builders online. Share your code at full scale, keep your partner vertical, and toggle room chat only when you need to swap prompts."
                progress={p}
                start={0.28}
                end={0.86}
                highlightWords={['stack', 'vertical,', 'swap']}
              />
            </p>
          </div>

          {/* Right: Vox-Style Collage Stage */}
          <div className="relative lg:col-span-7">
            <div className="relative rounded-3xl border border-[#8ce619]/25 bg-[#080b07]/95 p-4 shadow-2xl sm:p-5">
              {/* Top Vox Cutout Index Cards connecting via SVG dashed wire */}
              <div className="relative mb-4 flex items-center justify-between gap-3">
                <div
                  className="clay-pill rounded-xl border border-[#8ce619]/35 px-3 py-2 text-xs transition-transform"
                  style={{ transform: `rotate(${lerp(-6, -1, splitT)}deg)` }}
                >
                  <div className="font-mono text-[10px] text-[#8ce619]">PLAYER A · CURSOR</div>
                  <div className="font-semibold text-white">React + Supabase</div>
                </div>

                {/* Animated SVG wire connecting two players */}
                <svg className="h-8 flex-1" viewBox="0 0 180 32" preserveAspectRatio="none">
                  <path
                    d="M 4 16 C 55 2, 125 30, 176 16"
                    fill="none"
                    stroke="#8ce619"
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                    strokeDashoffset={lerp(200, 0, wireT)}
                  />
                </svg>

                <div
                  className="clay-pill rounded-xl border border-[#8ce619]/35 px-3 py-2 text-xs transition-transform"
                  style={{ transform: `rotate(${lerp(6, 1, splitT)}deg)` }}
                >
                  <div className="font-mono text-[10px] text-[#9df32a]">PLAYER B · CLAUDE</div>
                  <div className="font-semibold text-white">94% Stack Match</div>
                </div>
              </div>

              {/* Main 1.5x + 1x Vertical Split Stage + Toggleable Chat */}
              <div className="relative flex h-64 gap-2.5 sm:h-72">
                {/* 1.5x Screen Share Collage Cutout */}
                <div
                  className="vox-halftone relative flex-[1.5] overflow-hidden rounded-2xl border border-[#8ce619]/35 bg-[#050705] p-3.5"
                  style={{
                    transform: `scale(${lerp(0.92, 1, splitT)})`,
                    opacity: 0.35 + splitT * 0.65,
                  }}
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="rounded bg-[#8ce619] px-2 py-0.5 font-mono font-bold text-[#050a03]">
                      1.5x SCREEN SHARE
                    </span>
                    <div className="flex h-3 items-end gap-0.5">
                      {[0.1, 0.35, 0.2, 0.45].map((d, idx) => (
                        <span
                          key={idx}
                          style={{ animationDelay: `${d}s` }}
                          className="animate-wave h-full w-1 rounded-full bg-[#8ce619]"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 space-y-2 rounded-xl border border-white/10 bg-[#0b0f0a]/95 p-3 font-mono text-[11px]">
                    <div className="text-[#9df32a]">+ export async function matchPair() &#123;</div>
                    <div className="text-zinc-300">  const overlap = intersect(a.stack, b.stack);</div>
                    <div className="text-zinc-400">  return startWebRTCRoom(overlap);</div>
                    <div className="text-[#8ce619]">&#125;</div>
                  </div>

                  {/* Animated Vox Cursor Pointer moving across shared screen */}
                  <div
                    className="pointer-events-none absolute flex items-center gap-1 rounded-full bg-[#8ce619] px-2 py-0.5 text-[9px] font-bold text-[#050a03] shadow-lg"
                    style={{ left: `${cursorX}%`, top: `${cursorY}%` }}
                  >
                    <span>↗ @kai_synth</span>
                  </div>
                </div>

                {/* 1x Full Vertical Video Cutout */}
                <div
                  className="relative flex flex-1 flex-col justify-between rounded-2xl border border-white/15 bg-[#0a0e09] p-3"
                  style={{
                    transform: `translateY(${lerp(20, 0, splitT)}px)`,
                    opacity: 0.3 + splitT * 0.7,
                  }}
                >
                  <span className="font-mono text-[10px] text-[#8ce619]">1x VERTICAL CAM</span>
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#8ce619]/40 bg-[#8ce619]/15 text-base font-extrabold text-[#9df32a]">
                    YOU
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-400">
                    <span>15:00 Sprint</span>
                    <span className="h-2 w-2 rounded-full bg-[#8ce619] animate-soft-pulse" />
                  </div>
                </div>

                {/* Slide-Out Chat Drawer */}
                <div
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#8ce619]/35 bg-[#0c120a] transition-all duration-300"
                  style={{
                    width: `${Math.round(chatT * 165)}px`,
                    padding: chatT > 0.1 ? '10px' : '0px',
                    opacity: chatT,
                    borderWidth: chatT > 0.05 ? '1px' : '0px',
                  }}
                >
                  <div className="font-mono text-[10px] font-bold text-[#8ce619]">CHAT PANEL</div>
                  <div className="space-y-1.5 text-[10px]">
                    <div className="rounded-lg bg-white/10 p-2 text-zinc-200">
                      Swap line 14 to Zod parse!
                    </div>
                    <div className="rounded-lg bg-[#8ce619] p-2 font-semibold text-[#050a03]">
                      Prompt swapped
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Zoom Dock */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 border-t border-white/[0.08] pt-3">
                <span className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#050705] px-3 py-1.5 text-[10px] text-zinc-200">
                  <Mic className="h-3 w-3 text-[#8ce619]" /> Mute
                </span>
                <span className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#050705] px-3 py-1.5 text-[10px] text-zinc-200">
                  <MonitorUp className="h-3 w-3 text-[#8ce619]" /> Share Screen
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-[10px] font-bold transition ${
                    chatT > 0.3
                      ? 'border-[#8ce619] bg-[#8ce619] text-[#050a03]'
                      : 'border-white/10 bg-[#050705] text-zinc-300'
                  }`}
                >
                  <MessageSquare className="h-3 w-3" /> Chat
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ========================================================================== */
/* CHAPTER 2: Community & Instagram Media Studio (Vox Collage Animation)      */
/* ========================================================================== */
function CommunityMediaChapter() {
  const ref = useRef<HTMLElement | null>(null);
  const p = useStickyChapterProgress(ref);

  const cropT = seg(p, 0.15, 0.50);
  const trimT = seg(p, 0.35, 0.72);
  const stampT = seg(p, 0.68, 0.92);
  const likesCount = Math.round(lerp(12, 64, seg(p, 0.45, 0.95)));

  return (
    <section ref={ref} className="vibe-grid-bg relative min-h-[240vh] bg-[#070906]">
      <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] items-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          {/* Left: Vox Collage Media Cutting Mat */}
          <div className="order-2 relative lg:order-1 lg:col-span-7">
            <div className="relative rounded-3xl border border-[#8ce619]/25 bg-[#090d08]/95 p-5 shadow-2xl">
              {/* Top Ruler Strip */}
              <div className="mb-3 flex items-center justify-between font-mono text-[10px] text-[#8ce619]">
                <span className="inline-flex items-center gap-1.5">
                  <Film className="h-3.5 w-3.5" />
                  MEDIA STUDIO · FRAME &amp; TRIM
                </span>
                <span>{cropT > 0.5 ? 'ASPECT 4:5 · COVER CAPTURED' : 'ASPECT 16:9 · RAW'}</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-12">
                {/* Tilted Polaroid Cutout Video Frame */}
                <div className="vox-halftone relative flex items-center justify-center rounded-2xl border border-white/10 bg-[#050705] p-4 sm:col-span-7">
                  <div
                    className="relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#8ce619]/60 bg-gradient-to-br from-[#192c12] to-[#080d07] p-3 shadow-2xl transition-all duration-300"
                    style={{
                      width: `${lerp(100, 72, cropT)}%`,
                      height: '190px',
                      transform: `rotate(${lerp(-3, 0, cropT)}deg)`,
                      filter: `contrast(${Math.round(lerp(95, 118, trimT))}%) saturate(${Math.round(
                        lerp(95, 116, trimT)
                      )}%)`,
                    }}
                  >
                    <div className="flex items-center justify-between text-[9px] font-mono text-[#9df32a]">
                      <span>DEMO_REEL.MP4</span>
                      <Crop className="h-3 w-3" />
                    </div>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#8ce619] text-[#050a03] shadow-lg shadow-[#8ce619]/30">
                      <span className="ml-0.5 h-0 w-0 border-y-[7px] border-y-transparent border-l-[12px] border-l-[#050a03]" />
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/50">
                      <div
                        className="h-full bg-[#8ce619]"
                        style={{ width: `${Math.round(trimT * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Stacked Vox Reaction Cutouts */}
                <div className="flex flex-col justify-between space-y-3 sm:col-span-5">
                  <div className="rounded-2xl border border-white/10 bg-[#060806] p-3.5 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">@mira_vibes</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#8ce619]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#8ce619]">
                        <Heart className="h-3 w-3 fill-[#8ce619]" /> {likesCount}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#98a692]">
                      &ldquo;Shipped Safari iOS EXIF orientation fix + trimmed walkthrough.&rdquo;
                    </p>
                  </div>

                  {/* Trim Indicator */}
                  <div className="rounded-2xl border border-white/10 bg-[#060806] p-3 text-[11px] space-y-1.5">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#8ce619]">
                      <Scissors className="h-3 w-3" />
                      TRIM: {lerp(0, 2.4, trimT).toFixed(1)}s — {lerp(18, 11.8, trimT).toFixed(1)}s
                    </div>
                    <div className="relative h-4 overflow-hidden rounded bg-white/[0.06]">
                      <div
                        className="absolute inset-y-0 border-x-2 border-[#8ce619] bg-[#8ce619]/30"
                        style={{
                          left: `${lerp(0, 15, trimT)}%`,
                          right: `${lerp(0, 28, trimT)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Stamped Adopted Proposal */}
                  <div
                    className="rounded-2xl border-2 border-[#8ce619] bg-[#8ce619]/15 p-3 text-xs transition-all duration-300"
                    style={{
                      opacity: stampT,
                      transform: `scale(${lerp(1.25, 1, stampT)}) rotate(${lerp(-8, -2, stampT)}deg)`,
                    }}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] font-extrabold text-[#9df32a]">
                      <span>PROPOSAL ADOPTED</span>
                      <Check className="h-3.5 w-3.5" />
                    </div>
                    <div className="mt-1 text-[11px] text-white">+15 Builder XP awarded</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Kinetic Typography */}
          <div className="order-1 space-y-5 lg:order-2 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8ce619]/35 bg-[#8ce619]/10 px-3 py-1 text-xs font-semibold text-[#8ce619]">
              <Film className="h-3.5 w-3.5" />
              <span>Chapter 02 · Community &amp; Media Studio</span>
              <span className="font-mono text-[10px] opacity-75">{Math.round(p * 100)}%</span>
            </div>

            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              <KineticWords
                text="Crop frames, trim demo clips, and adopt ideas straight from your feed."
                progress={p}
                start={0.02}
                end={0.55}
                highlightWords={['crop', 'trim', 'adopt', 'ideas']}
              />
            </h2>

            <p className="text-sm leading-relaxed text-[#a8b8a2] sm:text-base">
              <KineticWords
                text="Share real build progress with Instagram-grade frame, filter, and cover-frame controls. Builders click your profile, like updates, comment, and propose concrete improvements."
                progress={p}
                start={0.28}
                end={0.86}
                highlightWords={['instagram-grade', 'profile,', 'propose']}
              />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ========================================================================== */
/* CHAPTER 3: System Studio & Clean-Code Quality Gates                        */
/* ========================================================================== */
function SystemStudioChapter() {
  const ref = useRef<HTMLElement | null>(null);
  const p = useStickyChapterProgress(ref);
  const snapT = seg(p, 0.20, 0.72);
  const readiness = Math.round(lerp(32, 100, seg(p, 0.15, 0.88)));

  return (
    <section ref={ref} className="vibe-grid-bg relative min-h-[230vh]">
      <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] items-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          {/* Left: Kinetic Typography */}
          <div className="space-y-5 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8ce619]/35 bg-[#8ce619]/10 px-3 py-1 text-xs font-semibold text-[#8ce619]">
              <Layers className="h-3.5 w-3.5" />
              <span>Chapter 03 · System Studio</span>
              <span className="font-mono text-[10px] opacity-75">{Math.round(p * 100)}%</span>
            </div>

            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              <KineticWords
                text="Snap chaotic AI prototypes into clean, vertical-slice architecture."
                progress={p}
                start={0.02}
                end={0.55}
                highlightWords={['clean,', 'vertical-slice', 'architecture.']}
              />
            </h2>

            <p className="text-sm leading-relaxed text-[#a8b8a2] sm:text-base">
              <KineticWords
                text="Pair collaborative Yjs system diagrams with curated RLS and rate-limit blueprints. Every unchecked quality gate generates a crisp refactor prompt for Cursor."
                progress={p}
                start={0.28}
                end={0.86}
                highlightWords={['yjs', 'rls', 'refactor']}
              />
            </p>
          </div>

          {/* Right: Spaghetti -> Clean Architecture Collage */}
          <div className="lg:col-span-7">
            <div className="vibe-surface-grad rounded-3xl border border-[#8ce619]/25 p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#8ce619]">
                  CLEAN-CODE QUALITY GATE
                </span>
                <span className="font-mono text-2xl font-extrabold text-[#9df32a]">
                  {readiness}%
                </span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="vibe-accent-grad h-full transition-all duration-100"
                  style={{ width: `${readiness}%` }}
                />
              </div>

              <div className="grid gap-3.5 sm:grid-cols-3">
                {[
                  {
                    title: '01. Zod Schema',
                    messy: 'any JSON body',
                    clean: 'Typed boundary',
                    tilt: -7,
                    t: seg(p, 0.15, 0.45),
                  },
                  {
                    title: '02. Edge Gate',
                    messy: 'Unbounded POST',
                    clean: 'Turnstile + RL',
                    tilt: 6,
                    t: seg(p, 0.38, 0.68),
                  },
                  {
                    title: '03. Postgres RLS',
                    messy: 'Open select *',
                    clean: 'Deny by default',
                    tilt: -5,
                    t: seg(p, 0.58, 0.88),
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className={`rounded-2xl border p-4 transition-colors duration-300 ${
                      card.t > 0.75
                        ? 'border-[#8ce619]/60 bg-[#8ce619]/12 text-white'
                        : 'border-white/10 bg-[#060806] text-zinc-400'
                    }`}
                    style={{
                      transform: `rotate(${lerp(card.tilt, 0, snapT)}deg) translateY(${lerp(
                        18,
                        0,
                        card.t
                      )}px)`,
                    }}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{card.title}</span>
                      {card.t > 0.75 && <Check className="h-4 w-4 text-[#8ce619]" />}
                    </div>
                    <div className="mt-2 font-mono text-[10px]">
                      {card.t > 0.75 ? (
                        <span className="text-[#9df32a]">{card.clean}</span>
                      ) : (
                        <span className="text-rose-300/80 line-through">{card.messy}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ========================================================================== */
/* CHAPTER 4: Secret Scrubbing Laser + Chronological Replay Filmstrip         */
/* ========================================================================== */
function SecretReplayChapter() {
  const ref = useRef<HTMLElement | null>(null);
  const p = useStickyChapterProgress(ref);

  const scanPos = lerp(8, 92, seg(p, 0.10, 0.65));
  const scrubbed = p > 0.42;
  const activeSnap = Math.min(4, Math.max(1, Math.round(1 + seg(p, 0.45, 0.92) * 3)));

  return (
    <section ref={ref} className="vibe-grid-bg relative min-h-[230vh] bg-[#070906]">
      <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] items-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          {/* Left: Vox Redaction Tape + Replay Filmstrip */}
          <div className="order-2 lg:order-1 lg:col-span-7">
            <div className="vibe-surface-grad relative overflow-hidden rounded-3xl border border-[#8ce619]/25 p-5 shadow-2xl space-y-5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <ShieldCheck className="h-4 w-4 text-[#8ce619]" />
                  Secret Scrubber &amp; Replay Timeline
                </span>
                <span className="rounded-full bg-[#8ce619]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#9df32a]">
                  {scrubbed ? '2 SECRETS SCRUBBED' : 'SCANNING STREAM'}
                </span>
              </div>

              {/* Scanning Laser Beam over Prompt Tape */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#050705] p-4 font-mono text-xs space-y-2.5">
                <div
                  className="pointer-events-none absolute inset-y-0 w-1 bg-[#8ce619] shadow-[0_0_24px_6px_rgba(140,230,25,0.65)]"
                  style={{ left: `${scanPos}%` }}
                />

                <div>
                  OPENAI_KEY=
                  <span
                    className={`rounded px-1.5 py-0.5 transition ${
                      scrubbed ? 'bg-[#8ce619]/20 text-[#9df32a]' : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {scrubbed ? '[REDACTED:openai_key]' : 'sk-proj-94Kx...88Pq'}
                  </span>
                </div>
                <div>
                  DATABASE_URL=
                  <span
                    className={`rounded px-1.5 py-0.5 transition ${
                      scrubbed ? 'bg-[#8ce619]/20 text-[#9df32a]' : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {scrubbed ? '[REDACTED:connection_string]' : 'postgres://admin:secret@db'}
                  </span>
                </div>
              </div>

              {/* Chronological Replay Filmstrip */}
              <div className="space-y-2">
                <div className="flex justify-between font-mono text-[10px] text-[#98a692]">
                  <span>REPLAY FILMSTRIP</span>
                  <span className="text-[#8ce619]">SNAPSHOT #{activeSnap} / 4</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((num) => (
                    <div
                      key={num}
                      className={`rounded-xl border p-2.5 text-center font-mono text-[10px] transition ${
                        num <= activeSnap
                          ? 'border-[#8ce619]/60 bg-[#8ce619]/15 text-[#9df32a]'
                          : 'border-white/10 bg-[#060806] text-zinc-600'
                      }`}
                    >
                      v0.{num}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Kinetic Typography */}
          <div className="order-1 space-y-5 lg:order-2 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8ce619]/35 bg-[#8ce619]/10 px-3 py-1 text-xs font-semibold text-[#8ce619]">
              <Lock className="h-3.5 w-3.5" />
              <span>Chapter 04 · Security &amp; Replay</span>
              <span className="font-mono text-[10px] opacity-75">{Math.round(p * 100)}%</span>
            </div>

            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              <KineticWords
                text="Every prompt scrubbed. Every snapshot replayed chronologically."
                progress={p}
                start={0.02}
                end={0.55}
                highlightWords={['scrubbed.', 'chronologically.']}
              />
            </h2>

            <p className="text-sm leading-relaxed text-[#a8b8a2] sm:text-base">
              <KineticWords
                text="Regex and Shannon entropy intercept leaked tokens before anything goes public, EXIF metadata is stripped from every photo, and late joiners can replay your exact build timeline."
                progress={p}
                start={0.28}
                end={0.86}
                highlightWords={['entropy', 'exif', 'replay']}
              />
            </p>

            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8ce619]">
              <Terminal className="h-4 w-4" />
              <span>Includes Publisher CLI + Browser Extension</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
