import type { AdjustedMediaAttachment } from '../components/MediaUploadEditor.js';

export interface SessionRecord {
  id: string;
  slug: string;
  host_id: string;
  forked_from_id: string | null;
  title: string;
  idea_one_liner: string;
  stack: string[];
  status: 'idea' | 'building' | 'stuck' | 'polishing';
  help_wanted_tags: string[];
  visibility: 'public' | 'unlisted' | 'private';
  preview_url: string | null;
  preview_approved: boolean;
  stuck_note: string | null;
  weighted_rating_avg: number;
  rating_count: number;
  activity_score: number;
  created_at: string;
  host?: {
    username: string;
    display_name: string;
    avatar_url: string | null;
  };
}

export interface SnapshotRecord {
  id: string;
  session_id: string;
  kind: 'image' | 'dom';
  storage_key: string | null;
  dom_payload: { html: string; url?: string | null } | null;
  note: string;
  exif_stripped: boolean;
  created_at: string;
}

export interface PromptEntryRecord {
  id: string;
  session_id: string;
  tool_name: string;
  redacted_prompt: string;
  outcome_note: string;
  redaction_count: number;
  created_at: string;
}

export interface CommentRecord {
  id: string;
  session_id: string;
  author_id: string;
  parent_id: string | null;
  anchor_type: 'snapshot_region' | 'prompt_entry';
  snapshot_id: string | null;
  prompt_entry_id: string | null;
  anchor_x: number | null;
  anchor_y: number | null;
  body: string;
  resolved: boolean;
  created_at: string;
  author?: { username: string; display_name: string };
}

export interface SuggestionRecord {
  id: string;
  session_id: string;
  author_id: string;
  title: string;
  suggested_prompt: string;
  rationale: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  author?: { username: string; display_name: string };
}

export interface RatingRecord {
  id: string;
  session_id: string;
  user_id: string;
  idea_score: number;
  ux_score: number;
  feasibility_score: number;
  polish_score: number;
  rater_weight: number;
  note: string;
  updated_at: string;
}

export interface BuilderStory {
  id: string;
  username: string;
  display_name: string;
  vibe_tag: string;
  posted_ago: string;
  headline: string;
  snippet?: string;
  media_url?: string;
  accent_bg: string;
}

export interface CommunityPostComment {
  id: string;
  author_username: string;
  author_badge: string;
  body: string;
  created_at: string;
}

export interface CommunityPostProposal {
  id: string;
  author_username: string;
  title: string;
  proposal_body: string;
  status: 'open' | 'adopted';
  created_at: string;
}

export type PostCategory =
  | 'SaaS'
  | 'AI Agents'
  | 'UI / Design'
  | 'DevTools'
  | 'Bugs & Rescue'
  | 'Roast My App'
  | 'Games';

export interface CommunityPost {
  id: string;
  kind: 'problem' | 'update' | 'idea' | 'link';
  category: PostCategory;
  built_with?: string;
  roast_requested?: boolean;
  stuck_tool?: string | null;
  youtube_url?: string | null;
  try_app_url?: string | null;
  github_url?: string | null;
  is_reel?: boolean;
  reel_demo_theme?: 'waveform' | 'terminal' | 'flamegraph';
  title: string;
  body: string;
  external_url?: string | null;
  session_slug?: string | null;
  meta_chips?: string[];
  media?: AdjustedMediaAttachment | null;
  tags: string[];
  author_username: string;
  author_display_name: string;
  author_weight: number;
  upvotes: number;
  liked_by: string[];
  bookmarked_by?: string[];
  reactions?: Record<string, string[]>;
  created_at: string;
  comments: CommunityPostComment[];
  proposals: CommunityPostProposal[];
}

export interface UserBuild {
  id: string;
  username: string;
  title: string;
  summary: string;
  category: PostCategory;
  version_tag: string;
  live_url?: string | null;
  repo_url?: string | null;
  stack: string[];
  created_at: string;
}

export interface MatchPartnerProfile {
  id: string;
  username: string;
  display_name: string;
  vibe: 'building' | 'stuck' | 'brainstorm' | 'roast_ux';
  stack_tags: string[];
  building_now: string;
  reputation_weight: number;
  streak_days: number;
}

export const DEMO_SESSIONS: SessionRecord[] = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    slug: 'receipt-radar-ai',
    host_id: 'aaaa1111-1111-4111-8111-111111111111',
    forked_from_id: null,
    title: 'ReceiptRadar — Split Group Dinners from Photo',
    idea_one_liner: 'Snap a messy restaurant receipt, tap items to claim, settle with one link.',
    stack: ['react', 'tailwind', 'supabase', 'workers'],
    status: 'stuck',
    help_wanted_tags: ['ocr-alignment', 'mobile-ux'],
    visibility: 'public',
    preview_url: null,
    preview_approved: false,
    stuck_note: 'Column bounding boxes drift on angled receipts in Safari iOS.',
    weighted_rating_avg: 4.45,
    rating_count: 14,
    activity_score: 92.5,
    created_at: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    host: { username: 'mira_vibes', display_name: 'Mira Chen', avatar_url: null },
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    slug: 'midi-chord-sketchpad',
    host_id: 'bbbb2222-2222-4222-8222-222222222222',
    forked_from_id: null,
    title: 'ChordSketch — Browser WebMIDI Groove Loop',
    idea_one_liner: 'Turn hummed voice memos into quantized synth progressions with WebAudio.',
    stack: ['typescript', 'webaudio', 'vite', 'tailwindcss'],
    status: 'polishing',
    help_wanted_tags: ['audio-latency'],
    visibility: 'public',
    preview_url: null,
    preview_approved: false,
    stuck_note: null,
    weighted_rating_avg: 4.72,
    rating_count: 23,
    activity_score: 78.2,
    created_at: new Date(Date.now() - 1000 * 60 * 115).toISOString(),
    host: { username: 'kai_synth', display_name: 'Kai Patel', avatar_url: null },
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    slug: 'sql-explain-visualizer',
    host_id: 'cccc3333-3333-4333-8333-333333333333',
    forked_from_id: null,
    title: 'ExplainTree — Postgres Query Plan Flamegraph',
    idea_one_liner: 'Paste EXPLAIN ANALYZE JSON and spot seq-scans + lock waits in 3 seconds.',
    stack: ['react', 'postgres', 'd3', 'zod'],
    status: 'building',
    help_wanted_tags: ['d3-zoom', 'postgres'],
    visibility: 'public',
    preview_url: null,
    preview_approved: false,
    stuck_note: null,
    weighted_rating_avg: 4.28,
    rating_count: 9,
    activity_score: 64.1,
    created_at: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    host: { username: 'devon_db', display_name: 'Devon Brooks', avatar_url: null },
  },
];

export const DEMO_SNAPSHOTS: SnapshotRecord[] = [
  {
    id: '44444444-4444-4444-8444-444444444441',
    session_id: '11111111-1111-4111-8111-111111111111',
    kind: 'dom',
    storage_key: null,
    dom_payload: {
      url: 'https://receipt-radar.example.dev',
      html: `<div style="padding:20px;background:#0e120c;color:#f5f8f2;font-family:sans-serif;border-radius:12px;">
        <h3 style="margin:0 0 8px 0;color:#8ce619;">Receipt #4821 — Ramen House</h3>
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #222b1d;"><span>Spicy Miso Ramen x2</span><span>$34.00</span></div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #222b1d;"><span>Gyoza Plate</span><span>$11.50</span></div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;color:#facc15;"><span>Detected Tax + Tip</span><span>$9.10</span></div>
      </div>`,
    },
    note: 'Initial DOM capture after adding item-claim chips',
    exif_stripped: true,
    created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: '44444444-4444-4444-8444-444444444442',
    session_id: '11111111-1111-4111-8111-111111111111',
    kind: 'dom',
    storage_key: null,
    dom_payload: {
      url: 'https://receipt-radar.example.dev/split',
      html: `<div style="padding:20px;background:#080b07;color:#f5f8f2;font-family:sans-serif;border:1px solid #24301d;border-radius:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <strong style="color:#8ce619;">Split Summary (3 Diners)</strong>
          <span style="font-size:12px;background:#facc15;color:#050705;font-weight:700;padding:2px 8px;border-radius:999px;">OCR Confidence 94%</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
          <div style="background:#11170e;padding:10px;border-radius:8px;">Mira<br/><b>$19.20</b></div>
          <div style="background:#11170e;padding:10px;border-radius:8px;">Alex<br/><b>$17.40</b></div>
          <div style="background:#11170e;padding:10px;border-radius:8px;">Sam<br/><b>$18.00</b></div>
        </div>
      </div>`,
    },
    note: 'Added 3-way split cards & confidence badge (angled box still drifts on iOS)',
    exif_stripped: true,
    created_at: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
  },
];

export const DEMO_PROMPTS: PromptEntryRecord[] = [
  {
    id: '55555555-5555-4555-8555-555555555551',
    session_id: '11111111-1111-4111-8111-111111111111',
    tool_name: 'cursor',
    redacted_prompt:
      'Build a mobile-first receipt line-item parser UI in React + Tailwind. Use env [REDACTED:dotenv_secret_assignment] for the OCR worker call and highlight low-confidence totals in amber.',
    outcome_note: 'Generated split cards cleanly; secret key auto-scrubbed before publish.',
    redaction_count: 1,
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: '55555555-5555-4555-8555-555555555552',
    session_id: '11111111-1111-4111-8111-111111111111',
    tool_name: 'claude-code',
    redacted_prompt:
      'Apply perspective deskew transform using 4 corner points before overlaying interactive SVG hitboxes over each receipt line.',
    outcome_note: 'Works on desktop Chrome; iOS Safari EXIF orientation flips width/height.',
    redaction_count: 0,
    created_at: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
  },
];

export const DEMO_COMMENTS: CommentRecord[] = [
  {
    id: '66666666-6666-4666-8666-666666666661',
    session_id: '11111111-1111-4111-8111-111111111111',
    author_id: 'bbbb2222-2222-4222-8222-222222222222',
    parent_id: null,
    anchor_type: 'snapshot_region',
    snapshot_id: '44444444-4444-4444-8444-444444444442',
    prompt_entry_id: null,
    anchor_x: 72,
    anchor_y: 22,
    body: 'Using createImageBitmap(file, { imageOrientation: "from-image" }) fixes the Safari EXIF rotation mismatch!',
    resolved: false,
    created_at: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    author: { username: 'kai_synth', display_name: 'Kai Patel' },
  },
];

export const DEMO_SUGGESTIONS: SuggestionRecord[] = [
  {
    id: '77777777-7777-4777-8777-777777777771',
    session_id: '11111111-1111-4111-8111-111111111111',
    author_id: 'cccc3333-3333-4333-8333-333333333333',
    title: 'Normalize iOS EXIF orientation before OCR',
    suggested_prompt:
      'Decode uploaded receipt images via createImageBitmap(blob, { imageOrientation: "from-image" }) onto an offscreen canvas, export normalized PNG bytes, and compute SVG overlay coordinates from canvas naturalWidth/naturalHeight.',
    rationale: 'Eliminates the 90-degree rotated bounding-box drift on iPhone photos.',
    status: 'pending',
    created_at: new Date(Date.now() - 1000 * 60 * 6).toISOString(),
    author: { username: 'devon_db', display_name: 'Devon Brooks' },
  },
];

export const DEMO_STORIES: BuilderStory[] = [
  {
    id: 'story-mira',
    username: 'mira_vibes',
    display_name: 'Mira Chen',
    vibe_tag: 'Debugging iOS Safari',
    posted_ago: '14m',
    headline: 'Fixed receipt bounding-box rotation on iPhone camera uploads!',
    snippet: 'const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });',
    accent_bg: 'from-[#1b2f12] via-[#0c1409] to-[#060806]',
  },
  {
    id: 'story-kai',
    username: 'kai_synth',
    display_name: 'Kai Patel',
    vibe_tag: 'Shipping WebAudio',
    posted_ago: '38m',
    headline: 'Lookahead scheduler locked WebMIDI jitter under 2.8ms on M2.',
    snippet: 'schedulerWindowMs = 100; lookaheadMs = 25; // zero dropped notes',
    accent_bg: 'from-[#28240b] via-[#0f140a] to-[#060806]',
  },
  {
    id: 'story-devon',
    username: 'devon_db',
    display_name: 'Devon Brooks',
    vibe_tag: 'Postgres Tuning',
    posted_ago: '1h',
    headline: 'Swapped OFFSET pagination for keyset cursors — query dropped from 420ms to 4ms.',
    snippet: 'WHERE (created_at, id) < ($cursor_ts, $cursor_id) ORDER BY created_at DESC LIMIT 20',
    accent_bg: 'from-[#1c2b14] via-[#0c120a] to-[#060806]',
  },
  {
    id: 'story-sara',
    username: 'sara_ux',
    display_name: 'Sara Lindqvist',
    vibe_tag: 'UI Polish',
    posted_ago: '2h',
    headline: 'Removed outer card borders today — open layouts feel 10x cleaner.',
    snippet: 'border-b border-white/[0.08] > chunky rounded boxes everywhere',
    accent_bg: 'from-[#222b12] via-[#0d140a] to-[#060806]',
  },
];

export const DEMO_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-102',
    kind: 'update',
    category: 'UI / Design',
    built_with: 'Claude Code',
    roast_requested: true,
    try_app_url: 'https://chordsketch-preview.trycloudflare.com',
    github_url: 'https://github.com/kai-synth/chordsketch',
    is_reel: true,
    reel_demo_theme: 'waveform',
    title: 'ChordSketch v0.4: Cut WebAudio lookahead jitter from 24ms to 2.8ms',
    body: 'Replaced setInterval step triggers with AudioContext.currentTime lookahead scheduling (25ms lookahead, 100ms window). Zero dropped notes while resizing the piano roll — roast my mobile piano controls!',
    external_url: 'https://chordsketch-preview.trycloudflare.com',
    session_slug: 'midi-chord-sketchpad',
    meta_chips: ['v0.4.0', 'Jitter p95: 2.8ms'],
    tags: ['typescript', 'webaudio', 'performance'],
    author_username: 'kai_synth',
    author_display_name: 'Kai Patel',
    author_weight: 2.4,
    upvotes: 51,
    liked_by: ['mira_vibes', 'sara_ux'],
    created_at: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
    comments: [
      {
        id: 'pc-3',
        author_username: 'sara_ux',
        author_badge: '1.8x',
        body: 'Tested on M2 Safari — polyrhythm timing stays locked even when switching tabs.',
        created_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      },
    ],
    proposals: [],
  },
  {
    id: 'post-101',
    kind: 'problem',
    category: 'Bugs & Rescue',
    built_with: 'Cursor',
    stuck_tool: 'Cursor',
    roast_requested: false,
    github_url: 'https://github.com/mira-vibes/receiptrader',
    title: 'Safari iOS flips OCR bounding boxes 90deg after camera upload',
    body: 'Desktop Chrome aligns SVG line-item hitboxes cleanly on ReceiptRadar, but photos taken from iPhone Safari arrive with EXIF orientation tag 6 while naturalWidth reports pre-rotation dimensions.',
    session_slug: 'receipt-radar-ai',
    meta_chips: ['iOS 18.2 Safari', 'Canvas 2D', 'PR #19'],
    media: {
      kind: 'image',
      fileName: 'receipt-ocr-drift.svg',
      url: 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#141e0e"/><stop offset="100%" stop-color="#050705"/></linearGradient></defs><rect width="800" height="420" fill="url(#bg)"/><rect x="52" y="42" width="320" height="336" rx="14" fill="#0d130a" stroke="#283a20"/><text x="76" y="82" fill="#f5f8f2" font-family="monospace" font-size="16" font-weight="bold">Desktop Chrome (Aligned)</text><rect x="76" y="106" width="272" height="40" rx="6" fill="rgba(140,230,25,0.12)" stroke="#8ce619"/><text x="88" y="131" fill="#8ce619" font-family="monospace" font-size="13">Ramen x2 .......... $34.00</text><rect x="76" y="158" width="272" height="40" rx="6" fill="rgba(140,230,25,0.12)" stroke="#8ce619"/><text x="88" y="183" fill="#8ce619" font-family="monospace" font-size="13">Gyoza ............. $11.50</text><rect x="428" y="42" width="320" height="336" rx="14" fill="#0d130a" stroke="#283a20"/><text x="452" y="82" fill="#f5f8f2" font-family="monospace" font-size="16" font-weight="bold">iOS Safari (EXIF Drift)</text><rect x="480" y="120" width="90" height="190" rx="6" fill="rgba(250,204,21,0.15)" stroke="#facc15" stroke-dasharray="6 4"/><text x="452" y="346" fill="#facc15" font-family="monospace" font-size="12">Hitbox rotated 90deg vs image</text></svg>`),
      adjustments: {
        aspect: '16/9',
        zoom: 1,
        panX: 50,
        panY: 50,
        preset: 'natural',
        brightness: 100,
        contrast: 100,
        saturation: 100,
        trimStartSec: 0,
        trimEndSec: 15,
        muted: true,
        playbackRate: 1,
      },
    },
    tags: ['react', 'safari-ios', 'ocr'],
    author_username: 'mira_vibes',
    author_display_name: 'Mira Chen',
    author_weight: 2.1,
    upvotes: 34,
    liked_by: ['kai_synth'],
    created_at: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
    comments: [
      {
        id: 'pc-1',
        author_username: 'kai_synth',
        author_badge: '2.4x',
        body: 'Draw via createImageBitmap(file, { imageOrientation: "from-image" }) into an offscreen canvas first.',
        created_at: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      },
    ],
    proposals: [
      {
        id: 'prop-1',
        author_username: 'kai_synth',
        title: 'Normalize orientation via createImageBitmap before OCR',
        proposal_body:
          'Decode the file with createImageBitmap(file, { imageOrientation: "from-image" }), draw to an offscreen canvas, and compute hitboxes from normalized pixels.',
        status: 'adopted',
        created_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      },
    ],
  },
  {
    id: 'post-103',
    kind: 'link',
    category: 'DevTools',
    built_with: 'Antigravity',
    roast_requested: true,
    youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    github_url: 'https://github.com/devon-db/explaintree',
    try_app_url: 'https://explaintree.trycloudflare.com',
    is_reel: false,
    title: 'ExplainTree: Live Postgres EXPLAIN ANALYZE Flamegraph Demo',
    body: 'Paste any EXPLAIN (ANALYZE, FORMAT JSON) plan and watch sequential scans + lock waits light up in real time.',
    external_url: 'https://explaintree.trycloudflare.com',
    session_slug: 'sql-explain-visualizer',
    meta_chips: ['Postgres 16', 'D3 Flamegraph'],
    tags: ['postgres', 'd3', 'devtools'],
    author_username: 'devon_db',
    author_display_name: 'Devon Brooks',
    author_weight: 1.9,
    upvotes: 28,
    liked_by: [],
    created_at: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    comments: [],
    proposals: [],
  },
  {
    id: 'post-104',
    kind: 'idea',
    category: 'Roast My App',
    built_with: 'Cursor + Claude Code',
    roast_requested: true,
    stuck_tool: 'Claude Code',
    is_reel: true,
    reel_demo_theme: 'terminal',
    title: 'AST Bloat Guardrail: Warn Cursor before a component passes 250 lines',
    body: 'Prototype CLI hook that watches TypeScript AST node count and suggests a clean vertical-slice split prompt before context drift hits.',
    tags: ['cursor', 'claude-code', 'ast'],
    author_username: 'sara_ux',
    author_display_name: 'Sara Lindqvist',
    author_weight: 1.85,
    upvotes: 42,
    liked_by: ['devon_db'],
    created_at: new Date(Date.now() - 1000 * 60 * 160).toISOString(),
    comments: [],
    proposals: [],
  },
];

export const DEMO_USER_BUILDS: UserBuild[] = [
  {
    id: 'build-1',
    username: 'mira_vibes',
    title: 'ReceiptRadar',
    summary: 'Snap a restaurant receipt, tap items to claim, and settle group dinners with one link.',
    category: 'SaaS',
    version_tag: 'v0.8',
    live_url: 'https://receiptradar.trycloudflare.com',
    stack: ['react', 'tailwind', 'supabase', 'workers'],
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: 'build-2',
    username: 'kai_synth',
    title: 'ChordSketch WebMIDI',
    summary: 'Browser polyrhythmic chord sketchpad with 2.8ms WebAudio lookahead scheduling.',
    category: 'UI / Design',
    version_tag: 'v0.4',
    live_url: 'https://chordsketch-preview.trycloudflare.com',
    stack: ['typescript', 'webaudio', 'vite'],
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
  {
    id: 'build-3',
    username: 'devon_db',
    title: 'ExplainTree',
    summary: 'Instant Postgres query plan flamegraph and missing composite index advisor.',
    category: 'DevTools',
    version_tag: 'v1.1',
    live_url: 'https://explaintree.trycloudflare.com',
    stack: ['postgres', 'd3', 'react', 'zod'],
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
];

export const DEMO_MATCH_PARTNERS: MatchPartnerProfile[] = [
  {
    id: 'partner-1',
    username: 'kai_synth',
    display_name: 'Kai Patel',
    vibe: 'building',
    stack_tags: ['react', 'typescript', 'webaudio', 'tailwind'],
    building_now: 'Quantizing WebMIDI chord lanes without dropping frames during rapid edits.',
    reputation_weight: 2.4,
    streak_days: 12,
  },
  {
    id: 'partner-2',
    username: 'mira_vibes',
    display_name: 'Mira Chen',
    vibe: 'stuck',
    stack_tags: ['react', 'supabase', 'tailwind', 'workers'],
    building_now: 'Fixing Safari iOS canvas orientation on ReceiptRadar before demo night.',
    reputation_weight: 2.1,
    streak_days: 9,
  },
  {
    id: 'partner-3',
    username: 'sara_ux',
    display_name: 'Sara Lindqvist',
    vibe: 'roast_ux',
    stack_tags: ['nextjs', 'tailwind', 'figma', 'typescript'],
    building_now: 'Polishing keyboard-first command palette & empty states for an AI changelog tool.',
    reputation_weight: 1.85,
    streak_days: 7,
  },
];

export const VIBE_CHALLENGE_CARDS = [
  '60-Second Scope Cut: Name 1 feature in your current build you can delete today without losing the core magic.',
  'UX Friction Swap: Share your screen or URL — your partner has 90 seconds to spot the single most confusing element.',
  'Prompt Compression Duel: Rewrite your last 100-word AI prompt in under 25 crisp words without losing a single constraint.',
  'Security Sanity Check: Check where untrusted user input or .env secrets touch your newest endpoint or prompt.',
  'Ship Checkpoint: Agree on one concrete micro-deliverable to finish before the 15:00 sprint clock hits zero.',
];

export const CURATED_STUDIO_PATTERNS = [
  {
    id: 'pat-rls-edge',
    title: 'Zero-Trust Auth + RLS Boundary',
    subtitle: 'Supabase RLS + Edge Worker Token Gate',
    summary: 'Keep public discovery fast on CDN while enforcing deny-by-default row ownership and scoped CLI tokens.',
    blocks: [
      'Browser SPA -> Cloudflare Worker (Turnstile + Rate Limit)',
      'Worker -> SHA-256 Token Check -> Secret Scrubber',
      'Postgres -> RLS (auth.uid() = host_id) -> Audit Log',
    ],
    promptTemplate:
      'Audit all Postgres tables for RLS enabled + deny-by-default. Never query unlisted records from public SELECT; expose a SECURITY DEFINER slug RPC with explicit visibility checks.',
  },
  {
    id: 'pat-realtime-fallback',
    title: 'Backpressure Realtime + Polling Degradation',
    subtitle: '10k-Viewer Resilient Fan-Out',
    summary: 'Run WebSockets only for active comments & Yjs whiteboards; cap per-room subscribers and degrade gracefully to 10s polling.',
    blocks: [
      'Clients (<250) -> WebSocket Presence / Comments',
      'Overflow Clients -> HTTP 503 -> 10s Cached Poll',
      'Static Snapshots -> Content-Hashed CDN Immutable URLs',
    ],
    promptTemplate:
      'Add a subscriber cap to the room WebSocket gateway. When capacity is exceeded, return a structured { mode: "polling", pollIntervalMs: 10000 } signal so the client degrades seamlessly without crashing.',
  },
  {
    id: 'pat-vertical-slice',
    title: 'Clean-Code Vertical Slice',
    subtitle: 'Anti-Bloat Vibe Coding Architecture',
    summary: 'Keep components under 200 lines, validate boundaries once with Zod, and extract pure domain helpers before prompting UI.',
    blocks: [
      'packages/shared -> Zod Schemas + Pure Domain Logic',
      'Hooks / Context -> Thin State + Optimistic Mutations',
      'Presentational UI -> Accessible Dark-First Components',
    ],
    promptTemplate:
      'Refactor this feature into: (1) a pure TypeScript module with Zod validation and zero React imports, (2) a thin data hook, and (3) a focused UI component with empty, loading, and error states.',
  },
];

export const WHITE_CODE_CHECKLIST = [
  {
    id: 'wc-1',
    category: 'Security',
    title: 'Secrets & .env scrubbed before anything leaves localhost',
    fixPrompt: 'Add a pre-publish regex + Shannon entropy scrubber that masks API keys and .env values with a review preview.',
  },
  {
    id: 'wc-2',
    category: 'Architecture',
    title: 'Boundary validation with Zod (no unvalidated JSON bodies)',
    fixPrompt: 'Define strict Zod schemas for every request payload and return structured 400 validation errors at the API boundary.',
  },
  {
    id: 'wc-3',
    category: 'Resilience',
    title: 'Graceful fallback when realtime or external APIs degrade',
    fixPrompt: 'Add automatic polling fallback and deterministic local fallback states so transient WebSocket or API failures never crash the UI.',
  },
  {
    id: 'wc-4',
    category: 'Craft & UX',
    title: 'Keyboard shortcuts, empty states & optimistic feedback present',
    fixPrompt: 'Add keyboard navigation, crisp empty states with primary CTAs, and immediate optimistic UI updates with rollback on error.',
  },
  {
    id: 'wc-5',
    category: 'Code Hygiene',
    title: 'No duplicated logic or >250-line god components',
    fixPrompt: 'Extract repeated state/formatting logic into shared helpers and split oversized view files into single-purpose components.',
  },
];

export type PromptCategory =
  | 'All'
  | 'Architecture & Specs'
  | 'Bug Root-Cause'
  | 'Database & RLS'
  | 'UI & Motion'
  | 'Testing & Security'
  | 'Performance';

export interface CuratedPromptTemplate {
  id: string;
  category: Exclude<PromptCategory, 'All'>;
  tool: string;
  title: string;
  description: string;
  variables: string[];
  template: string;
  upvotes: number;
  author: string;
}

export const CURATED_PROMPT_WORKBENCH: CuratedPromptTemplate[] = [
  {
    id: 'pw-1',
    category: 'Architecture & Specs',
    tool: 'Claude Code / Cursor',
    title: 'Zero-Bloat Vertical Slice Generator',
    description: 'Forces strict separation of pure domain logic, Zod schema validation, UI states, and tests before touching components.',
    variables: ['feature', 'stack'],
    template: `Build {{feature}} using {{stack}} as a clean vertical slice:
1. Create a pure TypeScript module with Zod input/output schemas (zero UI imports).
2. Wire server-side auth, rate limiting, and validation at the boundary.
3. Build a focused, box-free UI component with loading, empty, and error states.
4. Add 3 unit tests locking in invariants and security edge cases.`,
    upvotes: 142,
    author: 'devon_db',
  },
  {
    id: 'pw-2',
    category: 'Bug Root-Cause',
    tool: 'Cursor Composer',
    title: 'Prove Root Cause Before Editing Any File',
    description: 'Stops AI from guessing fixes. Makes the model trace the exact failing state transition and prove one hypothesis.',
    variables: ['symptom', 'target_file'],
    template: `Do NOT modify files yet.
Symptom: {{symptom}} in {{target_file}}.
1. Trace the exact execution path from event -> state -> network/DB -> render.
2. List the top 2 root-cause hypotheses and check the actual code to rule one out.
3. Propose the smallest patch and one regression test to prevent recurrence.`,
    upvotes: 118,
    author: 'kai_synth',
  },
  {
    id: 'pw-3',
    category: 'Database & RLS',
    tool: 'Supabase / Postgres',
    title: 'Deny-by-Default RLS & Cursor Pagination Audit',
    description: 'Hardens Postgres tables against unlisted enumeration, privilege escalation, and slow OFFSET pagination.',
    variables: ['table_name'],
    template: `Audit table public.{{table_name}} and its policies:
1. Verify ENABLE ROW LEVEL SECURITY is set and policies deny by default.
2. Ensure non-owners cannot update privileged flags or enumerate unlisted rows.
3. Replace any OFFSET queries with keyset cursor pagination on (created_at DESC, id DESC).`,
    upvotes: 96,
    author: 'devon_db',
  },
  {
    id: 'pw-4',
    category: 'UI & Motion',
    tool: 'Lovable / v0 / Cursor',
    title: 'Box-Free Editorial Layout Refactor',
    description: 'Eliminates generic nested SaaS boxes and replaces them with clean hairlines, typography hierarchy, and fluid motion.',
    variables: ['feature'],
    template: `Redesign {{feature}} to eliminate clunky nested card borders:
- Use open full-bleed sections separated by 1px rgba(255,255,255,0.08) hairlines.
- Keep one primary action color (#8ce619) and one secondary highlight (#facc15).
- Ensure mobile responsiveness and keyboard focus visibility.`,
    upvotes: 84,
    author: 'sara_ux',
  },
  {
    id: 'pw-5',
    category: 'Testing & Security',
    tool: 'Any Coding Agent',
    title: 'Pre-Ship Secret & Sandbox Security Sweep',
    description: 'Scans diffs for leaked API keys, unsafe iframe sandbox attributes, XSS sinks, and missing input bounds.',
    variables: ['target_file'],
    template: `Perform a security review on {{target_file}}:
1. Check for hardcoded secrets, .env values, or unredacted user logs.
2. Verify any <iframe> never combines allow-scripts with allow-same-origin.
3. Verify untrusted strings are sanitized and validated with strict length/schema limits.`,
    upvotes: 111,
    author: 'mira_vibes',
  },
  {
    id: 'pw-6',
    category: 'Performance',
    tool: 'React / Vite / WebAudio',
    title: '60fps Canvas & Render Bottleneck Eliminator',
    description: 'Finds unnecessary React re-renders, unthrottled scroll handlers, and heavy synchronous layout thrashing.',
    variables: ['target_file'],
    template: `Optimize {{target_file}} for 60fps responsiveness:
1. Move scroll/animation reads into requestAnimationFrame with passive listeners.
2. Memoize derived arrays/objects and prevent cascading state updates on every frame.
3. Code-split heavy canvas/editor dependencies via dynamic import().`,
    upvotes: 73,
    author: 'kai_synth',
  },
];

/* ========================================================================== */
/* WHITEPAPER ENTITIES: VIBE HOUR, ARCADE (10 GAMES), SQUADS, HACKATHON       */
/* ========================================================================== */

export type VibeHourStage = 'checkin' | 'pair_1' | 'rotate' | 'wrapup';

export type VibeBarAppCategory =
  | 'SaaS'
  | 'AI Tool'
  | 'DevTool / CLI'
  | 'Productivity'
  | 'Fintech'
  | 'E-Commerce'
  | 'EdTech & Health'
  | 'Creator / Media'
  | 'Game'
  | 'CLI / Tool'
  | 'AI Agent';

export interface VibeHourCheckin {
  id: string;
  username: string;
  display_name: string;
  app_name?: string;
  project_type: VibeBarAppCategory;
  built_with: string;
  thumbnail_url?: string | null;
  deployed_url?: string | null;
  whatsapp_url?: string | null;
  core_features?: string[];
  target_audience?: string;
  highlight_feature?: string;
  building_summary: string;
  help_needed: string;
  is_featured_showcase?: boolean;
  created_at: string;
}

export type IdeaProposalCategory =
  | 'Core Platform'
  | 'Vibe Bar'
  | 'App Showcase'
  | 'Live Rooms & Video'
  | 'Security & Privacy'
  | 'UX & Design';

export type IdeaProposalStatus =
  | 'proposed'
  | 'nominated'
  | 'under_consideration'
  | 'building'
  | 'shipped';

export interface IdeaRefinement {
  id: string;
  author_username: string;
  author_display_name: string;
  angle_tag: 'Architecture' | 'UX Twist' | 'Growth Loop' | 'Edge Case';
  note: string;
  created_at: string;
}

export interface VibeRoomIdeaProposal {
  id: string;
  title: string;
  category: IdeaProposalCategory;
  problem_statement: string;
  proposed_solution: string;
  expected_impact: string;
  author_username: string;
  author_display_name: string;
  status: IdeaProposalStatus;
  upvotes_by: string[];
  nominated_by: string[];
  refinements: IdeaRefinement[];
  created_at: string;
}

export type ArcadeEngineKind =
  | 'bug_whack'
  | 'token_dodge'
  | 'prompt_pong'
  | 'regex_racer'
  | 'memory_stack'
  | 'timing_snap'
  | 'color_hex'
  | 'key_mash'
  | 'orbit_hold'
  | 'vibe_trivia';

export interface ArcadeGame {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  how_to_play?: string;
  embed_url?: string | null;
  external_launch_only?: boolean;
  genre_badge?: string;
  is_house_game?: boolean;
  maker_username: string;
  maker_display_name: string;
  built_with: string;
  engine: ArcadeEngineKind;
  is_daily_drop?: boolean;
  remixed_from?: { title: string; maker_username: string } | null;
  plays: number;
  high_score: number;
  high_scorer: string;
  sandbox_origin: string;
}

export interface SquadMessage {
  id: string;
  author_username: string;
  body: string;
  created_at: string;
}

export interface SquadRoom {
  id: string;
  name: string;
  weekly_goal: string;
  streak_days: number;
  members: string[];
  messages: SquadMessage[];
}

export interface HackathonEntry {
  id: string;
  week_label: string;
  theme: string;
  builder_username: string;
  builder_display_name: string;
  title: string;
  summary: string;
  built_with: string;
  demo_url?: string | null;
  usefulness: number;
  execution: number;
  originality: number;
  voters: string[];
  created_at: string;
}

export interface DirectMessage {
  id: string;
  from: string;
  to: string;
  body: string;
  created_at: string;
}

export interface HumanNotification {
  id: string;
  recipient: string;
  actor: string;
  text: string;
  link: string;
  read: boolean;
  created_at: string;
}

export interface CompanionIdea {
  id: string;
  username: string;
  note: string;
  built_with_hint: string;
  created_at: string;
}

export const INITIAL_FEATURED_APPS: VibeHourCheckin[] = [
  {
    id: 'featured-app-tldraw',
    username: 'tldraw_team',
    display_name: 'tldraw',
    app_name: 'tldraw Canvas SDK',
    project_type: 'Creator / Media',
    built_with: 'TypeScript + React',
    thumbnail_url: null,
    deployed_url: 'https://www.tldraw.com/',
    whatsapp_url: null,
    highlight_feature: 'Real-Time Multiplayer CRDT Canvas',
    core_features: ['Infinite Multiplayer Canvas', 'CRDT Live Sync', 'SVG & PNG Export'],
    target_audience: 'Product designers, whiteboard makers & interactive tool teams',
    building_summary: 'Multiplayer infinite whiteboard & programmable canvas SDK running live in browser',
    help_needed: 'Critique canvas toolbar ergonomics & mobile touch gestures',
    is_featured_showcase: true,
    created_at: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
  },
  {
    id: 'featured-app-hoppscotch',
    username: 'hoppscotch_io',
    display_name: 'Hoppscotch',
    app_name: 'Hoppscotch API Studio',
    project_type: 'DevTool / CLI',
    built_with: 'TypeScript + Vite',
    thumbnail_url: null,
    deployed_url: 'https://hoppscotch.io/',
    whatsapp_url: null,
    highlight_feature: 'Live WebSocket & GraphQL Debugger',
    core_features: ['REST & GraphQL Client', 'WebSocket Live Tester', 'Shared Team Collections'],
    target_audience: 'Backend engineers, AI API builders & full-stack teams',
    building_summary: 'Fast browser-native API development & WebSocket debugging environment',
    help_needed: 'Feedback on first-run WebSocket auth header workflow',
    is_featured_showcase: true,
    created_at: new Date(Date.now() - 1000 * 60 * 44).toISOString(),
  },
  {
    id: 'featured-app-excalidraw',
    username: 'excalidraw_app',
    display_name: 'Excalidraw',
    app_name: 'Excalidraw Architecture Board',
    project_type: 'Productivity',
    built_with: 'React + Canvas',
    thumbnail_url: null,
    deployed_url: 'https://excalidraw.com/',
    whatsapp_url: null,
    highlight_feature: 'E2E Encrypted Pair Diagramming',
    core_features: ['E2E Encrypted Rooms', 'Mermaid to Diagram', 'Hand-Drawn Shape Library'],
    target_audience: 'Engineers, founders & technical educators',
    building_summary: 'Zero-friction virtual whiteboard for system architecture & live pair sketching',
    help_needed: 'Ideas on faster keyboard-driven diagramming shortcuts',
    is_featured_showcase: true,
    created_at: new Date(Date.now() - 1000 * 60 * 38).toISOString(),
  },
  {
    id: 'featured-app-typebot',
    username: 'typebot_io',
    display_name: 'Typebot',
    app_name: 'Typebot Conversational Builder',
    project_type: 'AI Tool',
    built_with: 'Next.js + TypeScript',
    thumbnail_url: null,
    deployed_url: 'https://typebot.io/',
    whatsapp_url: null,
    highlight_feature: 'WhatsApp & Web AI Flow Embeds',
    core_features: ['Visual Flow Editor', 'WhatsApp & Web Embed', 'OpenAI & Webhook Nodes'],
    target_audience: 'SaaS founders, growth marketers & customer onboarding teams',
    building_summary: 'Drag-and-drop conversational AI & WhatsApp/web intake flow builder',
    help_needed: 'Review conditional branching UX for non-technical makers',
    is_featured_showcase: true,
    created_at: new Date(Date.now() - 1000 * 60 * 31).toISOString(),
  },
  {
    id: 'featured-app-plane',
    username: 'plane_so',
    display_name: 'Plane',
    app_name: 'Plane Sprint & Issue Workspace',
    project_type: 'SaaS',
    built_with: 'React + Postgres',
    thumbnail_url: null,
    deployed_url: 'https://plane.so/',
    whatsapp_url: null,
    highlight_feature: 'Automated Cycles & GitHub Sync',
    core_features: ['Cycles & Roadmaps', 'GitHub PR Sync', 'Custom Intake Views'],
    target_audience: 'Engineering squads & fast-moving SaaS startups',
    building_summary: 'Modern open-source project tracking, cycles, and product roadmap suite',
    help_needed: 'Critique backlog triage speed & keyboard command palette',
    is_featured_showcase: true,
    created_at: new Date(Date.now() - 1000 * 60 * 24).toISOString(),
  },
  {
    id: 'featured-app-calcom',
    username: 'cal_com',
    display_name: 'Cal.com',
    app_name: 'Cal.com Scheduling Infrastructure',
    project_type: 'Fintech',
    built_with: 'TypeScript + Postgres',
    thumbnail_url: null,
    deployed_url: 'https://cal.com/',
    whatsapp_url: null,
    highlight_feature: 'Paid Bookings & Team Routing',
    core_features: ['Paid Booking Links', 'Round-Robin Team Routing', 'Workflow Webhooks'],
    target_audience: 'Consultants, coaching studios & B2B sales teams',
    building_summary: 'Full-stack scheduling, paid consultations, and team availability routing',
    help_needed: 'Feedback on multi-timezone conversion clarity for international clients',
    is_featured_showcase: true,
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: 'featured-app-medusa',
    username: 'medusa_js',
    display_name: 'Medusa',
    app_name: 'Medusa Headless Storefront',
    project_type: 'E-Commerce',
    built_with: 'TypeScript + React',
    thumbnail_url: null,
    deployed_url: 'https://medusajs.com/',
    whatsapp_url: null,
    highlight_feature: 'Multi-Currency & Regional Cart Engine',
    core_features: ['Multi-Region Pricing', 'Composable Checkout API', 'Order Webhooks'],
    target_audience: 'D2C retail brands & indie commerce developers',
    building_summary: 'Open modular commerce platform with multi-currency carts and custom checkout flows',
    help_needed: 'Critique storefront starter checkout UX on mobile',
    is_featured_showcase: true,
    created_at: new Date(Date.now() - 1000 * 60 * 11).toISOString(),
  },
  {
    id: 'featured-app-n8n',
    username: 'n8n_io',
    display_name: 'n8n',
    app_name: 'n8n AI Workflow Canvas',
    project_type: 'AI Tool',
    built_with: 'TypeScript + Vue/Node',
    thumbnail_url: null,
    deployed_url: 'https://n8n.io/',
    whatsapp_url: null,
    highlight_feature: '400+ Node Agent & Webhook Graph',
    core_features: ['Multi-Step AI Agents', 'Webhook Triggers', 'Self-Hostable Nodes'],
    target_audience: 'AI automation engineers, ops teams & indie hackers',
    building_summary: 'Visual workflow orchestration combining LLMs, APIs, and custom code nodes',
    help_needed: 'Feedback on prompt-to-workflow node debugging UX',
    is_featured_showcase: true,
    created_at: new Date(Date.now() - 1000 * 60 * 7).toISOString(),
  },
];

export const DEMO_VIBE_HOUR_CHECKINS: VibeHourCheckin[] = INITIAL_FEATURED_APPS;

export const INITIAL_ARCADE_GAMES: ArcadeGame[] = [
  {
    id: 'real-game-sansad-showdown',
    slug: 'sansad-showdown',
    title: 'Sansad Showdown — The Great Kursi Fight',
    tagline:
      'Viral 3D Indian political parody arcade fighter — solo CPU ladder or host/join live 1v1 multiplayer rooms across Parliament & Jantar Mantar stages.',
    how_to_play:
      'Play solo vs CPU or create a room code to fight friends live on desktop or mobile. Note: fightkaro.com requires opening in its own full browser tab.',
    embed_url: 'https://fightkaro.com/',
    external_launch_only: true,
    genre_badge: '3D FIGHTER',
    is_house_game: true,
    maker_username: 'shivambuilds',
    maker_display_name: 'FightKaro / Shivam',
    built_with: 'WebGL / Vibe Coded',
    engine: 'bug_whack',
    is_daily_drop: true,
    remixed_from: null,
    plays: 0,
    high_score: 0,
    high_scorer: '—',
    sandbox_origin: 'https://fightkaro.com/',
  },
  {
    id: 'real-game-fly-pieter',
    slug: 'fly-pieter',
    title: 'fly.pieter.com — Multiplayer 3D Flight Sim',
    tagline:
      'The Cursor-built real-time MMO flight & dogfight simulator by Pieter Levels that kicked off the vibe-coded browser gaming wave.',
    how_to_play:
      'Click inside the live game window below, steer with Mouse or WASD/Arrows, and fly live alongside players online in real time.',
    embed_url: 'https://fly.pieter.com/',
    external_launch_only: false,
    genre_badge: 'MMO FLIGHT',
    is_house_game: true,
    maker_username: 'levelsio',
    maker_display_name: 'Pieter Levels',
    built_with: 'Cursor + Three.js',
    engine: 'orbit_hold',
    is_daily_drop: false,
    remixed_from: null,
    plays: 0,
    high_score: 0,
    high_scorer: '—',
    sandbox_origin: 'https://fly.pieter.com/',
  },
  {
    id: 'real-game-catcopter',
    slug: 'catcopter',
    title: 'Catcopter — Multiplayer Jetpack Shooter',
    tagline:
      'Real-time multiplayer aerial arcade shooter featuring a jet-winged Siamese cat, built with Claude models and playable straight in your browser.',
    how_to_play:
      'Enter your pilot callsign inside the embedded window, fly with WASD / Mouse, and battle players live.',
    embed_url: 'https://catcopter.com/',
    external_launch_only: false,
    genre_badge: 'MP SHOOTER',
    is_house_game: true,
    maker_username: 'catcopter_dev',
    maker_display_name: 'Catcopter Studio',
    built_with: 'Claude + WebGL',
    engine: 'prompt_pong',
    is_daily_drop: false,
    remixed_from: null,
    plays: 0,
    high_score: 0,
    high_scorer: '—',
    sandbox_origin: 'https://catcopter.com/',
  },
  {
    id: 'real-game-krunker',
    slug: 'krunker-io',
    title: 'Krunker.io — Real-Time 3D Arena FPS',
    tagline:
      'High-FPS fast-movement multiplayer 3D browser shooter running live with instant matchmaking and custom lobbies.',
    how_to_play:
      'Click inside the arena to lock pointer, move with WASD, Space to jump, Left-Click to fire. Click Play Now to join an active public match!',
    embed_url: 'https://krunker.io/',
    external_launch_only: false,
    genre_badge: 'LIVE 3D FPS',
    is_house_game: true,
    maker_username: 'yendis_fps',
    maker_display_name: 'Krunker Live',
    built_with: 'Three.js + WebSockets',
    engine: 'color_hex',
    is_daily_drop: false,
    remixed_from: null,
    plays: 0,
    high_score: 0,
    high_scorer: '—',
    sandbox_origin: 'https://krunker.io/',
  },
  {
    id: 'real-game-sandspiel',
    slug: 'sandspiel-club',
    title: 'Sandspiel — Falling Sand Physics Sandbox',
    tagline:
      'Cult-classic WebGL + Rust/WASM elemental cellular-automata playground where fire, acid, plants, and physics interact live.',
    how_to_play:
      'Select elements (Sand, Water, Fire, Plant, Acid, Gunpowder) and paint directly inside the embedded canvas, or browse community worlds.',
    embed_url: 'https://sandspiel.club/',
    external_launch_only: false,
    genre_badge: 'WASM PHYSICS',
    is_house_game: true,
    maker_username: 'maxbittker',
    maker_display_name: 'Max Bittker',
    built_with: 'Rust/WASM + WebGL',
    engine: 'memory_stack',
    is_daily_drop: false,
    remixed_from: null,
    plays: 0,
    high_score: 0,
    high_scorer: '—',
    sandbox_origin: 'https://sandspiel.club/',
  },
  {
    id: 'real-game-hexgl',
    slug: 'hexgl-racer',
    title: 'HexGL — Futuristic WebGL 3D Racer',
    tagline:
      'High-speed Wipeout-style futuristic 3D browser racing built in HTML5/Three.js with full keyboard/touch track laps.',
    how_to_play:
      'Pick a craft inside the live embed, steer with Arrow keys / WASD, and chase clean lap records.',
    embed_url: 'https://hexgl.bkcore.com/play/',
    external_launch_only: false,
    genre_badge: '3D RACER',
    is_house_game: true,
    maker_username: 'bkcore',
    maker_display_name: 'Thibaut Despoulain',
    built_with: 'HTML5 + Three.js',
    engine: 'timing_snap',
    is_daily_drop: false,
    remixed_from: null,
    plays: 0,
    high_score: 0,
    high_scorer: '—',
    sandbox_origin: 'https://hexgl.bkcore.com/play/',
  },
];

export const INITIAL_SQUADS: SquadRoom[] = [
  {
    id: 'squad-1',
    name: 'Weekend Shippers #04',
    weekly_goal: 'Ship 1 public demo URL + give 10 honest roasts by Sunday',
    streak_days: 6,
    members: ['mira_vibes', 'kai_synth', 'devon_db', 'sara_ux'],
    messages: [
      {
        id: 'sqm-1',
        author_username: 'mira_vibes',
        body: 'Just pushed the iOS receipt deskew fix — who can test it for 30s?',
        created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      },
      {
        id: 'sqm-2',
        author_username: 'kai_synth',
        body: 'Tested! Works cleanly on iPhone Safari. Dropped 2 reviews on the Daily Drop too.',
        created_at: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
      },
    ],
  },
  {
    id: 'squad-2',
    name: 'Arcade Remix Guild',
    weekly_goal: 'Publish 2 remixed 60-second browser games with maker credit',
    streak_days: 4,
    members: ['kai_synth', 'sara_ux'],
    messages: [
      {
        id: 'sqm-3',
        author_username: 'sara_ux',
        body: 'Remixing Prompt Pong with a dark green CRT grid tonight!',
        created_at: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
      },
    ],
  },
];

export const INITIAL_HACKATHON_ENTRIES: HackathonEntry[] = [
  {
    id: 'hack-1',
    week_label: 'Week 52 · Dec 2026',
    theme: '30-Second Micro-Utilities (Instant Value, Zero Onboarding)',
    builder_username: 'devon_db',
    builder_display_name: 'Devon Brooks',
    title: 'ExplainTree Instant Paste',
    summary: 'Drop a Postgres EXPLAIN JSON blob and see the slowest sequential scan highlighted in 1 second.',
    built_with: 'Antigravity + React',
    demo_url: 'https://explaintree.trycloudflare.com',
    usefulness: 4.8,
    execution: 4.6,
    originality: 4.4,
    voters: ['mira_vibes', 'kai_synth'],
    created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
  {
    id: 'hack-2',
    week_label: 'Week 52 · Dec 2026',
    theme: '30-Second Micro-Utilities (Instant Value, Zero Onboarding)',
    builder_username: 'mira_vibes',
    builder_display_name: 'Mira Chen',
    title: 'SplitSnap Receipt Divider',
    summary: 'No signup, no app install — snap one photo, tap your noodles, send split total.',
    built_with: 'Cursor + Claude Code',
    demo_url: 'https://receiptradar.trycloudflare.com',
    usefulness: 4.9,
    execution: 4.5,
    originality: 4.3,
    voters: ['devon_db'],
    created_at: new Date(Date.now() - 1000 * 60 * 260).toISOString(),
  },
];

