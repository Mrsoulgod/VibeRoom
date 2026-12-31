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
    floor: 'Unit 4A',
    handle: 'mira_vibes',
    project: 'ReceiptRadar OCR — iOS orientation normalizer',
    mood: 'Deep Focus',
    lit: true,
    tone: 'amber',
    knockReply: 'Door opened — "come inspect my canvas overlay."',
  },
  {
    id: 'w-4b',
    floor: 'Unit 4B',
    handle: 'offline',
    project: 'Offline',
    mood: 'Away',
    lit: false,
    tone: 'amber',
    knockReply: '',
  },
  {
    id: 'w-4c',
    floor: 'Unit 4C',
    handle: 'kai_synth',
    project: 'ChordSketch — WebMIDI step sequencer',
    mood: 'Polishing UI',
    lit: true,
    tone: 'lime',
    knockReply: 'Joined audio channel — "try the synth latency."',
  },
  {
    id: 'w-4d',
    floor: 'Unit 4D',
    handle: 'offline',
    project: 'Offline',
    mood: 'Away',
    lit: false,
    tone: 'amber',
    knockReply: '',
  },
  {
    id: 'w-3a',
    floor: 'Unit 3A',
    handle: 'devon_db',
    project: 'ExplainTree — Postgres query flamegraph',
    mood: 'Debugging zoom',
    lit: true,
    tone: 'sky',
    knockReply: 'Shared terminal — "looking for D3 zoom tips."',
  },
  {
    id: 'w-3b',
    floor: 'Unit 3B',
    handle: 'sara_ux',
    project: 'ClinicSync — patient onboarding v2',
    mood: 'Seeking UX critique',
    lit: true,
    tone: 'amber',
    knockReply: 'Opened live preview — "roast the 30s flow."',
  },
  {
    id: 'w-3c',
    floor: 'Unit 3C',
    handle: 'offline',
    project: 'Offline',
    mood: 'Away',
    lit: false,
    tone: 'amber',
    knockReply: '',
  },
  {
    id: 'w-3d',
    floor: 'Unit 3D',
    handle: 'leo_arcade',
    project: 'Capybara Food Delivery — stage 4 physics',
    mood: 'Playtesting',
    lit: true,
    tone: 'lime',
    knockReply: 'Ready for challenger — "see if you clear 200."',
  },
  {
    id: 'w-2a',
    floor: 'Unit 2A',
    handle: 'offline',
    project: 'Offline',
    mood: 'Away',
    lit: false,
    tone: 'amber',
    knockReply: '',
  },
  {
    id: 'w-2b',
    floor: 'Unit 2B',
    handle: 'aria_ops',
    project: 'LedgerPulse — WhatsApp invoice alerts',
    mood: 'Fresh deploy',
    lit: true,
    tone: 'amber',
    knockReply: 'Live test running — "checking mobile flow."',
  },
  {
    id: 'w-2c',
    floor: 'Unit 2C',
    handle: 'rohan_cli',
    project: 'PromptGuard — zero-leak .env proxy',
    mood: 'Security checks',
    lit: true,
    tone: 'sky',
    knockReply: 'Online — "happy to pair for 15 minutes."',
  },
  {
    id: 'w-2d',
    floor: 'Unit 2D',
    handle: 'offline',
    project: 'Offline',
    mood: 'Away',
    lit: false,
    tone: 'amber',
    knockReply: '',
  },
];

const HERO_BACKGROUNDS = [
  { src: '/bg/bg-studio-night.jpg', label: 'Studio Loft' },
  { src: '/bg/bg-pair-table.jpg', label: 'Vibe Bar Table' },
  { src: '/bg/bg-launch-desk.jpg', label: 'Maker Desk' },
];

const ROTATING_LINES = [
  'Building with AI takes hours. Getting real people to test and care about your app takes VibeRoom.',
  'Meet builders on live screen share, get candid UX feedback within a day, and build real friendships.',
  'No fake followers, no passive directories — pull up to The Daily Vibe Bar and ship together.',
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
    }, 4600);
    const bgTimer = window.setInterval(() => {
      setBgIdx((b) => (b + 1) % HERO_BACKGROUNDS.length);
    }, 5200);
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

  const paneTone = (tone: BuildingWindow['tone'], lit: boolean) => {
    if (!lit) return 'bg-[#090b09] border-white/[0.04]';
    if (tone === 'lime') return 'bg-[#1a2912] border-[#8ce619]/35 shadow-[inset_0_0_24px_rgba(140,230,25,0.16)]';
    if (tone === 'sky') return 'bg-[#101f2c] border-sky-400/30 shadow-[inset_0_0_24px_rgba(56,189,248,0.14)]';
    return 'bg-[#281f0e] border-amber-300/35 shadow-[inset_0_0_24px_rgba(250,204,21,0.18)]';
  };

  return (
    <section className="relative w-full overflow-hidden border-b border-white/[0.08] bg-[#060807]">
      {/* FULL-BLEED CROSSFADING PHOTO BACKGROUND */}
      {HERO_BACKGROUNDS.map((bg, i) => (
        <img
          key={bg.src}
          src={bg.src}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            bgIdx === i ? 'opacity-40' : 'opacity-0'
          }`}
        />
      ))}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(95deg, rgba(6,8,7,0.92) 0%, rgba(6,8,7,0.68) 55%, rgba(6,8,7,0.88) 100%)',
        }}
      />

      {/* EDGE-TO-EDGE HAIRLINE SPLIT (ZERO FLOATING BOX GAPS) */}
      <div className="relative z-10 grid w-full lg:grid-cols-12 lg:divide-x lg:divide-white/[0.08]">
        {/* LEFT PANE: Full-Height Editorial Copy + Single Input */}
        <div className="lg:col-span-7 flex flex-col justify-between px-6 py-16 sm:px-10 lg:px-14 lg:py-24 space-y-8">
          <div className="space-y-6 max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#9da694]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8ce619] animate-soft-pulse" />
              <span>{WINDOWS.filter((w) => w.lit).length} live studios open · {HERO_BACKGROUNDS[bgIdx]!.label}</span>
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
              Someone else is{' '}
              <span className="font-editorial italic font-normal text-[#facc15]">up building</span>{' '}
              too.
            </h1>

            <div className="min-h-[3.2rem]">
              <p
                key={lineIdx}
                className="animate-fade-up text-base leading-relaxed text-[#c6cebf]"
              >
                {ROTATING_LINES[lineIdx]}
              </p>
            </div>

            <form
              onSubmit={handleJoinSubmit}
              className="flex flex-col gap-2 rounded-xl border border-white/15 bg-[#090c09]/90 p-1.5 backdrop-blur-md sm:flex-row sm:items-center max-w-xl"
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
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#8ce619] px-5 py-2.5 text-xs font-bold text-[#0c0f0a] transition hover:bg-[#9ef02c]"
              >
                Join the room
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-wider text-[#7c8773]">
            <span>Backdrop</span>
            <div className="flex items-center gap-1.5">
              {HERO_BACKGROUNDS.map((b, i) => (
                <button
                  key={b.src}
                  type="button"
                  onClick={() => setBgIdx(i)}
                  className={`h-1 rounded-full transition-all ${
                    bgIdx === i ? 'w-7 bg-[#8ce619]' : 'w-2 bg-white/20 hover:bg-white/40'
                  }`}
                  aria-label={`Select ${b.label}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PANE: FLUSH ARCHITECTURAL PEEK-INSIDE DIRECTORY */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-[#080a08]/75 backdrop-blur-md border-t border-white/[0.08] lg:border-t-0">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-3.5 font-mono text-[10px] uppercase tracking-widest text-[#9da694]">
            <span>Live Building · Peek Inside</span>
            <span>Hover any lit pane</span>
          </div>

          {/* Flush Architectural Grid of Window Panes */}
          <div className="grid grid-cols-4 gap-3 p-6 sm:p-8 flex-1 items-center">
            {WINDOWS.map((w) => {
              const isSelected = activeWin.id === w.id;
              const knocked = knockedIds.includes(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  disabled={!w.lit}
                  onMouseEnter={() => w.lit && setActiveWin(w)}
                  onClick={() => w.lit && setActiveWin(w)}
                  aria-label={w.lit ? `Peek inside ${w.floor}` : `${w.floor} offline`}
                  className={`relative h-16 sm:h-20 rounded-md border transition-all duration-200 ${paneTone(
                    w.tone,
                    w.lit
                  )} ${
                    w.lit
                      ? `cursor-pointer hover:border-white/50 ${
                          isSelected ? 'ring-1 ring-[#facc15] border-[#facc15]/80' : ''
                        }`
                      : 'cursor-default opacity-40'
                  }`}
                >
                  <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/35" />
                  <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/25" />
                  {w.lit && (
                    <span
                      className={`absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full ${
                        knocked ? 'bg-[#8ce619]' : 'bg-[#facc15]/85'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Flush Bottom Inspector Bar */}
          <div
            key={activeWin.id}
            className="animate-fade-up flex items-center justify-between gap-4 border-t border-white/[0.08] bg-[#060807]/90 px-6 py-4"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2 font-mono text-[10px]">
                <span className="text-[#9da694]">{activeWin.floor}</span>
                <span className="text-[#8ce619]">@{activeWin.handle}</span>
                <span className="inline-flex items-center gap-1 text-[#facc15]">
                  <Coffee className="h-2.5 w-2.5" />
                  {activeWin.mood}
                </span>
              </div>
              <p className="truncate text-xs font-semibold text-white">{activeWin.project}</p>
              {knockedIds.includes(activeWin.id) && (
                <p className="text-[11px] text-[#8ce619]">{activeWin.knockReply}</p>
              )}
            </div>

            <button
              type="button"
              onClick={(e) =>
                knockedIds.includes(activeWin.id)
                  ? setAuthModalOpen(true)
                  : handleKnock(activeWin, e)
              }
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 font-mono text-[11px] font-bold transition ${
                knockedIds.includes(activeWin.id)
                  ? 'bg-[#8ce619] text-[#0b0e09]'
                  : 'border border-white/15 bg-white/[0.06] text-white hover:bg-white hover:text-[#0b0e09]'
              }`}
            >
              {knockedIds.includes(activeWin.id) ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Enter Room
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
    </section>
  );
}
