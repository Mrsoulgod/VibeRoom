import { useEffect, useId, useRef, useState } from 'react';

interface BubblyCoastlineProps {
  topColor: string;
  bottomColor: string;
  flip?: boolean;
}

const BUBBLE_SPANS = [
  { cx: 110, cy: 108, r: 24, delay: '0s' },
  { cx: 215, cy: 122, r: 16, delay: '0.4s' },
  { cx: 340, cy: 104, r: 29, delay: '0.8s' },
  { cx: 470, cy: 128, r: 18, delay: '1.1s' },
  { cx: 590, cy: 112, r: 34, delay: '0.2s' },
  { cx: 730, cy: 126, r: 20, delay: '0.9s' },
  { cx: 860, cy: 106, r: 31, delay: '0.5s' },
  { cx: 995, cy: 132, r: 15, delay: '1.4s' },
  { cx: 1120, cy: 110, r: 28, delay: '0.3s' },
  { cx: 1260, cy: 124, r: 22, delay: '0.7s' },
  { cx: 1375, cy: 102, r: 26, delay: '1.2s' },
];

/**
 * Gooey SVG metaball coastline transition: upper band bubbles & merges organically
 * into the lower band with drifting archipelago droplets rather than a hard straight cut.
 */
export function BubblyCoastline({ topColor, bottomColor, flip = false }: BubblyCoastlineProps) {
  const filterId = useId().replace(/:/g, '');
  return (
    <div
      className="relative w-full overflow-hidden select-none leading-none"
      style={{ backgroundColor: bottomColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 185"
        preserveAspectRatio="none"
        className={`block h-24 w-full sm:h-32 lg:h-40 ${flip ? '-scale-x-100' : ''}`}
      >
        <defs>
          <filter id={`goo-${filterId}`}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>

        <g filter={`url(#goo-${filterId})`} fill={topColor}>
          {/* Upper liquid shoreline base */}
          <path d="M0,0 L1440,0 L1440,86 C1375,98 1310,64 1230,90 C1145,116 1085,68 995,94 C915,118 845,74 750,96 C665,115 595,68 505,98 C425,124 350,76 265,98 C175,120 95,72 0,92 Z" />
          {/* Bubbling droplets coalescing along the shore */}
          {BUBBLE_SPANS.map((b, idx) => (
            <circle
              key={idx}
              cx={b.cx}
              cy={b.cy}
              r={b.r}
              className="animate-bubble-float"
              style={{ animationDelay: b.delay }}
            />
          ))}
        </g>

        {/* Detached floating coastal droplets + subtle topographic contour line */}
        <circle cx="290" cy="148" r="7" fill={topColor} className="animate-bubble-float" />
        <circle cx="660" cy="156" r="8" fill={topColor} className="animate-bubble-float" style={{ animationDelay: '0.6s' }} />
        <circle cx="1055" cy="148" r="6" fill={topColor} className="animate-bubble-float" style={{ animationDelay: '1.1s' }} />
        <circle cx="1310" cy="144" r="5" fill={topColor} className="animate-bubble-float" style={{ animationDelay: '0.3s' }} />

        <path
          fill="none"
          stroke={bottomColor === '#0A0D0B' ? 'rgba(149,223,117,0.16)' : 'rgba(10,13,11,0.1)'}
          strokeWidth="1.4"
          d="M0,126 C180,158 340,104 540,148 C740,174 920,116 1120,152 C1280,170 1380,134 1440,144"
        />
      </svg>
    </div>
  );
}

interface BubblyRevealStageProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Staggered bubbly reveal container: instead of popping into a rectangular box,
 * the inner showcase blooms open through expanding organic liquid bubbles as it scrolls into view.
 */
export function BubblyRevealStage({ children, className = '' }: BubblyRevealStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const clipId = useId().replace(/:/g, '');
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          obs.disconnect();
        }
      },
      { threshold: 0.16 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const bubbles = [
    { cx: 0.18, cy: 0.35, r: 0.28, delay: 0 },
    { cx: 0.45, cy: 0.25, r: 0.34, delay: 70 },
    { cx: 0.78, cy: 0.32, r: 0.3, delay: 130 },
    { cx: 0.32, cy: 0.68, r: 0.35, delay: 180 },
    { cx: 0.64, cy: 0.65, r: 0.38, delay: 230 },
    { cx: 0.5, cy: 0.5, r: 0.68, delay: 280 },
  ];

  return (
    <div ref={hostRef} className={`relative ${className}`}>
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <clipPath id={`clip-${clipId}`} clipPathUnits="objectBoundingBox">
            {bubbles.map((b, i) => (
              <circle
                key={i}
                cx={b.cx}
                cy={b.cy}
                r={revealed ? b.r : 0.001}
                style={{
                  transition: `r 760ms cubic-bezier(0.22, 1, 0.36, 1) ${b.delay}ms`,
                }}
              />
            ))}
          </clipPath>
        </defs>
      </svg>

      <div
        style={{
          clipPath: `url(#clip-${clipId})`,
          transform: revealed ? 'scale(1)' : 'scale(0.95)',
          transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {children}
      </div>
    </div>
  );
}
