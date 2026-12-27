interface KineticWordsProps {
  text: string;
  /** Scroll progress [0..1] */
  progress: number;
  /** Window within progress where words animate in [start, end] */
  start?: number;
  end?: number;
  /** Words (lowercase stripped) to highlight in vibrant lime #8CE619 */
  highlightWords?: string[];
  className?: string;
}

/**
 * Word-by-word scroll-driven kinetic typography.
 * Words reveal sequentially with translate + crisp opacity as the user scrolls.
 */
export function KineticWords({
  text,
  progress,
  start = 0.04,
  end = 0.55,
  highlightWords = [],
  className = '',
}: KineticWordsProps) {
  const words = text.split(/\s+/).filter(Boolean);
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.28em] gap-y-[0.08em] ${className}`}>
      {words.map((word, idx) => {
        const frac = words.length <= 1 ? 0 : idx / (words.length - 1);
        const wordStart = start + frac * (end - start) * 0.82;
        const wordSpan = Math.max(0.06, (end - start) * 0.28);
        const localT = Math.max(0, Math.min(1, (progress - wordStart) / wordSpan));

        const clean = word.toLowerCase().replace(/[^a-z0-9-]/g, '');
        const isHighlighted = highlightSet.has(clean);

        return (
          <span
            key={`${idx}-${word}`}
            className={`relative inline-block transition-transform duration-100 will-change-transform ${
              isHighlighted ? 'text-[#9df32a]' : ''
            }`}
            style={{
              opacity: 0.12 + localT * 0.88,
              transform: `translateY(${(1 - localT) * 16}px) scale(${0.96 + localT * 0.04})`,
              filter: localT < 0.7 ? `blur(${(1 - localT) * 2.5}px)` : 'none',
            }}
          >
            {isHighlighted && (
              <span
                className="pointer-events-none absolute -bottom-0.5 left-0 h-[3px] rounded-full bg-[#8ce619]"
                style={{ width: `${Math.round(localT * 100)}%` }}
              />
            )}
            {word}
          </span>
        );
      })}
    </span>
  );
}
