export interface MemeReactionOption {
  id: string;
  emoji: string;
  label: string;
}

export const MEME_REACTIONS: MemeReactionOption[] = [
  { id: 'ship_it', emoji: '🚀', label: 'Ship It' },
  { id: 'needs_roast', emoji: '💀', label: 'Needs Roast' },
  { id: 'big_brain', emoji: '🧠', label: 'Big Brain' },
  { id: 'cursed_bug', emoji: '🐛', label: 'Found Bug' },
  { id: 'played_it', emoji: '⚡', label: 'Tested Live' },
];

export function EnvSafetyMemeBanner({
  confirmed,
  onToggleConfirm,
}: {
  confirmed: boolean;
  onToggleConfirm: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#facc15]/60 bg-[#18160c] px-4 py-2.5 text-xs">
      <div className="flex items-center gap-2.5">
        <span className="rounded bg-[#facc15] px-2 py-0.5 font-mono text-[10px] font-black text-[#141711]">
          PRE-SHARE GUARD
        </span>
        <span className="text-[#f3efe4]">
          Hide <code>.env</code>, API keys &amp; customer tokens before sharing your screen.
        </span>
      </div>
      <button
        type="button"
        onClick={onToggleConfirm}
        className={`rounded-lg border px-3 py-1 font-mono text-[11px] font-bold transition ${
          confirmed
            ? 'border-[#8ce619] bg-[#8ce619] text-[#141711]'
            : 'border-[#facc15] bg-[#facc15]/10 text-[#facc15] hover:bg-[#facc15]/20'
        }`}
      >
        {confirmed ? '✔ Keys Hidden' : 'Confirm Keys Hidden'}
      </button>
    </div>
  );
}
