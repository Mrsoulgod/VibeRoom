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
    mood: 'Polishing UI',
    lit: true,
    tone: 'lime',
    knockReply: 'Headphones half off — "hop in and test the synth!"',
  },
  {
    id: 'w-4d',
    floor: '4F · Apt 4D',
    handle: 'quiet',
    project: 'Lights off',
    mood: 'Offline',
    lit: false,
    tone: 'amber',
    knockReply: '',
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
    mood: 'Wants blunt UX roast',
    lit: true,
    tone: 'amber',
    knockReply: 'Slides over a stool — "roast the onboarding!"',
  },
  {
    id: 'w-3c',
    floor: '3F · Apt 3C',
    handle: 'resting',
    project: 'Lights off',
    mood: 'AFK',
    lit: false,
    tone: 'amber',
    knockReply: '',
  },
  {
    id: 'w-3d',
    floor: '3F · Apt 3D',
    handle: 'leo_arcade',
    project: 'Capybara Food Delivery — level 4 physics',
    mood: 'Testing controllers',
    lit: true,
    tone: 'lime',
    knockReply: 'Tosses a gamepad — "try beating 200 pts!"',
  },
  {
    id: 'w-2a',
    floor: '2F · Apt 2A',
    handle: 'quiet_2',
    project: 'Lights off',
    mood: 'Asleep',
    lit: false,
    tone: 'amber',
    knockReply: '',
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
  {
    id: 'w-2c',
    floor: '2F · Apt 2C',
    handle: 'rohan_cli',
    project: 'PromptGuard — zero-leak .env proxy',
    mood: 'Writing tests',
    lit: true,
    tone: 'sky',
    knockReply: 'Pauses music — "want to pair for 15 mins?"',
  },
  {
    id: 'w-2d',
    floor: '2F · Apt 2D',
    handle: 'quiet_3',
    project: 'Lights off',
    mood: 'Offline',
    lit: false,
    tone: 'amber',
    knockReply: '',
  },
];

const HERO_BACKGROUNDS = [
  { src: '/bg/bg-studio-night.jpg', label: 'Night loft' },
  { src: '/bg/bg-pair-table.jpg', label: 'Vibe table' },
  { src: '/bg/bg-launch-desk.jpg', label: 'Dawn ship' },
];

const ROTATING_LINES = [
  'Building with AI is fast now. Getting real people to try it is the hard part.',
  'Three floors up, someone is debugging the exact edge case you solved yesterday.',
  'Close the empty analytics tab. Come test and build alongside real humans.',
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

  const windowGlow = (tone: BuildingWindow['tone'], lit: boolean) => {
    if (!lit) {
      return 'border-white/[0.04] bg-[#0a0c0a]/80';
    }
    if (tone === 'lime') {
      return 'border-[#8ce619]/45 bg-gradient-to-b from-[#344d22]/85 via-[#1c2a12]/90 to-[#11190c] shadow-[0_0_22px_rgba(140,230,25,0.22)]';
    }
    if (tone === 'sky') {
      return 'border-sky-300/35 bg-gradient-to-b from-[#1f3950]/85 via-[#122232]/90 to-[#0b131b] shadow-[0_0_20px_rgba(56,189,248,0.18)]';
    }
    return 'border-amber-300/50 bg-gradient-to-b from-[#543f18]/90 via-[#2e230e]/90 to-[#171107] shadow-[0_0_26px_rgba(250,204,21,0.26)]';
  };

  return (
    <section className="relative overflow-hidden bg-[#070907]">
      {/* CROSSFADING HIGH-RES STUDIO PHOTO BACKGROUND (clean atmospheric visibility) */}
      {HERO_BACKGROUNDS.map((bg, i) => (
        <img
          key={bg.src}
          src={bg.src}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            bgIdx === i ? 'opacity-45' : 'opacity-0'
          }`}
        />
      ))}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(100deg, rgba(7,9,7,0.92) 0%, rgba(7,9,7,0.68) 52%, rgba(7,9,7,0.86) 100%)',
        }}
      />

      {/* GENEROUS BREATHING ROOM HERO */}
      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:py-28">
        {/* LEFT: Minimal Editorial Headline + One Input */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[#cfd6c8]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8ce619] animate-soft-pulse" />
            <span>{WINDOWS.filter((w) => w.lit).length} builders up tonight</span>
          </div>

          <h1 className="font-display text-4xl font-black tracking-tight text-[#f3efe4] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06]">
            Someone else is{' '}
            <span className="font-editorial italic font-normal text-[#facc15]">up building</span>{' '}
            too.
          </h1>

          <div className="min-h-[3.2rem]">
            <p
              key={lineIdx}
              className="animate-fade-up max-w-md text-sm leading-relaxed text-[#cfd6c8] sm:text-base"
            >
              {ROTATING_LINES[lineIdx]}
            </p>
          </div>

          <form
            onSubmit={handleJoinSubmit}
            className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-[#0a0d09]/85 p-1.5 backdrop-blur-md sm:flex-row sm:items-center max-w-md shadow-2xl"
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
              className="vibe-accent-grad inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border-2 border-[#141711] px-4 py-2 text-xs font-black transition hover:-translate-y-0.5"
            >
              Join the room
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>

          <div className="flex items-center gap-2 pt-1">
            {HERO_BACKGROUNDS.map((b, i) => (
              <button
                key={b.src}
                type="button"
                onClick={() => setBgIdx(i)}
                title={b.label}
                className={`h-1 rounded-full transition-all ${
                  bgIdx === i ? 'w-7 bg-[#facc15]' : 'w-2 bg-white/25 hover:bg-white/50'
                }`}
                aria-label={`View ${b.label}`}
              />
            ))}
          </div>
        </div>

        {/* RIGHT: QUIET ARCHITECTURAL LIT BUILDING (Pure light windows until hovered!) */}
        <div className="lg:col-span-5 lg:col-start-8">
          <div className="mx-auto max-w-sm rounded-t-3xl border border-white/15 bg-[#0b0e0a]/85 p-5 backdrop-blur-md shadow-[0_30px_80px_rgba(0,0,0,0.85)]">
            <div className="mb-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-[#9da694]">
              <span>420 NIGHT STUDIO</span>
              <span>Hover a lit window</span>
            </div>

            {/* Clean Architectural Window Panes — ZERO text clutter inside windows */}
            <div className="grid grid-cols-4 gap-3">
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
                    aria-label={w.lit ? `Peek inside ${w.floor}` : `${w.floor} lights off`}
                    className={`group relative h-16 rounded-md border transition-all duration-300 ${windowGlow(
                      w.tone,
                      w.lit
                    )} ${
                      w.lit
                        ? `cursor-pointer hover:scale-105 ${
                            isSelected ? 'ring-2 ring-[#f3eedc]/85 scale-105' : ''
                          }`
                        : 'cursor-default opacity-45'
                    }`}
                  >
                    {/* Minimal Window Mullion Crossbars */}
                    <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/30" />
                    <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/25" />

                    {/* Subtle warm silhouette dot inside lit windows */}
                    {w.lit && (
                      <span
                        className={`absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full ${
                          knocked ? 'bg-[#8ce619]' : 'bg-[#facc15]/80'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quiet Peek Card for the single selected window */}
            <div
              key={activeWin.id}
              className="animate-fade-up mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#070907]/95 px-3.5 py-3"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-2 font-mono text-[9px]">
                  <span className="text-[#8ce619] font-bold">@{activeWin.handle}</span>
                  <span className="inline-flex items-center gap-1 text-[#facc15]">
                    <Coffee className="h-2.5 w-2.5" />
                    {activeWin.mood}
                  </span>
                </div>
                <p className="truncate text-xs font-semibold text-white">{activeWin.project}</p>
                {knockedIds.includes(activeWin.id) && (
                  <p className="text-[10px] text-[#8ce619]">{activeWin.knockReply}</p>
                )}
              </div>

              <button
                type="button"
                onClick={(e) =>
                  knockedIds.includes(activeWin.id)
                    ? setAuthModalOpen(true)
                    : handleKnock(activeWin, e)
                }
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-[10px] font-black transition ${
                  knockedIds.includes(activeWin.id)
                    ? 'bg-[#8ce619] text-[#141711]'
                    : 'bg-white/10 text-white hover:bg-[#facc15] hover:text-[#141711]'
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
