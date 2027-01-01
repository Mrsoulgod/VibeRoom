export type CoderVehicleId = 'camper' | 'sprinter' | 'roadster';

export interface CoderVehicleMeta {
  id: CoderVehicleId;
  name: string;
  tagline: string;
  badge: string;
  bodyColor: string;
  roofColor: string;
  stripeColor: string;
}

export const CODER_VEHICLES: CoderVehicleMeta[] = [
  {
    id: 'camper',
    name: "VibeCamper '66",
    tagline: 'Pop-top laptop rig + rooftop Wi-Fi dish',
    badge: 'SAGE CAMPER',
    bodyColor: '#98C78A',
    roofColor: '#F4F2E6',
    stripeColor: '#F7D432',
  },
  {
    id: 'sprinter',
    name: 'Studio Sprinter',
    tagline: 'Solar array + dual-monitor mobile desk',
    badge: 'CELADON RIG',
    bodyColor: '#B8DAB0',
    roofColor: '#225E3B',
    stripeColor: '#F7D432',
  },
  {
    id: 'roadster',
    name: 'Weekend Shipster',
    tagline: 'Open-top speedster with glowing deck',
    badge: 'PISTACHIO GT',
    bodyColor: '#C5E49D',
    roofColor: '#F7D432',
    stripeColor: '#172B1F',
  },
];

interface CoderVanSpriteProps {
  vehicleId?: CoderVehicleId;
  driving?: boolean;
  headlights?: boolean;
  className?: string;
}

/**
 * Crisp retro-editorial SVG Coder Van / Rig rendered inside hero splines,
 * the driving progress ruler, and all 5 Web-Coder Roadside Story dioramas.
 */
export function CoderVanSprite({
  vehicleId = 'camper',
  driving = true,
  headlights = true,
  className = 'w-28 h-auto',
}: CoderVanSpriteProps) {
  const v = CODER_VEHICLES.find((x) => x.id === vehicleId) ?? CODER_VEHICLES[0]!;

  return (
    <svg
      viewBox="0 0 180 96"
      className={`${className} ${driving ? 'animate-van-bob' : ''}`}
      aria-hidden="true"
    >
      {/* Ground shadow */}
      <ellipse cx="90" cy="84" rx="68" ry="6" fill="rgba(17, 29, 21, 0.35)" />

      {/* Warm headlight beam cone */}
      {headlights && (
        <polygon
          points="154,56 180,45 180,76 154,67"
          fill="url(#vanBeam)"
          opacity="0.72"
        />
      )}
      <defs>
        <linearGradient id="vanBeam" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#F7D432" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#F7D432" stopOpacity="0" />
        </linearGradient>
      </defs>

      {vehicleId === 'roadster' ? (
        <g>
          {/* Open-top Speedster Silhouette */}
          <path
            d="M22,64 L26,46 Q34,42 54,44 L76,44 L96,28 L120,44 L152,48 Q162,52 162,64 L162,72 L22,72 Z"
            fill={v.bodyColor}
            stroke="#172B1F"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M24,57 L160,57" stroke={v.roofColor} strokeWidth="5" />
          {/* Glowing laptop cockpit screen */}
          <rect x="78" y="34" width="16" height="10" rx="2" fill="#172B1F" />
          <rect x="80" y="36" width="12" height="6" rx="1" fill="#A9D996" />
          {/* Windshield */}
          <polygon points="104,44 114,31 122,44" fill="#E8F5E3" stroke="#172B1F" strokeWidth="2.2" />
          {/* Rear surf/tripod fin */}
          <rect x="34" y="37" width="28" height="6" rx="3" fill={v.roofColor} stroke="#172B1F" strokeWidth="2" />
        </g>
      ) : (
        <g>
          {/* Pop-top camper / rooftop rig luggage */}
          {vehicleId === 'camper' ? (
            <g>
              {/* Pop-up canvas sleeper / roof rack */}
              <polygon
                points="42,24 102,13 108,24"
                fill={v.stripeColor}
                stroke="#172B1F"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Surfboard + Wi-Fi satellite dish */}
              <rect x="52" y="9" width="44" height="5" rx="2.5" fill="#F4F2E6" stroke="#172B1F" strokeWidth="1.8" />
              <circle cx="118" cy="18" r="5" fill="#172B1F" />
              <path d="M113,12 Q118,7 123,12" fill="none" stroke="#F7D432" strokeWidth="1.8" />
            </g>
          ) : (
            <g>
              {/* Solar + Starlink flat panel rack */}
              <rect x="44" y="16" width="66" height="6" rx="2" fill="#172B1F" />
              <line x1="56" y1="16" x2="56" y2="22" stroke="#F7D432" strokeWidth="1.5" />
              <line x1="76" y1="16" x2="76" y2="22" stroke="#F7D432" strokeWidth="1.5" />
              <line x1="96" y1="16" x2="96" y2="22" stroke="#F7D432" strokeWidth="1.5" />
            </g>
          )}

          {/* Classic Two-Tone Upper Cabin */}
          <path
            d="M32,46 L36,26 Q38,22 46,22 L124,22 Q138,22 146,35 L154,47 L32,47 Z"
            fill={v.roofColor}
            stroke="#172B1F"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          {/* Side Windows + Glowing Terminal Code Lines */}
          <rect x="44" y="29" width="24" height="14" rx="3" fill="#172B1F" />
          <rect x="47" y="32" width="12" height="2.2" rx="1" fill="#A9D996" />
          <rect x="47" y="36" width="16" height="2.2" rx="1" fill="#F7D432" />

          <rect x="74" y="29" width="26" height="14" rx="3" fill="#172B1F" />
          <rect x="77" y="32" width="16" height="2.2" rx="1" fill="#F4F2E6" />
          <rect x="77" y="36" width="10" height="2.2" rx="1" fill="#A9D996" />

          <path
            d="M107,29 L134,29 L144,43 L107,43 Z"
            fill="#E5F3DF"
            stroke="#172B1F"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Lower Coachwork Body */}
          <path
            d="M28,47 L154,47 Q160,49 160,58 L160,71 Q160,74 155,74 L28,74 Q24,74 24,69 L24,52 Q24,47 28,47 Z"
            fill={v.bodyColor}
            stroke="#172B1F"
            strokeWidth="2.8"
          />

          {/* Iconic Route 66 V-Stripe */}
          <path d="M25,53 L128,53 L146,47 L156,47 L156,56 L132,60 L25,60 Z" fill={v.stripeColor} />

          {/* Tiny "VIBE-66" Badge on side door */}
          <rect x="82" y="61" width="32" height="9" rx="2" fill="#172B1F" />
          <text
            x="98"
            y="68"
            textAnchor="middle"
            fontSize="6"
            fontWeight="900"
            fontFamily="monospace"
            fill="#F7D432"
          >
            CODE 66
          </text>
        </g>
      )}

      {/* Bumpers & Headlight */}
      <rect x="19" y="68" width="10" height="6" rx="2" fill="#F4F2E6" stroke="#172B1F" strokeWidth="2" />
      <rect x="154" y="68" width="10" height="6" rx="2" fill="#F4F2E6" stroke="#172B1F" strokeWidth="2" />
      <circle cx="157" cy="57" r="4.5" fill="#F7D432" stroke="#172B1F" strokeWidth="2" />

      {/* Rotating Chrome + Pine Wheels */}
      {[52, 130].map((wx) => (
        <g key={wx} transform={`translate(${wx}, 75)`}>
          <circle r="13" fill="#172B1F" />
          <circle r="8.5" fill="#F4F2E6" stroke="#172B1F" strokeWidth="1.8" />
          <g className={driving ? 'animate-wheel-spin' : ''}>
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#172B1F" strokeWidth="2" />
            <line x1="0" y1="-6" x2="0" y2="6" stroke="#172B1F" strokeWidth="2" />
            <circle r="3" fill="#F7D432" stroke="#172B1F" strokeWidth="1.5" />
          </g>
        </g>
      ))}
    </svg>
  );
}

interface RoadsideStoryDioramaProps {
  kind: 'canyon' | 'checkpoint' | 'diner' | 'arcade' | 'pier';
  mile: string;
  vehicleId: CoderVehicleId;
}

/**
 * 5 bespoke editorial Route 66 Web-Coder Dioramas where the user's chosen Coder Van
 * arrives at every milestone along the 2,448-mile highway.
 */
export function RoadsideStoryDiorama({
  kind,
  mile,
  vehicleId,
}: RoadsideStoryDioramaProps) {
  const skyBg =
    kind === 'canyon'
      ? '#7FA873'
      : kind === 'checkpoint'
        ? '#224732'
        : kind === 'diner'
          ? '#16281E'
          : kind === 'arcade'
            ? '#132219'
            : '#8AB87B';

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-[#172B1F] bg-[#111D15] shadow-[4px_4px_0px_#172B1F]">
      <svg viewBox="0 0 560 300" className="block h-60 w-full sm:h-72" aria-hidden="true">
        <rect width="560" height="300" fill={skyBg} />

        {/* Embossed topographic waves */}
        <path
          d="M-10,48 Q120,16 260,52 T570,40"
          fill="none"
          stroke="rgba(244,242,230,0.16)"
          strokeWidth="1.4"
        />
        <path
          d="M-10,88 Q155,48 300,92 T570,78"
          fill="none"
          stroke="rgba(244,242,230,0.12)"
          strokeWidth="1.2"
        />

        {/* Sun / Moon disc */}
        <circle cx="448" cy="72" r="42" fill="#F7D432" opacity="0.92" />
        <circle cx="448" cy="72" r="64" fill="#F7D432" opacity="0.16" />

        {/* Scene-specific Web Coder Architecture */}
        {kind === 'canyon' && (
          <g>
            {/* Desert sage mesas */}
            <path d="M0,192 L78,130 L152,165 L240,118 L345,162 L440,126 L560,175 L560,300 L0,300 Z" fill="#2A4D38" />
            <path d="M0,218 Q185,186 365,214 T560,202 L560,300 L0,300 Z" fill="#172B1F" />
            {/* Roadside Laptop Billboard: 0 ACTIVE USERS */}
            <g transform="translate(345, 110)">
              <rect x="65" y="72" width="10" height="44" fill="#172B1F" />
              <rect width="144" height="76" rx="8" fill="#F4F2E6" stroke="#172B1F" strokeWidth="3" />
              <rect x="10" y="12" width="124" height="36" rx="4" fill="#172B1F" />
              <text x="20" y="29" fontSize="9" fontFamily="monospace" fontWeight="900" fill="#A9D996">
                DEPLOYED IN 4H
              </text>
              <text x="20" y="42" fontSize="10" fontFamily="monospace" fontWeight="900" fill="#F7D432">
                LIVE USERS: 0
              </text>
              <polyline points="14,62 56,62 84,62 128,62" fill="none" stroke="#8AB87B" strokeWidth="3" />
            </g>
          </g>
        )}

        {kind === 'checkpoint' && (
          <g>
            <path d="M0,212 L560,212 L560,300 L0,300 Z" fill="#172B1F" />
            {/* Customs / .env Scanner Arch */}
            <rect x="332" y="96" width="18" height="122" rx="4" fill="#F4F2E6" stroke="#172B1F" strokeWidth="3" />
            <rect x="488" y="96" width="18" height="122" rx="4" fill="#F4F2E6" stroke="#172B1F" strokeWidth="3" />
            <rect x="316" y="72" width="206" height="34" rx="8" fill="#F7D432" stroke="#172B1F" strokeWidth="3" />
            <text x="419" y="93" textAnchor="middle" fontSize="11" fontWeight="900" fontFamily="monospace" fill="#172B1F">
              .ENV GUARD GATE · OK
            </text>
            {/* Laser scrub lines */}
            <line x1="350" y1="126" x2="488" y2="126" stroke="#A9D996" strokeWidth="2.5" strokeDasharray="6 4" />
            <line x1="350" y1="146" x2="488" y2="146" stroke="#F7D432" strokeWidth="2.5" strokeDasharray="6 4" />
            {/* Redacted pill floating above */}
            <g transform="translate(352, 162)">
              <rect width="132" height="30" rx="6" fill="#111D15" stroke="#A9D996" strokeWidth="2" />
              <text x="66" y="19" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="900" fill="#F7D432">
                sk_live_[REDACTED]
              </text>
            </g>
          </g>
        )}

        {kind === 'diner' && (
          <g>
            <path d="M0,210 L560,210 L560,300 L0,300 Z" fill="#1F3629" />
            {/* Retro Sage & Yellow Roadside Vibe Bar Diner */}
            <g transform="translate(268, 92)">
              <rect width="248" height="118" rx="10" fill="#F4F2E6" stroke="#172B1F" strokeWidth="3" />
              <rect x="-8" y="-16" width="264" height="24" rx="6" fill="#F7D432" stroke="#172B1F" strokeWidth="3" />
              <text x="124" y="-1" textAnchor="middle" fontSize="11" fontWeight="900" fontFamily="monospace" fill="#172B1F">
                THE DAILY VIBE DINER · 1–2 PM ET
              </text>
              {/* Two glowing app review booths inside */}
              <rect x="18" y="24" width="98" height="72" rx="6" fill="#172B1F" />
              <rect x="26" y="34" width="82" height="28" rx="3" fill="#8AB87B" />
              <circle cx="44" cy="78" r="8" fill="#F7D432" />
              <circle cx="90" cy="78" r="8" fill="#B8DAB0" />

              <rect x="132" y="24" width="98" height="72" rx="6" fill="#172B1F" />
              <rect x="140" y="34" width="82" height="28" rx="3" fill="#A9D996" />
              <text x="181" y="51" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="900" fill="#172B1F">
                LIVE SCREEN SHARE
              </text>
              <circle cx="158" cy="78" r="8" fill="#F4F2E6" />
              <circle cx="204" cy="78" r="8" fill="#F7D432" />
            </g>
          </g>
        )}

        {kind === 'arcade' && (
          <g>
            <path d="M0,210 L560,210 L560,300 L0,300 Z" fill="#172B1F" />
            {/* Drive-In Cinema / Playable.sh Screen */}
            <g transform="translate(274, 70)">
              <rect x="108" y="106" width="22" height="40" fill="#2A4D38" />
              <rect width="238" height="122" rx="12" fill="#F4F2E6" stroke="#172B1F" strokeWidth="3.5" />
              <rect x="12" y="12" width="214" height="84" rx="6" fill="#172B1F" />
              <text x="119" y="42" textAnchor="middle" fontSize="14" fontWeight="900" fontFamily="sans-serif" fill="#F7D432">
                PLAY IN 30 SECONDS
              </text>
              <text x="119" y="62" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#A9D996">
                46 LIVE BROWSER &amp; AI BUILDS
              </text>
              <rect x="74" y="72" width="90" height="16" rx="8" fill="#8AB87B" />
              <text x="119" y="83" textAnchor="middle" fontSize="8" fontWeight="900" fontFamily="monospace" fill="#172B1F">
                1-TAP REACTION
              </text>
            </g>
          </g>
        )}

        {kind === 'pier' && (
          <g>
            {/* Ocean horizon waves in botanical celadon */}
            <path d="M0,206 Q140,188 280,206 T560,200 L560,300 L0,300 Z" fill="#225E3B" />
            <path d="M0,226 Q140,210 280,228 T560,220 L560,300 L0,300 Z" fill="#172B1F" />
            {/* Wooden pier pilings + Route 66 End-of-Trail Arch */}
            <g transform="translate(298, 92)">
              <rect x="12" y="24" width="14" height="110" fill="#3B2F23" />
              <rect x="192" y="24" width="14" height="110" fill="#3B2F23" />
              <path d="M4,46 Q109,0 214,46 L214,72 Q109,26 4,72 Z" fill="#F7D432" stroke="#172B1F" strokeWidth="3" />
              <text x="109" y="45" textAnchor="middle" fontSize="11" fontWeight="900" fontFamily="monospace" fill="#172B1F">
                SHIP PIER · 100% YOUR IP
              </text>
            </g>
          </g>
        )}

        {/* Highway asphalt ribbon at foreground */}
        <rect x="0" y="220" width="560" height="80" fill="#172B1F" />
        <line x1="0" y1="222" x2="560" y2="222" stroke="#A9D996" strokeWidth="2.5" opacity="0.6" />
        <line
          x1="0"
          y1="262"
          x2="560"
          y2="262"
          stroke="#F7D432"
          strokeWidth="4"
          strokeDasharray="20 14"
        />

        {/* Stop milepost sign upper left */}
        <g transform="translate(24, 24)">
          <rect width="142" height="44" rx="8" fill="#F4F2E6" stroke="#172B1F" strokeWidth="2.5" />
          <text x="14" y="19" fontSize="10" fontWeight="900" fontFamily="monospace" fill="#225E3B">
            {mile}
          </text>
          <text x="14" y="34" fontSize="11" fontWeight="900" fontFamily="sans-serif" fill="#172B1F">
            {kind.toUpperCase()} STOP
          </text>
        </g>

        {/* User's Chosen Coder Van cruising right along the foreground road */}
        <g transform="translate(56, 178) scale(1.06)">
          <CoderVanSpriteSvgContent vehicleId={vehicleId} />
        </g>
      </svg>
    </div>
  );
}

/** Inline pure-SVG fragment helper so the van renders directly inside the diorama <svg> */
function CoderVanSpriteSvgContent({ vehicleId }: { vehicleId: CoderVehicleId }) {
  const v = CODER_VEHICLES.find((x) => x.id === vehicleId) ?? CODER_VEHICLES[0]!;
  return (
    <g>
      <polygon points="154,56 205,40 205,78 154,67" fill="#F7D432" opacity="0.22" />
      {vehicleId === 'roadster' ? (
        <g>
          <path
            d="M22,64 L26,46 Q34,42 54,44 L76,44 L96,28 L120,44 L152,48 Q162,52 162,64 L162,72 L22,72 Z"
            fill={v.bodyColor}
            stroke="#172B1F"
            strokeWidth="2.8"
          />
          <path d="M24,57 L160,57" stroke={v.roofColor} strokeWidth="5" />
          <rect x="78" y="34" width="16" height="10" rx="2" fill="#172B1F" />
          <rect x="80" y="36" width="12" height="6" rx="1" fill="#A9D996" />
        </g>
      ) : (
        <g>
          {vehicleId === 'camper' && (
            <polygon points="42,24 102,13 108,24" fill={v.stripeColor} stroke="#172B1F" strokeWidth="2.4" />
          )}
          <path
            d="M32,46 L36,26 Q38,22 46,22 L124,22 Q138,22 146,35 L154,47 L32,47 Z"
            fill={v.roofColor}
            stroke="#172B1F"
            strokeWidth="2.8"
          />
          <rect x="44" y="29" width="24" height="14" rx="3" fill="#172B1F" />
          <rect x="74" y="29" width="26" height="14" rx="3" fill="#172B1F" />
          <path d="M107,29 L134,29 L144,43 L107,43 Z" fill="#E5F3DF" stroke="#172B1F" strokeWidth="2.2" />
          <path
            d="M28,47 L154,47 Q160,49 160,58 L160,71 Q160,74 155,74 L28,74 Q24,74 24,69 L24,52 Q24,47 28,47 Z"
            fill={v.bodyColor}
            stroke="#172B1F"
            strokeWidth="2.8"
          />
          <path d="M25,53 L128,53 L146,47 L156,47 L156,56 L132,60 L25,60 Z" fill={v.stripeColor} />
        </g>
      )}
      <circle cx="157" cy="57" r="4.5" fill="#F7D432" stroke="#172B1F" strokeWidth="2" />
      <circle cx="52" cy="75" r="12" fill="#172B1F" />
      <circle cx="52" cy="75" r="7.5" fill="#F4F2E6" />
      <circle cx="130" cy="75" r="12" fill="#172B1F" />
      <circle cx="130" cy="75" r="7.5" fill="#F4F2E6" />
    </g>
  );
}
