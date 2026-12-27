function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function segment(progress: number, start: number, end: number): number {
  return clamp01((progress - start) / Math.max(0.0001, end - start));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface ClayVibeStageProps {
  /** Scroll progress across the Hero section [0 .. 1] */
  progress: number;
}

/**
 * Full-Width Panoramic Hero Animation:
 * Left Wing: Live Yellow Stories + Build Reel cutouts wired by rolling gradient beam
 * Center Stage: Large sculpted 3D Clay Laptop flipping open + Clay `vibes/` folder dropping in
 * Right Wing: Live 1-on-1 VibeConnect + Secret-Scrubbed Prompt Stream
 */
export function ClayVibeStage({ progress }: ClayVibeStageProps) {
  const openT = easeOutCubic(segment(progress, 0.0, 0.40));
  const folderDropT = easeOutBack(segment(progress, 0.18, 0.65));
  const squashPhase = segment(progress, 0.58, 0.78);
  const wingSpreadT = easeOutCubic(segment(progress, 0.15, 0.75));

  const lidRotateX = lerp(42, 0, openT);
  const stageTiltY = lerp(-8, 7, progress);

  const folderY = lerp(-180, 6, folderDropT);
  const folderOpacity = clamp01(segment(progress, 0.10, 0.24));
  const folderScaleY =
    squashPhase > 0 && squashPhase < 1 ? 1 - Math.sin(squashPhase * Math.PI) * 0.14 : 1;
  const folderScaleX =
    squashPhase > 0 && squashPhase < 1 ? 1 + Math.sin(squashPhase * Math.PI) * 0.1 : 1;

  const dashOffset = lerp(240, 0, clamp01(segment(progress, 0.10, 0.80)));

  return (
    <div
      className="relative grid min-h-[460px] w-full items-center gap-6 overflow-hidden px-4 py-8 select-none lg:grid-cols-12 lg:px-8"
      style={{ perspective: '1500px' }}
    >
      {/* Traveling Gradient Line across the Stage */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden opacity-45">
        <div className="animate-beam-slide h-full w-1/3 bg-gradient-to-r from-transparent via-[#facc15] to-[#8ce619]" />
      </div>

      {/* Ambient Lime + Yellow Radial Glows filling left, center, right */}
      <div
        className="animate-drift-glow pointer-events-none absolute left-1/4 top-1/3 h-80 w-80 rounded-full blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(140,230,25,0.22) 0%, transparent 70%)',
        }}
      />
      <div
        className="animate-drift-glow pointer-events-none absolute right-1/4 bottom-1/4 h-72 w-72 rounded-full blur-3xl"
        style={{
          animationDelay: '2.5s',
          background: 'radial-gradient(circle, rgba(250,204,21,0.16) 0%, transparent 70%)',
        }}
      />

      {/* LEFT WING: Stories & Yellow Build Reel Collage */}
      <div
        className="relative z-10 hidden space-y-4 lg:col-span-3 lg:block"
        style={{
          transform: `translateY(${lerp(22, -12, wingSpreadT)}px) rotate(${lerp(-4, -1.5, wingSpreadT)}deg)`,
        }}
      >
        <div className="clay-pill rounded-2xl border border-yellow-400/35 p-3.5 shadow-2xl">
          <div className="flex items-center justify-between text-[10px]">
            <span className="vibe-yellow-grad rounded-full px-2 py-0.5 font-extrabold uppercase">
              Build Reel
            </span>
            <span className="font-mono text-yellow-200">9:16 · 14s</span>
          </div>
          <div className="mt-2.5 flex h-24 items-center justify-center rounded-xl border border-yellow-400/20 bg-[#050705]">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-400 text-[#090702] shadow-lg shadow-yellow-400/30">
              <span className="ml-0.5 h-0 w-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-[#090702]" />
            </div>
          </div>
          <div className="mt-2 text-xs font-semibold text-white">Trim, crop &amp; ship</div>
        </div>

        <div className="clay-pill rounded-2xl border border-[#8ce619]/30 p-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="vibe-story-ring h-7 w-7 rounded-full p-[2px]">
              <span className="flex h-full w-full items-center justify-center rounded-full bg-[#050705] text-[10px] font-bold text-white">
                M
              </span>
            </span>
            <div>
              <div className="font-semibold text-white">@mira_vibes</div>
              <div className="text-[10px] text-yellow-300">24h Builder Story</div>
            </div>
          </div>
        </div>
      </div>

      {/* CENTER STAGE: Oversized 3D Clay Laptop + Clay `vibes/` Folder */}
      <div
        className="relative z-20 flex items-center justify-center lg:col-span-6"
        style={{ perspective: '1400px' }}
      >
        {/* Connecting SVG Rolling Wires */}
        <svg
          viewBox="0 0 600 360"
          className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block"
        >
          <path
            d="M 10 130 C 80 130, 110 185, 165 185"
            fill="none"
            stroke="url(#wireGradLeft)"
            strokeWidth="2.5"
            strokeDasharray="7 6"
            strokeDashoffset={dashOffset}
          />
          <path
            d="M 590 190 C 510 190, 480 155, 430 155"
            fill="none"
            stroke="url(#wireGradRight)"
            strokeWidth="2.5"
            strokeDasharray="7 6"
            strokeDashoffset={dashOffset}
          />
          <defs>
            <linearGradient id="wireGradLeft" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#8ce619" />
            </linearGradient>
            <linearGradient id="wireGradRight" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8ce619" />
              <stop offset="100%" stopColor="#facc15" />
            </linearGradient>
          </defs>
        </svg>

        <div
          className="animate-clay-float relative flex scale-105 flex-col items-center justify-center sm:scale-125"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateY(${stageTiltY}deg) rotateX(4deg)`,
          }}
        >
          <div
            className="absolute -bottom-10 h-12 w-80 rounded-full bg-black/85 blur-xl sm:w-96"
            style={{ transform: 'rotateX(75deg)' }}
          />

          {/* Sculpted Clay Screen Lid */}
          <div
            className="relative h-48 w-80 origin-bottom rounded-[30px] border border-[#8ce619]/35 p-3 sm:h-56 sm:w-96"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${-lidRotateX}deg)`,
              background: 'linear-gradient(155deg, #1e2f16 0%, #0f160b 65%, #070a06 100%)',
              boxShadow:
                'inset 0 3px 6px rgba(157, 243, 42, 0.28), inset 0 -6px 14px rgba(0,0,0,0.7), 0 24px 48px rgba(0,0,0,0.75)',
            }}
          >
            <div className="mx-auto mb-2 flex h-2 w-8 items-center justify-center rounded-full bg-black/75">
              <span className="h-1 w-1 rounded-full bg-yellow-400" />
            </div>

            <div className="relative h-[calc(100%-1rem)] w-full overflow-hidden rounded-[20px] border border-[#8ce619]/25 bg-[#050805] p-4 shadow-inner">
              <div className="mb-2.5 flex items-center justify-between">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#8ce619]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <span className="rounded-full bg-[#8ce619]/15 px-2.5 py-0.5 font-mono text-[9px] font-bold text-[#9df32a]">
                  viberoom · live
                </span>
              </div>

              <div className="space-y-2">
                <div className="h-2.5 w-4/5 rounded-full bg-gradient-to-r from-[#facc15] via-[#8ce619] to-transparent" />
                <div className="h-2 w-3/5 rounded-full bg-white/15" />
                <div className="grid grid-cols-2 gap-2 pt-1.5">
                  <div className="rounded-xl border border-[#8ce619]/30 bg-[#0d150a] p-2">
                    <div className="text-[9px] font-bold text-[#8ce619]">VibeConnect</div>
                    <div className="mt-1 h-1.5 w-4/5 rounded-full bg-white/20" />
                  </div>
                  <div className="rounded-xl border border-yellow-400/30 bg-[#151408] p-2">
                    <div className="text-[9px] font-bold text-yellow-300">Build Reels</div>
                    <div className="mt-1 h-1.5 w-2/3 rounded-full bg-yellow-400/55" />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 font-mono text-[9px] text-[#98a692]">
                  <span>{progress > 0.3 ? 'vibes/ folder docked' : 'scroll to unfold workspace'}</span>
                  <span className="animate-soft-pulse h-2 w-2 rounded-full bg-[#8ce619]" />
                </div>
              </div>
            </div>
          </div>

          {/* Sculpted Clay Keyboard Base */}
          <div
            className="relative -mt-1.5 h-14 w-88 origin-top rounded-b-[28px] rounded-t-[10px] border border-[#8ce619]/25 px-6 py-2.5 sm:w-[416px]"
            style={{
              transform: 'rotateX(62deg)',
              background: 'linear-gradient(180deg, #213219 0%, #0f170c 72%, #080c06 100%)',
              boxShadow:
                'inset 0 2px 4px rgba(157, 243, 42, 0.32), 0 20px 36px rgba(0,0,0,0.85)',
            }}
          >
            <div className="grid grid-cols-8 gap-1.5 opacity-85">
              {Array.from({ length: 16 }).map((_, i) => (
                <div
                  key={i}
                  className="h-2 rounded-md bg-black/75 shadow-[inset_0_1px_1px_rgba(140,230,25,0.22)]"
                />
              ))}
            </div>
            <div className="mx-auto mt-1.5 h-2.5 w-24 rounded-full bg-black/60 shadow-inner" />
          </div>

          {/* Sculpted Two-Tone Clay Vibe Folder */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{
              opacity: folderOpacity,
              transform: `translate(-50%, calc(-50% + ${folderY}px)) scale(${folderScaleX}, ${folderScaleY})`,
            }}
          >
            <svg
              width="172"
              height="142"
              viewBox="0 0 176 146"
              className="drop-shadow-[0_22px_32px_rgba(0,0,0,0.75)]"
            >
              <defs>
                <linearGradient id="limeYellowBack" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="100%" stopColor="#8ce619" />
                </linearGradient>
                <linearGradient id="limeYellowFront" x1="0" y1="0" x2="0.25" y2="1">
                  <stop offset="0%" stopColor="#befa64" />
                  <stop offset="55%" stopColor="#8ce619" />
                  <stop offset="100%" stopColor="#4da309" />
                </linearGradient>
              </defs>
              <path
                d="M18 32 C18 20 26 14 38 14 L70 14 C78 14 82 22 88 26 L146 26 C158 26 164 34 164 46 L164 114 C164 126 156 134 144 134 L34 134 C22 134 18 126 18 114 Z"
                fill="url(#limeYellowBack)"
              />
              <rect x="34" y="24" width="108" height="44" rx="10" fill="#fefce8" />
              <rect x="46" y="34" width="62" height="6" rx="3" fill="#eab308" opacity="0.7" />
              <rect x="46" y="45" width="82" height="5" rx="2.5" fill="#8ce619" opacity="0.6" />
              <rect x="14" y="44" width="152" height="90" rx="24" fill="url(#limeYellowFront)" />
              <path
                d="M28 50 L150 50"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <rect x="34" y="68" width="112" height="40" rx="14" fill="rgba(5,10,3,0.82)" />
              <text
                x="90"
                y="92"
                textAnchor="middle"
                fill="#fde047"
                fontFamily="monospace"
                fontSize="13"
                fontWeight="700"
              >
                vibes/
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* RIGHT WING: Live VibeConnect Pair & Scrubbed Token Card */}
      <div
        className="relative z-10 hidden space-y-4 lg:col-span-3 lg:block"
        style={{
          transform: `translateY(${lerp(-14, 18, wingSpreadT)}px) rotate(${lerp(4, 1.5, wingSpreadT)}deg)`,
        }}
      >
        <div className="clay-pill rounded-2xl border border-[#8ce619]/35 p-3.5 shadow-2xl">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-mono font-bold text-[#8ce619]">VIBECONNECT</span>
            <span className="h-2 w-2 rounded-full bg-[#8ce619] animate-soft-pulse" />
          </div>
          <div className="mt-2.5 flex gap-2">
            <div className="h-14 flex-[1.5] rounded-xl border border-[#8ce619]/30 bg-[#050705] p-2 font-mono text-[9px] text-[#9df32a]">
              1.5x Screen
            </div>
            <div className="h-14 flex-1 rounded-xl border border-white/15 bg-[#050705] p-2 font-mono text-[9px] text-zinc-300">
              1x Cam
            </div>
          </div>
          <div className="mt-2 text-xs font-semibold text-white">Direct WebRTC Pair</div>
        </div>

        <div className="clay-pill rounded-2xl border border-[#8ce619]/30 p-3 font-mono text-[10px]">
          <div className="text-zinc-400">Scrubbed before publish:</div>
          <div className="mt-1 font-bold text-[#8ce619]">KEY=[REDACTED:openai]</div>
        </div>
      </div>
    </div>
  );
}
