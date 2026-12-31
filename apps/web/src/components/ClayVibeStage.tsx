import { useState } from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';

interface StoryMoment {
  id: string;
  timestamp: string;
  sceneTag: string;
  caption: string;
  imageUrl: string;
  imageAlt: string;
  vibeFix: string;
  offsetClass: string;
}

const MOMENTS: StoryMoment[] = [
  {
    id: 'zero-users',
    timestamp: '03:14 AM',
    sceneTag: 'Analytics · 0 active',
    caption: 'Four hours to build and deploy. Four days refreshing an empty traffic line.',
    imageUrl: '/memes/meme-zero-users.jpg',
    imageAlt: 'Builder looking at empty zero-visitor analytics late at night',
    vibeFix: 'Drop your live URL in VibeRoom and get real humans testing it within 24 hours.',
    offsetClass: 'md:translate-y-0 md:-rotate-[0.6deg]',
  },
  {
    id: 'ai-rewrote',
    timestamp: '02:40 AM',
    sceneTag: 'One prompt too far',
    caption: 'Asked the agent to fix a button margin. It quietly rewrote the auth schema.',
    imageUrl: '/memes/meme-ai-rewrote-db.jpg',
    imageAlt: 'Developer reacting in disbelief to terminal output at night',
    vibeFix: 'Pair up for 20 minutes on screen share — a second pair of eyes spots it fast.',
    offsetClass: 'md:translate-y-3 md:rotate-[0.5deg]',
  },
  {
    id: 'waiting-crickets',
    timestamp: 'Launch Day',
    sceneTag: 'Group chat · Seen',
    caption: 'Posted the link like a Silicon Valley launch. Total audience: one curious pigeon.',
    imageUrl: '/memes/meme-waiting-crickets.jpg',
    imageAlt: 'Solo founder holding phone on empty park bench beside a pigeon',
    vibeFix: 'Give two honest reviews before posting yours — nobody launches to crickets.',
    offsetClass: 'md:translate-y-1 md:-rotate-[0.4deg]',
  },
  {
    id: '3am-polish',
    timestamp: '04:12 AM',
    sceneTag: 'Shadow · 2px off',
    caption: 'Eleven hours perfecting dark-mode borders before asking one person to try it.',
    imageUrl: '/memes/meme-3am-polish.jpg',
    imageAlt: 'Builder inspecting monitor pixels with a magnifying glass at 4 AM',
    vibeFix: 'Ship rough into The Daily Vibe Bar and learn what actually confuses real users.',
    offsetClass: 'md:translate-y-4 md:rotate-[0.6deg]',
  },
  {
    id: 'vibe-bar-win',
    timestamp: 'Vibe Hour',
    sceneTag: 'Screen share · Solved',
    caption: 'Stopped debugging alone. Fixed onboarding live with a builder across the world.',
    imageUrl: '/memes/meme-vibe-bar-win.jpg',
    imageAlt: 'Two builders smiling on a live video call after fixing an issue',
    vibeFix: 'One synchronized hour daily (1–2 PM ET) — leave with fixes and new co-builders.',
    offsetClass: 'md:translate-y-0 md:-rotate-[0.5deg]',
  },
];

interface ClayVibeStageProps {
  /** Scroll progress [0 .. 1] for subtle lateral parallax */
  progress: number;
}

/**
 * Subtle, editorial single-band story strip bridging the full-bleed Hero photography
 * and the rest of the VibeRoom page — quiet matte frames, organic staggered rhythm,
 * and interactive hover spotlight without loud borders or visual clutter.
 */
export function ClayVibeStage({ progress }: ClayVibeStageProps) {
  const { setAuthModalOpen } = useAuth();
  const [activeId, setActiveId] = useState<string>(MOMENTS[0]!.id);
  const [likedIds, setLikedIds] = useState<string[]>([]);

  const activeMoment = MOMENTS.find((m) => m.id === activeId) ?? MOMENTS[0]!;
  const subtleShift = Math.round((progress - 0.15) * -28);

  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="relative w-full overflow-hidden border-y border-white/10 bg-[#090b08] py-16 sm:py-20">
      {/* Ultra-soft radial atmosphere */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 50% at 20% 20%, rgba(250,204,21,0.05), transparent 70%), radial-gradient(ellipse 60% 50% at 85% 80%, rgba(140,230,25,0.05), transparent 70%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
        {/* Quiet Editorial Header */}
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9da694]">
              After the prompt finishes
            </span>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#f3efe4] sm:text-3xl">
              Building took a weekend.{' '}
              <span className="font-editorial italic font-normal text-[#facc15]">
                Getting one person to care
              </span>{' '}
              is the hard part.
            </h2>
          </div>

          <p className="max-w-xs text-xs leading-relaxed text-[#9da694]">
            Hover or tap any moment below to see how solo builders turn quiet launches into real conversations.
          </p>
        </div>

        {/* SINGLE REFINED STAGGERED GALLERY STRIP (No double rows, no harsh white comic frames) */}
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 pb-4"
          style={{
            transform: `translate3d(${subtleShift}px, 0, 0)`,
            transition: 'transform 160ms ease-out',
          }}
        >
          {MOMENTS.map((item) => {
            const isActive = item.id === activeMoment.id;
            const isLiked = likedIds.includes(item.id);
            return (
              <article
                key={item.id}
                onMouseEnter={() => setActiveId(item.id)}
                onClick={() => setActiveId(item.id)}
                className={`group cursor-pointer rounded-xl border bg-[#111410] transition-all duration-300 hover:rotate-0 hover:-translate-y-1 ${
                  item.offsetClass
                } ${
                  isActive
                    ? 'border-[#facc15]/55 shadow-[0_18px_40px_rgba(0,0,0,0.65)]'
                    : 'border-white/10 opacity-85 hover:border-white/25 hover:opacity-100'
                }`}
              >
                {/* Matte 4:3 Photograph */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-[11px] bg-[#070907]">
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    loading="lazy"
                    className={`h-full w-full object-cover transition duration-500 ${
                      isActive ? 'scale-[1.03] brightness-100' : 'brightness-90 group-hover:brightness-100'
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111410] via-transparent to-black/25" />

                  <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between font-mono text-[9px]">
                    <span className="rounded-full bg-black/65 px-2 py-0.5 text-[#f3efe4]/90 backdrop-blur-sm">
                      {item.timestamp}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => toggleLike(item.id, e)}
                      aria-label={`Relatable reaction for ${item.sceneTag}`}
                      className="rounded-full bg-black/55 p-1 text-[#f3efe4]/80 backdrop-blur-sm transition hover:scale-110"
                    >
                      <Heart
                        className={`h-3 w-3 ${
                          isLiked ? 'fill-[#ff6242] text-[#ff6242]' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Quiet Editorial Caption */}
                <div className="p-3.5 space-y-1.5">
                  <div className="font-mono text-[9px] uppercase tracking-wider text-[#8ce619]/85">
                    {item.sceneTag}
                  </div>
                  <p className="text-[12px] leading-snug text-[#dcd7ca]">
                    {item.caption}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* WHISPER-QUIET NARROW FOOTNOTE BAR (Replaces clunky yellow sticky slab) */}
        <div className="mx-auto max-w-2xl">
          <div
            key={activeMoment.id}
            className="animate-fade-up flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#121510]/90 px-5 py-4 sm:flex-row sm:items-center"
          >
            <div className="space-y-0.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#facc15]">
                {activeMoment.timestamp} · How VibeRoom changes it
              </div>
              <p className="text-xs leading-relaxed text-[#ece8dc] sm:text-sm">
                {activeMoment.vibeFix}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f7f4ec] px-4 py-2 text-xs font-bold text-[#141711] transition hover:bg-[#8ce619]"
            >
              Try it free <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
