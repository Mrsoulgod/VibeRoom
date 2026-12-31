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
    mood: 'Coffee #3 · Focus',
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
    mood: 'Polishing UI',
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
    mood: 'Wants UX roast',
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
    mood: 'Testing game',
    lit: true,
    tone: 'lime',
    knockReply: 'Tosses a gamepad — "try beating 200 pts!"',
  },
  {
    id: 'w-2b',
    floor: '2F · Apt 2B',
    handle: 'aria_ops',
    project: 'LedgerPulse — WhatsApp invoice bot',
    mood: 'Just deployed',
    lit: true,
    tone: 'amber',
    knockReply: 'Grins at screen — "first live test right now!"',
  },
];

const HERO_BACKGROUNDS = [
  {
    src: '/bg/bg-studio-night.jpg',
    caption: '01:42 AM · Someone three floors up is shipping too',
  },
  {
    src: '/bg/bg-pair-table.jpg',
    caption: 'The Vibe Bar · Two makers testing live across the table',
  },
  {
    src: '/bg/bg-launch-desk.jpg',
    caption: 'Dawn deploy · Ready for real human eyes today',
  },
];

const ROTATING_LINES = [
  'Building with AI is easy now — getting real humans to try your app and care is the hard part.',
  'Three floors up, someone is stuck on the exact auth or CSS bug you fixed yesterday.',
  'Leave the empty analytics tab closed. Pull up to The Vibe Bar and ship with real peers.',
];

export function LitBuildingHero() {
  const { setAuthModalOpen } = useAuth();
  const [makingInput, setMakingInput] = useState('');
  const [lineIdx, setLineIdx] = useState(0);
  const [bgIdx, setBgIdx] = useState(0);
  const [activeWin, setActiveWin] = useState<BuildingWindow>(WINDOWS[0]!);
  const [knockedIds, setKnockedIds] = useState<string[]>([]);

  useEffect(() => {
    const t = window.setInterval(() => {
      setLineIdx((i) => (i + 1) % ROTATING_LINES.length);
    }, 4500);
    const bgTimer = window.setInterval(() => {
      setBgIdx((b) => (b + 1) % HERO_BACKGROUNDS.length);
    }, 4800);
    return () => {
      window.clearInterval(t);
      window.clearInterval(bgTimer);
    };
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
      return 'border-white/5 bg-[#0a0c0a]/85 text-zinc-700';
    }
    if (tone === 'lime') {
      return 'border-[#8ce619]/60 bg-gradient-to-b from-[#253618]/95 via-[#182411]/95 to-[#11190c]/95 shadow-[0_0_20px_rgba(140,230,25,0.2)]';
    }
    if (tone === 'sky') {
      return 'border-sky-300/45 bg-gradient-to-b from-[#172838]/95 via-[#101c28]/95 to-[#0b131b]/95 shadow-[0_0_18px_rgba(56,189,248,0.16)]';
    }
    return 'border-amber-300/65 bg-gradient-to-b from-[#3b2d12]/95 via-[#261d0c]/95 to-[#171107]/95 shadow-[0_0_22px_rgba(250,204,21,0.22)]';
  };

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#070907]">
      {/* CROSSFADING HIGH-RES STUDIO PHOTO BACKGROUND */}
      {HERO_BACKGROUNDS.map((bg, i) => (
        <img
          key={bg.src}
          src={bg.src}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            bgIdx === i ? 'opacity-30' : 'opacity-0'
          }`}
        />
      ))}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(105deg, rgba(7,9,7,0.94) 0%, rgba(7,9,7,0.78) 52%, rgba(7,9,7,0.9) 100%)',
        }}
      />

      {/* COMPACT PROPORTIONAL HERO CONTENT (Part of page flow, NOT 100vh block) */}
      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
        {/* LEFT: Headline + Rotating Idea + Single Focused Input */}
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[10px] font-semibold text-[#d4dcd0] backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-[#8ce619] animate-soft-pulse" />
            <span>{HERO_BACKGROUNDS[bgIdx]!.caption}</span>
          </div>

          <h1 className="font-display text-3xl font-black tracking-tight text-[#f3efe4] sm:text-5xl lg:leading-[1.06]">
            Someone else is{' '}
            <span className="font-editorial italic font-normal text-[#facc15] underline decoration-[#8ce619]/75 decoration-2 underline-offset-8">
              up building
            </span>{' '}
            too.
          </h1>

          <div className="min-h-[3rem]">
            <p
              key={lineIdx}
              className="animate-fade-up max-w-lg text-sm leading-relaxed text-[#d4dcd0] sm:text-base"
            >
              {ROTATING_LINES[lineIdx]}
            </p>
          </div>

          {/* ONE INPUT + ONE BUTTON */}
          <form
            onSubmit={handleJoinSubmit}
            className="flex flex-col gap-2 rounded-2xl border border-white/20 bg-[#0b0e09]/90 p-1.5 backdrop-blur-md sm:flex-row sm:items-center shadow-2xl"
          >
            <input
              type="text"
              value={makingInput}
              onChange={(e) => setMakingInput(e.target.value)}
              placeholder="What are you making?"
              aria-label="What are you making?"
              className="flex-1 bg-transparent px-3.5 py-2 text-sm text-white placeholder-[#8a9481] focus:outline-none"
            />
            <button
              type="submit"
              className="vibe-accent-grad inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-[#141711] px-5 py-2 text-sm font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
            >
              Join the room
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Subtle Scene Dots */}
          <div className="flex items-center gap-2 pt-0.5 font-mono text-[10px] text-[#9da694]">
            <span>Scenes:</span>
            {HERO_BACKGROUNDS.map((b, i) => (
              <button
                key={b.src}
                type="button"
                onClick={() => setBgIdx(i)}
                className={`h-1.5 rounded-full transition-all ${
                  bgIdx === i ? 'w-6 bg-[#facc15]' : 'w-2 bg-white/25 hover:bg-white/50'
                }`}
                aria-label={`Switch scene ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* RIGHT: COMPACT 4x2 LIT BUILDING ("PEEK INSIDE") */}
        <div className="lg:col-span-6">
          <div className="mx-auto max-w-lg rounded-t-2xl border-2 border-white/15 bg-[#0c100b]/92 p-3.5 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2 font-mono text-[10px]">
              <span className="font-bold text-[#facc15]">PEEK INSIDE · 420 NIGHT STUDIO</span>
              <span className="text-[#9da694]">Hover window → Knock</span>
            </div>

            <div className="grid grid-cols-4 gap-2">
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
                    className={`relative h-20 overflow-hidden rounded-lg border p-2 text-left transition ${toneStyle(
                      w.tone,
                      w.lit
                    )} ${
                      w.lit
                        ? `cursor-pointer hover:-translate-y-0.5 ${
                            isSelected ? 'ring-2 ring-[#f3eedc]/80' : ''
                          }`
                        : 'opacity-40'
                    }`}
                  >
                    <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/30" />
                    <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/20" />

                    {w.lit ? (
                      <div className="relative z-10 flex h-full flex-col justify-between">
                        <div className="flex items-center justify-between gap-1 font-mono text-[8px]">
                          <span className="truncate font-bold text-[#f3efe4]">@{w.handle}</span>
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8ce619]" />
                        </div>
                        <div className="line-clamp-2 text-[9px] font-semibold leading-tight text-[#f3efe4]/90">
                          {w.project}
                        </div>
                        <span className="truncate font-mono text-[7px] text-[#facc15]">
                          {knocked ? 'Knocked!' : w.mood}
                        </span>
                      </div>
                    ) : (
                      <div className="flex h-full items-end justify-between font-mono text-[7px] text-zinc-600">
                        <span>{w.floor.split('·')[0]}</span>
                        <span>zzZ</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Compact Peek Drawer */}
            <div
              key={activeWin.id}
              className="animate-fade-up mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-white/15 bg-[#070907] px-3 py-2.5"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[9px]">
                  <span className="font-bold text-[#facc15]">{activeWin.floor}</span>
                  <span className="text-[#8ce619] font-bold">@{activeWin.handle}</span>
                  <span className="inline-flex items-center gap-1 rounded bg-white/10 px-1.5 py-0.5 text-[#f3efe4]">
                    <Coffee className="h-2.5 w-2.5 text-[#facc15]" />
                    {activeWin.mood}
                  </span>
                </div>
                <p className="truncate text-xs font-bold text-white">{activeWin.project}</p>
                {knockedIds.includes(activeWin.id) && (
                  <p className="text-[10px] font-semibold text-[#8ce619]">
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
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#141711] px-3 py-1.5 text-[11px] font-black transition ${
                  knockedIds.includes(activeWin.id)
                    ? 'vibe-accent-grad'
                    : 'bg-[#facc15] text-[#141711] hover:bg-[#8ce619]'
                }`}
              >
                {knockedIds.includes(activeWin.id) ? (
                  <>
                    <Check className="h-3 w-3" /> Enter
                  </>
                ) : (
                  <>
                    <BellRing className="h-3 w-3" /> Knock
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
