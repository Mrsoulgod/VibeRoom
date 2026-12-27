import React from 'react';

export interface MemeReactionOption {
  id: string;
  emoji: string;
  label: string;
}

export const MEME_REACTIONS: MemeReactionOption[] = [
  { id: 'ship_it', emoji: '🚀', label: 'Ship It' },
  { id: 'needs_roast', emoji: '💀', label: 'Needs Roast' },
  { id: 'big_brain', emoji: '🧠', label: 'Big Brain' },
  { id: 'cursed_bug', emoji: '🐛', label: 'Cursed Bug' },
  { id: 'played_it', emoji: '🕹️', label: 'Tried It' },
];

/**
 * Hand-crafted builder comic / meme strips for the Landing Page & Empty/Rule states.
 * Built with clean inline vector comic panels and newsprint paper styling so the site feels human and playful.
 */
export function BuilderMemeWall() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Meme 1: Shipped in a weekend -> 0 users */}
      <figure className="vibe-paper-note vibe-tape-strip rounded-2xl p-4 transition hover:-translate-y-0.5 md:-rotate-[0.8deg]">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-600">
          <span>MEME #01 · THE LAUNCH VOID</span>
          <span className="rounded bg-neutral-900 px-1.5 py-0.5 text-[#facc15]">TRUE STORY</span>
        </div>
        <svg viewBox="0 0 420 180" className="w-full rounded-lg border-2 border-[#141711] bg-[#fffdf5]" role="img" aria-label="Comic: built app in 48 hours, launched to crickets">
          {/* Split line */}
          <line x1="210" y1="0" x2="210" y2="180" stroke="#141711" strokeWidth="3" />
          {/* Left Panel */}
          <rect x="8" y="8" width="194" height="26" rx="4" fill="#8ce619" stroke="#141711" strokeWidth="2" />
          <text x="16" y="25" fontSize="11" fontWeight="800" fill="#141711" fontFamily="monospace">FRIDAY 2AM: SHIPPED!</text>
          {/* Happy Builder */}
          <circle cx="80" cy="95" r="24" fill="#fde68a" stroke="#141711" strokeWidth="2.5" />
          <path d="M70 90 Q74 86 78 90 M84 90 Q88 86 92 90" stroke="#141711" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M71 102 Q80 112 91 102" stroke="#141711" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <rect x="114" y="84" width="76" height="46" rx="5" fill="#141711" />
          <text x="122" y="104" fontSize="10" fill="#8ce619" fontFamily="monospace">200 OK</text>
          <text x="122" y="118" fontSize="9" fill="#facc15" fontFamily="monospace">LIVE URL!</text>
          <text x="20" y="160" fontSize="11" fontWeight="700" fill="#141711">"Surely 1,000 users tomorrow."</text>

          {/* Right Panel */}
          <rect x="218" y="8" width="194" height="26" rx="4" fill="#ff6242" stroke="#141711" strokeWidth="2" />
          <text x="226" y="25" fontSize="11" fontWeight="800" fill="#ffffff" fontFamily="monospace">SUNDAY: 0 FEEDBACK</text>
          <circle cx="290" cy="98" r="24" fill="#e5e7eb" stroke="#141711" strokeWidth="2.5" />
          <line x1="280" y1="93" x2="287" y2="93" stroke="#141711" strokeWidth="2.5" />
          <line x1="295" y1="93" x2="302" y2="93" stroke="#141711" strokeWidth="2.5" />
          <line x1="282" y1="107" x2="300" y2="107" stroke="#141711" strokeWidth="2.5" />
          {/* Tumbleweed & 0 visits */}
          <rect x="328" y="72" width="74" height="48" rx="6" fill="#fef3c7" stroke="#141711" strokeWidth="2" />
          <text x="336" y="92" fontSize="10" fontWeight="800" fill="#141711" fontFamily="monospace">Visits: 2</text>
          <text x="336" y="108" fontSize="9" fill="#6b7280" fontFamily="monospace">(both were you)</text>
          <text x="224" y="160" fontSize="11" fontWeight="700" fill="#141711">"VibeRoom fixes the silence."</text>
        </svg>
        <figcaption className="mt-2.5 flex items-center justify-between text-xs font-semibold text-neutral-800">
          <span>Why VibeRoom exists: 24-hour feedback target, zero ghost-town launches.</span>
        </figcaption>
      </figure>

      {/* Meme 2: Screen sharing .env panic */}
      <figure className="vibe-paper-note vibe-tape-strip rounded-2xl p-4 transition hover:-translate-y-0.5 md:rotate-[0.9deg]">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-600">
          <span>MEME #02 · SCREEN SHARE SURVIVAL</span>
          <span className="rounded bg-[#8ce619] px-1.5 py-0.5 text-[#141711]">LIVE ROOM RULE</span>
        </div>
        <svg viewBox="0 0 420 180" className="w-full rounded-lg border-2 border-[#141711] bg-[#141711]" role="img" aria-label="Meme: Pre-share .env check saves your API bill">
          {/* Terminal Window */}
          <rect x="14" y="14" width="392" height="152" rx="8" fill="#1b2018" stroke="#8ce619" strokeWidth="2" />
          <circle cx="32" cy="30" r="4.5" fill="#ff6242" />
          <circle cx="46" cy="30" r="4.5" fill="#facc15" />
          <circle cx="60" cy="30" r="4.5" fill="#8ce619" />
          <text x="80" y="34" fontSize="10" fill="#9da694" fontFamily="monospace">claude-code — live screen share check</text>
          <text x="26" y="64" fontSize="12" fill="#f3efe4" fontFamily="monospace">ANTHROPIC_API_KEY=</text>
          {/* Giant Yellow Tape Censor Bar */}
          <g transform="rotate(-2 260 60)">
            <rect x="172" y="46" width="210" height="26" rx="3" fill="#facc15" stroke="#141711" strokeWidth="2" />
            <text x="184" y="63" fontSize="11" fontWeight="900" fill="#141711" fontFamily="monospace">NOPE! HIDE .ENV FIRST</text>
          </g>
          <text x="26" y="102" fontSize="11" fill="#8ce619" fontFamily="monospace">$ viberoom pre-share-check --ok</text>
          <text x="26" y="124" fontSize="11" fill="#9da694" fontFamily="monospace">✔ .env tab minimized  ✔ secrets scrubbed</text>
          <text x="26" y="148" fontSize="11" fontWeight="700" fill="#facc15" fontFamily="monospace">Your bank account thanks you. Share away.</text>
        </svg>
        <figcaption className="mt-2.5 flex items-center justify-between text-xs font-semibold text-neutral-800">
          <span>Every VibeConnect Live Room starts with an explicit .env &amp; API key check.</span>
        </figcaption>
      </figure>

      {/* Meme 3: Give Before You Get */}
      <figure className="vibe-paper-note rounded-2xl p-4 transition hover:-translate-y-0.5 md:rotate-[0.6deg]">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-600">
          <span>MEME #03 · THE SOCIAL CONTRACT</span>
          <span className="rounded bg-neutral-900 px-1.5 py-0.5 text-[#8ce619]">2 REVIEWS = 1 POST</span>
        </div>
        <svg viewBox="0 0 420 155" className="w-full rounded-lg border-2 border-[#141711] bg-[#fffdf5]" role="img" aria-label="Meme: Give before you get rule">
          <rect x="14" y="18" width="175" height="118" rx="10" fill="#fef3c7" stroke="#141711" strokeWidth="2.5" />
          <text x="26" y="42" fontSize="11" fontWeight="900" fill="#141711" fontFamily="monospace">STEP 1: GIVE</text>
          <text x="26" y="64" fontSize="12" fontWeight="700" fill="#141711">Roast / review 2</text>
          <text x="26" y="82" fontSize="12" fontWeight="700" fill="#141711">apps in 60 secs.</text>
          <rect x="26" y="98" width="132" height="24" rx="6" fill="#8ce619" stroke="#141711" strokeWidth="2" />
          <text x="38" y="114" fontSize="10" fontWeight="900" fill="#141711" fontFamily="monospace">2 / 2 REVIEWED ✔</text>

          <path d="M198 76 L224 76 M216 68 L226 76 L216 84" stroke="#141711" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />

          <rect x="234" y="18" width="172" height="118" rx="10" fill="#e7f9cf" stroke="#141711" strokeWidth="2.5" />
          <text x="246" y="42" fontSize="11" fontWeight="900" fill="#141711" fontFamily="monospace">STEP 2: GET</text>
          <text x="246" y="64" fontSize="12" fontWeight="700" fill="#141711">Post your app &amp;</text>
          <text x="246" y="82" fontSize="12" fontWeight="700" fill="#141711">actually get users!</text>
          <rect x="246" y="98" width="144" height="24" rx="6" fill="#facc15" stroke="#141711" strokeWidth="2" />
          <text x="256" y="114" fontSize="10" fontWeight="900" fill="#141711" fontFamily="monospace">NO POST IGNORED</text>
        </svg>
        <figcaption className="mt-2 text-xs font-semibold text-neutral-800">
          Why nobody screams into the void: everybody tries 2 builds before dropping theirs.
        </figcaption>
      </figure>

      {/* Meme 4: Weekly Vibe Hour Beat */}
      <figure className="vibe-paper-note rounded-2xl p-4 transition hover:-translate-y-0.5 md:-rotate-[0.6deg]">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-600">
          <span>MEME #04 · WEEKLY VIBE HOUR</span>
          <span className="rounded bg-[#ff6242] px-1.5 py-0.5 text-white">5 + 20 + 20 + 15 MIN</span>
        </div>
        <svg viewBox="0 0 420 155" className="w-full rounded-lg border-2 border-[#141711] bg-[#141711]" role="img" aria-label="Meme: One lively Vibe Hour beats 24/7 empty queue">
          <text x="20" y="34" fontSize="11" fontWeight="800" fill="#ff6242" fontFamily="monospace">24/7 EMPTY LOBBY: "1 user online (you)" 😴</text>
          <line x1="20" y1="48" x2="400" y2="48" stroke="#2c3329" strokeWidth="2" strokeDasharray="4 4" />
          <text x="20" y="72" fontSize="11" fontWeight="800" fill="#8ce619" fontFamily="monospace">FRIDAY VIBE HOUR: 30 BUILDERS AT ONCE 🔥</text>
          <rect x="20" y="88" width="66" height="44" rx="6" fill="#facc15" />
          <text x="26" y="108" fontSize="10" fontWeight="900" fill="#141711" fontFamily="monospace">5m</text>
          <text x="26" y="122" fontSize="9" fontWeight="700" fill="#141711" fontFamily="monospace">Check-in</text>

          <rect x="94" y="88" width="102" height="44" rx="6" fill="#8ce619" />
          <text x="102" y="108" fontSize="10" fontWeight="900" fill="#141711" fontFamily="monospace">20m Pair #1</text>
          <text x="102" y="122" fontSize="9" fontWeight="700" fill="#141711" fontFamily="monospace">Swap screens</text>

          <rect x="204" y="88" width="102" height="44" rx="6" fill="#f3eedc" />
          <text x="212" y="108" fontSize="10" fontWeight="900" fill="#141711" fontFamily="monospace">20m Rotate</text>
          <text x="212" y="122" fontSize="9" fontWeight="700" fill="#141711" fontFamily="monospace">New builder</text>

          <rect x="314" y="88" width="86" height="44" rx="6" fill="#ff6242" />
          <text x="322" y="108" fontSize="10" fontWeight="900" fill="#ffffff" fontFamily="monospace">15m Wrap</text>
          <text x="322" y="122" fontSize="9" fontWeight="700" fill="#ffffff" fontFamily="monospace">Add friends</text>
        </svg>
        <figcaption className="mt-2 text-xs font-semibold text-neutral-800">
          One packed 60-minute window with a human host beats an empty 24/7 queue.
        </figcaption>
      </figure>
    </div>
  );
}

export function EnvSafetyMemeBanner({
  confirmed,
  onToggleConfirm,
}: {
  confirmed: boolean;
  onToggleConfirm: () => void;
}) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 px-4 py-2.5 text-xs transition ${
        confirmed
          ? 'border-[#8ce619]/50 bg-[#131e10] text-[#d9f99d]'
          : 'border-[#facc15] bg-[#f3eedc] text-[#141711] vibe-stamp-shadow'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span className="rounded bg-[#141711] px-2 py-0.5 font-mono text-[10px] font-black text-[#facc15]">
          .ENV CHECK
        </span>
        <span className="font-semibold">
          {confirmed
            ? 'Secrets tucked away! Claude Code / Antigravity / Cursor screen-share ready.'
            : 'Before clicking Share Screen: hide .env files, OpenAI/Anthropic API keys, and passwords!'}
        </span>
      </div>
      <button
        type="button"
        onClick={onToggleConfirm}
        className={`rounded-lg border-2 px-3 py-1 font-mono text-[11px] font-bold transition ${
          confirmed
            ? 'border-[#8ce619]/50 bg-[#8ce619]/15 text-[#8ce619]'
            : 'border-[#141711] bg-[#8ce619] text-[#141711] hover:bg-[#facc15]'
        }`}
      >
        {confirmed ? '✔ Keys Hidden' : 'I Hid My Keys'}
      </button>
    </div>
  );
}
