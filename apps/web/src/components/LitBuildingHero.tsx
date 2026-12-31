import React, { useEffect, useState } from 'react';
import { ArrowRight, BellRing, Check, Coffee } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';

interface BuildingWindow {
  id: string;
  floor: string;
  handle: string;
  project: string;
  mood: string;
  lit: boolean;
  tone: 'amber' | 'lime' | 'sky';
  knockReply: string;
}

const WINDOWS: BuildingWindow[] = [
  {
    id: 'w-4a',
    floor: '4F · Apt 4A',
    handle: 'mira_vibes',
    project: 'ReceiptRadar OCR — fixing iOS photo rotation',
    mood: 'Coffee #3 · Deep Focus',
    lit: true,
    tone: 'amber',
    knockReply: 'Door cracked open — "come check my SVG overlay!"',
  },
  {
    id: 'w-4b',
    floor: '4F · Apt 4B',
    handle: 'sleeping',
    project: 'Lights off',
    mood: 'Asleep',
    lit: false,
    tone: 'amber',
    knockReply: '',
  },
  {
    id: 'w-4c',
    floor: '4F · Apt 4C',
    handle: 'kai_synth',
    project: 'ChordSketch — WebMIDI drum sequencer',
    mood: 'Polishing UI · Playable',
    lit: true,
    tone: 'lime',
    knockReply: 'Headphones half off — "hop in and test the synth!"',
  },
  {
    id: 'w-3a',
    floor: '3F · Apt 3A',
    handle: 'devon_db',
    project: 'ExplainTree — Postgres query flamegraph',
    mood: 'Stuck on D3 zoom',
    lit: true,
    tone: 'sky',
    knockReply: 'Waves from terminal — "pls help me debug zoom!"',
  },
  {
    id: 'w-3b',
    floor: '3F · Apt 3B',
    handle: 'sara_ux',
    project: 'ClinicSync — patient intake flow v2',
    mood: 'Needs blunt UX roast',
    lit: true,
    tone: 'amber',
    knockReply: 'Slides over a stool — "roast the onboarding!"',
  },
  {
    id: 'w-3c',
    floor: '3F · Apt 3C',
    handle: 'quiet',
    project: 'Lights off',
    mood: 'AFK',
    lit: false,
    tone: 'amber',
    knockReply: '',
  },
  {
    id: 'w-2a',
    floor: '2F · Apt 2A',
    handle: 'leo_arcade',
    project: 'Capybara Food Delivery — level 4 physics',
    mood: 'Testing controllers',
    lit: true,
    tone: 'lime',
    knockReply: 'Tosses a gamepad — "try beating 200 pts!"',
  },
  {
    id: 'w-2b',
    floor: '2F · Apt 2B',
    handle: 'aria_ops',
    project: 'LedgerPulse — WhatsApp invoice bot',
    mood: 'Just deployed · 0 sleep',
    lit: true,
    tone: 'amber',
    knockReply: 'Grins at screen — "first live test right now!"',
  },
  {
    id: 'w-2c',
    floor: '2F · Apt 2C',
    handle: 'resting',
    project: 'Lights off',
    mood: 'Offline',
    lit: false,
    tone: 'amber',
    knockReply: '',
  },
  {
    id: 'w-1a',
    floor: '1F · Lobby',
    handle: 'vibe_bar',
    project: 'The Daily Vibe Bar (1–2 PM ET)',
    mood: 'Warm lamp on · Open daily',
    lit: true,
    tone: 'amber',
    knockReply: 'Always someone up here — come pull up a chair.',
  },
  {
    id: 'w-1b',
    floor: '1F · Studio',
    handle: 'rohan_cli',
    project: 'PromptGuard — zero-leak .env proxy',
    mood: 'Writing tests',
    lit: true,
    tone: 'sky',
    knockReply: 'Pauses music — "want to pair for 15 mins?"',
  },
  {
    id: 'w-1c',
    floor: '1F · Night Owls',
    handle: 'you_next',
    project: 'Your window waits here',
    mood: 'Ready when you are',
    lit: true,
    tone: 'lime',
    knockReply: 'Click "Join the room" to turn your light on.',
  },
];

const ROTATING_LINES = [
  'Someone else is up building too.',
  'Three floors up, someone is stuck on the exact bug you fixed yesterday.',
  'Leave the empty analytics tab closed. Come show real humans what you shipped.',
];

export function LitBuildingHero() {
  const { setAuthModalOpen } = useAuth();
  const [makingInput, setMakingInput] = useState('');
  const [lineIdx, setLineIdx] = useState(0);
  const [activeWin, setActiveWin] = useState<BuildingWindow>(WINDOWS[0]!);
  const [knockedIds, setKnockedIds] = useState<string[]>([]);

  useEffect(() => {
    const t = window.setInterval(() => {
      setLineIdx((i) => (i + 1) % ROTATING_LINES.length);
    }, 4200);
    return () => window.clearInterval(t);
  }, []);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (makingInput.trim()) {
      try {
        localStorage.setItem('viberoom_pending_making', makingInput.trim());
      } catch {
        // Ignore storage errors
      }
    }
    setAuthModalOpen(true);
  };

  const handleKnock = (w: BuildingWindow, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveWin(w);
    if (!knockedIds.includes(w.id)) {
      setKnockedIds((prev) => [...prev, w.id]);
    }
  };

  const toneStyle = (tone: BuildingWindow['tone'], lit: boolean) => {
    if (!lit) {
      return 'border-white/5 bg-[#0a0c0a] text-zinc-700';
    }
    if (tone === 'lime') {
      return 'border-[#8ce619]/60 bg-gradient-to-b from-[#253618] via-[#182411] to-[#11190c] shadow-[0_0_24px_rgba(140,230,25,0.22)]';
    }
    if (tone === 'sky') {
      return 'border-sky-300/45 bg-gradient-to-b from-[#172838] via-[#101c28] to-[#0b131b] shadow-[0_0_22px_rgba(56,189,248,0.18)]';
    }
    return 'border-amber-300/65 bg-gradient-to-b from-[#3b2d12] via-[#261d0c] to-[#171107] shadow-[0_0_28px_rgba(250,204,21,0.26)]';
  };

  return (
    <section className="relative min-h-[calc(100vh-3.5rem)] overflow-hidden border-b border-white/10 bg-[#070907]">
      {/* Subtle Night Sky Stars & Ambient Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(250,204,21,0.08), transparent 65%), radial-gradient(ellipse 65% 50% at 75% 80%, rgba(140,230,25,0.09), transparent 65%), radial-gradient(rgba(243,238,220,0.22) 1px, transparent 1px)',
          backgroundSize: 'auto, auto, 56px 56px',
        }}
      />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
        {/* LEFT: Editorial Night-Owl Copy + Single Focused Input */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wide text-[#9da694]">
            <span className="h-2 w-2 rounded-full bg-[#facc15] animate-soft-pulse" />
            <span>
              {WINDOWS.filter((w) => w.lit).length} windows lit right now · Cursor · Claude Code · Antigravity
            </span>
          </div>

          <h1 className="font-display text-4xl font-black tracking-tight text-[#f3efe4] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
            Someone else is{' '}
            <span className="font-editorial italic font-normal text-[#facc15] underline decoration-[#8ce619]/70 decoration-2 underline-offset-8">
              up building
            </span>{' '}
            too.
          </h1>

          {/* Smooth Rotating Live Subline (no frozen text wall!) */}
          <div className="min-h-[3.2rem]">
            <p
              key={lineIdx}
              className="animate-fade-up max-w-xl text-base leading-relaxed text-[#c6cebf] sm:text-lg"
            >
              {ROTATING_LINES[lineIdx]}
            </p>
          </div>

          {/* ONE INPUT + ONE BUTTON */}
          <form
            onSubmit={handleJoinSubmit}
            className="flex flex-col gap-2.5 rounded-2xl border border-white/15 bg-[#0f130d]/90 p-2 sm:flex-row sm:items-center shadow-2xl"
          >
            <input
              type="text"
              value={makingInput}
              onChange={(e) => setMakingInput(e.target.value)}
              placeholder="What are you making?"
              aria-label="What are you making?"
              className="flex-1 bg-transparent px-3.5 py-2.5 text-sm text-white placeholder-[#7c8773] focus:outline-none"
            />
            <button
              type="submit"
              className="vibe-accent-grad inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-[#141711] px-5 py-2.5 text-sm font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
            >
              Join the room
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#9da694]">
            <span>Hover or tap any lit window on the building to peek inside.</span>
          </div>
        </div>

        {/* RIGHT: THE LIT APARTMENT BUILDING (PEEK INSIDE WINDOWS) */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-xl rounded-t-3xl border-2 border-white/15 bg-gradient-to-b from-[#131712] to-[#0a0c09] p-4 sm:p-5 shadow-[0_30px_90px_rgba(0,0,0,0.9)]">
            {/* Roof Parapet & Warm Rooftop Sign */}
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px]">
              <span className="text-[#facc15] font-bold">VIBEROOM · 420 NIGHT STUDIO</span>
              <span className="text-[#9da694]">Hover any lit window → Knock</span>
            </div>

            {/* 4x3 Illuminated Building Window Grid */}
            <div className="grid grid-cols-3 gap-3">
              {WINDOWS.map((w) => {
                const isSelected = activeWin.id === w.id;
                const knocked = knockedIds.includes(w.id);
                return (
                  <div
                    key={w.id}
                    onMouseEnter={() => w.lit && setActiveWin(w)}
                    onClick={() => w.lit && setActiveWin(w)}
                    role={w.lit ? 'button' : undefined}
                    tabIndex={w.lit ? 0 : undefined}
                    onKeyDown={(e) => {
                      if (w.lit && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        setActiveWin(w);
                      }
                    }}
                    className={`group relative h-24 sm:h-28 overflow-hidden rounded-lg border-2 p-2.5 text-left transition-all duration-200 ${toneStyle(
                      w.tone,
                      w.lit
                    )} ${
                      w.lit
                        ? `cursor-pointer hover:-translate-y-0.5 ${
                            isSelected ? 'ring-2 ring-[#f3eedc]/80 scale-[1.02]' : ''
                          }`
                        : 'opacity-45'
                    }`}
                  >
                    {/* Window Mullion Crossbars */}
                    <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/35" />
                    <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/25" />

                    {w.lit ? (
                      <div className="relative z-10 flex h-full flex-col justify-between">
                        <div className="flex items-center justify-between gap-1 font-mono text-[9px]">
                          <span className="truncate font-bold text-[#f3efe4]">@{w.handle}</span>
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8ce619] animate-window-glow" />
                        </div>
                        <div className="line-clamp-2 text-[10px] font-semibold leading-tight text-[#f3efe4]/90">
                          {w.project}
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate font-mono text-[8px] text-[#facc15]">
                            {w.mood}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleKnock(w, e)}
                            className={`rounded px-1.5 py-0.5 font-mono text-[8px] font-black transition ${
                              knocked
                                ? 'bg-[#8ce619] text-[#141711]'
                                : 'bg-black/60 text-white hover:bg-[#facc15] hover:text-[#141711]'
                            }`}
                          >
                            {knocked ? 'Knocked' : 'Knock'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex h-full items-end justify-between font-mono text-[8px] text-zinc-700">
                        <span>{w.floor.split('·')[0]}</span>
                        <span>zzZ</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* PEEK INSIDE DRAWER CARD (shows hovered/knocked window details) */}
            <div
              key={activeWin.id}
              className="animate-fade-up mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#090c08]/95 p-3.5"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                  <span className="text-[#facc15] font-bold">{activeWin.floor}</span>
                  <span className="text-zinc-500">·</span>
                  <span className="text-[#8ce619] font-bold">@{activeWin.handle}</span>
                  <span className="inline-flex items-center gap-1 rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-[#f3efe4]">
                    <Coffee className="h-2.5 w-2.5 text-[#facc15]" />
                    {activeWin.mood}
                  </span>
                </div>
                <p className="text-xs font-bold text-white">{activeWin.project}</p>
                {knockedIds.includes(activeWin.id) && (
                  <p className="text-[11px] font-semibold text-[#8ce619]">
                    {activeWin.knockReply}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={(e) =>
                  knockedIds.includes(activeWin.id)
                    ? setAuthModalOpen(true)
                    : handleKnock(activeWin, e)
                }
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-[#141711] px-3.5 py-2 text-xs font-black transition ${
                  knockedIds.includes(activeWin.id)
                    ? 'vibe-accent-grad'
                    : 'bg-[#facc15] text-[#141711] hover:bg-[#8ce619]'
                }`}
              >
                {knockedIds.includes(activeWin.id) ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Enter Window
                  </>
                ) : (
                  <>
                    <BellRing className="h-3.5 w-3.5" /> Knock
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
