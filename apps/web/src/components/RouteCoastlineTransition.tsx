interface RouteCoastlineTransitionProps {
  /** Color of the upper section bleeding downward into the organic map shoreline */
  topColor: string;
  /** Color of the lower section revealed beneath the shoreline */
  bottomColor: string;
  /** Flip horizontally for alternating chapter coastlines */
  flip?: boolean;
}

/**
 * Exact Route 66 California organic map-contour shoreline SVG transition:
 * Rugged coastline peninsula + scattered archipelago islands + embossed contour lines
 * separating Burnt Orange (#D4671A), Bone Cream (#EFEAD8), and Charcoal (#1B1511) bands.
 */
export function RouteCoastlineTransition({
  topColor,
  bottomColor,
  flip = false,
}: RouteCoastlineTransitionProps) {
  return (
    <div
      className="relative w-full overflow-hidden select-none leading-none"
      style={{ backgroundColor: bottomColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 165"
        preserveAspectRatio="none"
        className={`block h-20 w-full sm:h-28 lg:h-36 ${flip ? '-scale-x-100' : ''}`}
      >
        {/* Upper band coastline mask bleeding organically into the paper below */}
        <path
          fill={topColor}
          d="M0,0 L1440,0 L1440,78 C1412,84 1396,68 1368,74 C1344,79 1330,98 1304,92 C1278,86 1266,58 1236,62 C1208,66 1192,102 1158,96 C1132,91 1126,64 1094,68 C1065,72 1054,114 1020,108 C992,103 982,76 948,80 C922,83 905,122 868,118 C838,114 826,84 794,88 C762,92 752,130 718,120 C690,112 686,74 654,78 C626,82 612,118 578,114 C544,110 532,68 498,74 C468,79 456,124 418,118 C386,113 384,66 346,72 C312,77 298,116 262,108 C230,101 224,62 188,68 C154,74 140,104 104,94 C72,85 52,58 0,72 Z"
        />
        {/* Organic coastal islands & peninsulas just like Expedia California shoreline */}
        <path
          fill={topColor}
          d="M362,134 C372,126 382,132 376,144 C370,152 356,144 362,134 Z"
        />
        <path
          fill={topColor}
          d="M742,132 C754,124 776,128 766,140 C756,148 738,142 742,132 Z"
        />
        <path
          fill={topColor}
          d="M1118,124 C1132,118 1146,130 1134,142 C1122,150 1110,134 1118,124 Z"
        />
        <path
          fill={topColor}
          d="M1344,114 C1352,106 1358,122 1350,138 C1344,148 1338,126 1344,114 Z"
        />
        <circle cx="520" cy="134" r="4.5" fill={topColor} />
        <circle cx="912" cy="138" r="5" fill={topColor} />
        <circle cx="1220" cy="122" r="3.5" fill={topColor} />

        {/* Subtle topographic highlight ridge along the coastline */}
        <path
          fill="none"
          stroke={bottomColor === '#F4F2E6' || bottomColor === '#EFEAD8' ? 'rgba(23,43,31,0.09)' : 'rgba(244,242,230,0.12)'}
          strokeWidth="1.5"
          d="M0,96 C140,126 270,84 420,130 C560,155 720,98 880,134 C1040,156 1220,104 1440,118"
        />
      </svg>
    </div>
  );
}
