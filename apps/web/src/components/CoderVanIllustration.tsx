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
    badge: 'LIGHT GREEN BUS',
    bodyColor: '#95DF75',
    roofColor: '#EFF6EA',
    stripeColor: '#FAE03C',
  },
  {
    id: 'sprinter',
    name: 'Clinic Shuttle Bus',
    tagline: 'Medical field rig + dual-monitor cabin',
    badge: 'FIELD SHUTTLE',
    bodyColor: '#B8F09F',
    roofColor: '#0A0D0B',
    stripeColor: '#FAE03C',
  },
  {
    id: 'roadster',
    name: 'Weekend Shipster',
    tagline: 'Open-top speedster with glowing terminal',
    badge: 'SPRINT GT',
    bodyColor: '#A9EA8A',
    roofColor: '#FAE03C',
    stripeColor: '#0A0D0B',
  },
];

interface CoderVanSpriteProps {
  vehicleId?: CoderVehicleId;
  driving?: boolean;
  headlights?: boolean;
  className?: string;
}

/**
 * Light-Green, Black & Yellow Coder Camper Bus / Rig Sprite.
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
      <ellipse cx="90" cy="84" rx="68" ry="6" fill="rgba(10, 13, 11, 0.4)" />

      {headlights && (
        <polygon points="154,56 180,44 180,76 154,67" fill="url(#vanBeamV2)" opacity="0.78" />
      )}
      <defs>
        <linearGradient id="vanBeamV2" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#FAE03C" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FAE03C" stopOpacity="0" />
        </linearGradient>
      </defs>

      {vehicleId === 'roadster' ? (
        <g>
          <path
            d="M22,64 L26,46 Q34,42 54,44 L76,44 L96,28 L120,44 L152,48 Q162,52 162,64 L162,72 L22,72 Z"
            fill={v.bodyColor}
            stroke="#0A0D0B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M24,57 L160,57" stroke={v.roofColor} strokeWidth="5" />
          <rect x="78" y="34" width="16" height="10" rx="2" fill="#0A0D0B" />
          <rect x="80" y="36" width="12" height="6" rx="1" fill="#95DF75" />
          <polygon points="104,44 114,31 122,44" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="2.2" />
          <rect x="34" y="37" width="28" height="6" rx="3" fill={v.roofColor} stroke="#0A0D0B" strokeWidth="2" />
        </g>
      ) : (
        <g>
          {vehicleId === 'camper' ? (
            <g>
              <polygon
                points="42,24 102,13 108,24"
                fill={v.stripeColor}
                stroke="#0A0D0B"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <rect x="52" y="9" width="44" height="5" rx="2.5" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="1.8" />
              <circle cx="118" cy="18" r="5" fill="#0A0D0B" />
              <path d="M113,12 Q118,7 123,12" fill="none" stroke="#FAE03C" strokeWidth="1.8" />
            </g>
          ) : (
            <g>
              {/* Medical + Coding Shuttle Bus Roof Cross & Solar Array */}
              <rect x="44" y="15" width="68" height="7" rx="2.5" fill="#0A0D0B" />
              <rect x="73" y="10" width="10" height="4" rx="1" fill="#95DF75" stroke="#0A0D0B" strokeWidth="1.4" />
              <line x1="56" y1="15" x2="56" y2="22" stroke="#FAE03C" strokeWidth="1.5" />
              <line x1="98" y1="15" x2="98" y2="22" stroke="#FAE03C" strokeWidth="1.5" />
            </g>
          )}

          <path
            d="M32,46 L36,26 Q38,22 46,22 L124,22 Q138,22 146,35 L154,47 L32,47 Z"
            fill={v.roofColor}
            stroke="#0A0D0B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          <rect x="44" y="29" width="24" height="14" rx="3" fill="#0A0D0B" />
          <rect x="47" y="32" width="12" height="2.2" rx="1" fill="#95DF75" />
          <rect x="47" y="36" width="16" height="2.2" rx="1" fill="#FAE03C" />

          <rect x="74" y="29" width="26" height="14" rx="3" fill="#0A0D0B" />
          <rect x="77" y="32" width="16" height="2.2" rx="1" fill="#EFF6EA" />
          <rect x="77" y="36" width="10" height="2.2" rx="1" fill="#95DF75" />

          <path
            d="M107,29 L134,29 L144,43 L107,43 Z"
            fill="#E7F6E0"
            stroke="#0A0D0B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          <path
            d="M28,47 L154,47 Q160,49 160,58 L160,71 Q160,74 155,74 L28,74 Q24,74 24,69 L24,52 Q24,47 28,47 Z"
            fill={v.bodyColor}
            stroke="#0A0D0B"
            strokeWidth="2.8"
          />

          <path d="M25,53 L128,53 L146,47 L156,47 L156,56 L132,60 L25,60 Z" fill={v.stripeColor} />

          <rect x="82" y="61" width="32" height="9" rx="2" fill="#0A0D0B" />
          <text
            x="98"
            y="68"
            textAnchor="middle"
            fontSize="6"
            fontWeight="900"
            fontFamily="monospace"
            fill="#FAE03C"
          >
            VIBE 66
          </text>
        </g>
      )}

      <rect x="19" y="68" width="10" height="6" rx="2" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="2" />
      <rect x="154" y="68" width="10" height="6" rx="2" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="2" />
      <circle cx="157" cy="57" r="4.5" fill="#FAE03C" stroke="#0A0D0B" strokeWidth="2" />

      {[52, 130].map((wx) => (
        <g key={wx} transform={`translate(${wx}, 75)`}>
          <circle r="13" fill="#0A0D0B" />
          <circle r="8.5" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="1.8" />
          <g className={driving ? 'animate-wheel-spin' : ''}>
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#0A0D0B" strokeWidth="2" />
            <line x1="0" y1="-6" x2="0" y2="6" stroke="#0A0D0B" strokeWidth="2" />
            <circle r="3" fill="#FAE03C" stroke="#0A0D0B" strokeWidth="1.5" />
          </g>
        </g>
      ))}
    </svg>
  );
}

export type DioramaSceneKind = 'triage' | 'hipaa' | 'ecg' | 'dose' | 'rehab' | 'pier';

interface RoadsideStoryDioramaProps {
  kind: DioramaSceneKind;
  mile: string;
  builderHandle: string;
  appName: string;
  vehicleId: CoderVehicleId;
}

/**
 * 6 Medical + Coding Roadside SVG Worlds masked inside organic bubbly containers.
 * Every stop shows the chosen Light-Green & Yellow Bus pulling up to a builder's real station.
 */
export function RoadsideStoryDiorama({
  kind,
  mile,
  builderHandle,
  appName,
  vehicleId,
}: RoadsideStoryDioramaProps) {
  const skyBg =
    kind === 'triage' || kind === 'dose'
      ? '#121D15'
      : kind === 'hipaa' || kind === 'rehab'
        ? '#0A0D0B'
        : '#183020';

  return (
    <div className="relative overflow-hidden bg-[#0A0D0B]">
      <svg viewBox="0 0 560 315" className="block h-64 w-full sm:h-80" aria-hidden="true">
        <rect width="560" height="315" fill={skyBg} />

        {/* Ambient topographic waves */}
        <path
          d="M-10,50 Q120,14 270,56 T570,44"
          fill="none"
          stroke="rgba(149,223,117,0.16)"
          strokeWidth="1.4"
        />
        <path
          d="M-10,94 Q155,52 310,98 T570,84"
          fill="none"
          stroke="rgba(250,224,60,0.13)"
          strokeWidth="1.2"
        />

        {/* Radiant yellow sun / highway beacon */}
        <circle cx="458" cy="70" r="38" fill="#FAE03C" opacity="0.92" />
        <circle cx="458" cy="70" r="64" fill="#95DF75" opacity="0.16" />

        {kind === 'triage' && (
          <g>
            {/* Maya's Rural Clinic Medical Triage AI Terminal */}
            <path d="M0,200 L90,136 L190,174 L285,128 L390,170 L560,146 L560,315 L0,315 Z" fill="#17281C" />
            <g transform="translate(290, 96)">
              <rect x="108" y="88" width="12" height="52" fill="#0A0D0B" />
              <rect width="234" height="106" rx="14" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="3.5" />
              <rect x="12" y="12" width="210" height="60" rx="8" fill="#0A0D0B" />
              {/* Medical cross + Triage readout */}
              <rect x="24" y="24" width="26" height="26" rx="6" fill="#95DF75" />
              <path d="M37,29 V45 M29,37 H45" stroke="#0A0D0B" strokeWidth="3.5" strokeLinecap="round" />
              <text x="60" y="34" fontSize="10" fontFamily="monospace" fontWeight="900" fill="#95DF75">
                TRIAGELENS AI · CLINIC
              </text>
              <text x="60" y="50" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#FAE03C">
                WAIT TIME: -42% · 0 TESTERS
              </text>
              <text x="20" y="91" fontSize="9" fontFamily="monospace" fontWeight="900" fill="#0A0D0B">
                {builderHandle} · DEPLOYED LIVE
              </text>
            </g>
          </g>
        )}

        {kind === 'hipaa' && (
          <g>
            {/* Devon's Tele-Physio Tracker + .ENV Redaction Scanner Arch */}
            <rect x="330" y="92" width="18" height="132" rx="4" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="3" />
            <rect x="492" y="92" width="18" height="132" rx="4" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="3" />
            <rect x="314" y="64" width="212" height="36" rx="10" fill="#FAE03C" stroke="#0A0D0B" strokeWidth="3" />
            <text x="420" y="86" textAnchor="middle" fontSize="10.5" fontWeight="900" fontFamily="monospace" fill="#0A0D0B">
              PHI &amp; .ENV SCRUBBER ARCH
            </text>
            <line x1="348" y1="126" x2="492" y2="126" stroke="#95DF75" strokeWidth="2.5" strokeDasharray="6 4" />
            <line x1="348" y1="148" x2="492" y2="148" stroke="#FAE03C" strokeWidth="2.5" strokeDasharray="6 4" />
            <rect x="358" y="164" width="124" height="30" rx="8" fill="#17281C" stroke="#95DF75" strokeWidth="2" />
            <text x="420" y="183" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="900" fill="#FAE03C">
              PATIENT_KEY_[CLEAN]
            </text>
          </g>
        )}

        {kind === 'ecg' && (
          <g>
            {/* Dr. Elena's 12-Lead ECG Sandbox inside the Glowing Daily Vibe Diner */}
            <g transform="translate(268, 92)">
              <rect width="252" height="122" rx="14" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="3.5" />
              <rect x="-8" y="-16" width="268" height="26" rx="8" fill="#95DF75" stroke="#0A0D0B" strokeWidth="3" />
              <text x="126" y="1" textAnchor="middle" fontSize="10.5" fontWeight="900" fontFamily="monospace" fill="#0A0D0B">
                PULSEBEAT ECG · DAILY VIBE BAR
              </text>
              {/* ECG Monitor Canvas */}
              <rect x="16" y="24" width="220" height="58" rx="8" fill="#0A0D0B" />
              <polyline
                points="24,54 58,54 70,32 82,72 94,40 106,54 148,54 160,28 172,74 184,42 198,54 226,54"
                fill="none"
                stroke="#95DF75"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="38" cy="100" r="8" fill="#FAE03C" />
              <circle cx="66" cy="100" r="8" fill="#95DF75" />
              <text x="86" y="103" fontSize="9" fontFamily="monospace" fontWeight="900" fill="#0A0D0B">
                20m LIVE 1V1 SCREEN SHARE
              </text>
            </g>
          </g>
        )}

        {kind === 'dose' && (
          <g>
            {/* Tariq's DoseClock Med Scheduler + Spotlight Billboard */}
            <g transform="translate(284, 88)">
              <rect x="104" y="110" width="14" height="36" fill="#0A0D0B" />
              <rect width="232" height="122" rx="14" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="3.5" />
              <rect x="14" y="16" width="204" height="44" rx="8" fill="#95DF75" stroke="#0A0D0B" strokeWidth="2.2" />
              <text x="116" y="34" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="900" fill="#0A0D0B">
                DOSECLOCK · 6 RX SYNCED
              </text>
              <text x="116" y="50" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="900" fill="#0A0D0B">
                0 CONFLICTS · 18 REVIEWS
              </text>
              <rect x="14" y="72" width="204" height="34" rx="8" fill="#0A0D0B" />
              <text x="116" y="93" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="900" fill="#FAE03C">
                REVIEW 2 APPS -&gt; PIN TO TOP
              </text>
            </g>
          </g>
        )}

        {kind === 'rehab' && (
          <g>
            {/* Priya's NeuroTap Motor-Rehab Browser Games Drive-In */}
            <g transform="translate(274, 72)">
              <rect x="108" y="112" width="22" height="42" fill="#1E3022" />
              <rect width="238" height="124" rx="14" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="3.5" />
              <rect x="12" y="12" width="214" height="86" rx="8" fill="#0A0D0B" />
              <text x="119" y="42" textAnchor="middle" fontSize="13.5" fontWeight="900" fontFamily="sans-serif" fill="#FAE03C">
                NEUROTAP REHAB ARCADE
              </text>
              <text x="119" y="61" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#95DF75">
                + 46 LIVE PLAYABLE.SH BUILDS
              </text>
              <rect x="66" y="72" width="106" height="16" rx="8" fill="#95DF75" />
              <text x="119" y="83" textAnchor="middle" fontSize="8" fontWeight="900" fontFamily="monospace" fill="#0A0D0B">
                PLAY IN 30 SECONDS
              </text>
            </g>
          </g>
        )}

        {kind === 'pier' && (
          <g>
            <path d="M0,214 Q140,192 280,214 T560,206 L560,315 L0,315 Z" fill="#1F4D2A" />
            <g transform="translate(284, 86)">
              <rect x="16" y="34" width="14" height="114" fill="#0A0D0B" />
              <rect x="206" y="34" width="14" height="114" fill="#0A0D0B" />
              <path d="M4,50 Q118,2 232,50 L232,76 Q118,28 4,76 Z" fill="#FAE03C" stroke="#0A0D0B" strokeWidth="3" />
              <text x="118" y="48" textAnchor="middle" fontSize="10.5" fontWeight="900" fontFamily="monospace" fill="#0A0D0B">
                SHIP PIER · 100% BUILDER IP
              </text>
            </g>
          </g>
        )}

        {/* Asphalt Highway Foreground */}
        <rect x="0" y="232" width="560" height="83" fill="#0A0D0B" />
        <line x1="0" y1="234" x2="560" y2="234" stroke="#95DF75" strokeWidth="2.5" opacity="0.65" />
        <line
          x1="0"
          y1="274"
          x2="560"
          y2="274"
          stroke="#FAE03C"
          strokeWidth="4"
          strokeDasharray="20 14"
        />

        {/* Route Shield Milepost Tag */}
        <g transform="translate(22, 22)">
          <rect width="166" height="46" rx="10" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="2.5" />
          <text x="14" y="19" fontSize="9.5" fontWeight="900" fontFamily="monospace" fill="#1B4D28">
            {mile} · {builderHandle}
          </text>
          <text x="14" y="35" fontSize="11" fontWeight="900" fontFamily="sans-serif" fill="#0A0D0B">
            {appName.toUpperCase()}
          </text>
        </g>

        {/* Moving Light-Green & Yellow Bus Parked at This Builder's Station */}
        <g transform="translate(46, 188) scale(1.08)">
          <CoderVanSpriteSvgContent vehicleId={vehicleId} />
        </g>
      </svg>
    </div>
  );
}

function CoderVanSpriteSvgContent({ vehicleId }: { vehicleId: CoderVehicleId }) {
  const v = CODER_VEHICLES.find((x) => x.id === vehicleId) ?? CODER_VEHICLES[0]!;
  return (
    <g>
      <polygon points="154,56 205,40 205,78 154,67" fill="#FAE03C" opacity="0.25" />
      {vehicleId === 'roadster' ? (
        <g>
          <path
            d="M22,64 L26,46 Q34,42 54,44 L76,44 L96,28 L120,44 L152,48 Q162,52 162,64 L162,72 L22,72 Z"
            fill={v.bodyColor}
            stroke="#0A0D0B"
            strokeWidth="2.8"
          />
          <path d="M24,57 L160,57" stroke={v.roofColor} strokeWidth="5" />
          <rect x="78" y="34" width="16" height="10" rx="2" fill="#0A0D0B" />
          <rect x="80" y="36" width="12" height="6" rx="1" fill="#95DF75" />
        </g>
      ) : (
        <g>
          {vehicleId === 'camper' && (
            <polygon points="42,24 102,13 108,24" fill={v.stripeColor} stroke="#0A0D0B" strokeWidth="2.4" />
          )}
          <path
            d="M32,46 L36,26 Q38,22 46,22 L124,22 Q138,22 146,35 L154,47 L32,47 Z"
            fill={v.roofColor}
            stroke="#0A0D0B"
            strokeWidth="2.8"
          />
          <rect x="44" y="29" width="24" height="14" rx="3" fill="#0A0D0B" />
          <rect x="74" y="29" width="26" height="14" rx="3" fill="#0A0D0B" />
          <path d="M107,29 L134,29 L144,43 L107,43 Z" fill="#EFF6EA" stroke="#0A0D0B" strokeWidth="2.2" />
          <path
            d="M28,47 L154,47 Q160,49 160,58 L160,71 Q160,74 155,74 L28,74 Q24,74 24,69 L24,52 Q24,47 28,47 Z"
            fill={v.bodyColor}
            stroke="#0A0D0B"
            strokeWidth="2.8"
          />
          <path d="M25,53 L128,53 L146,47 L156,47 L156,56 L132,60 L25,60 Z" fill={v.stripeColor} />
        </g>
      )}
      <circle cx="157" cy="57" r="4.5" fill="#FAE03C" stroke="#0A0D0B" strokeWidth="2" />
      <circle cx="52" cy="75" r="12" fill="#0A0D0B" />
      <circle cx="52" cy="75" r="7.5" fill="#EFF6EA" />
      <circle cx="130" cy="75" r="12" fill="#0A0D0B" />
      <circle cx="130" cy="75" r="7.5" fill="#EFF6EA" />
    </g>
  );
}
