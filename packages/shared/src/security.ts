import DOMPurify from 'dompurify';

const HTML_ENTITY_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/**
 * Strips all HTML/XSS vectors into safe plain text.
 * Uses DOMPurify when a browser DOM window is available, and strict tag/protocol
 * stripping in headless Worker/Node environments.
 */
export function sanitizePlainText(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  if (typeof window !== 'undefined' && typeof DOMPurify.sanitize === 'function') {
    return DOMPurify.sanitize(trimmed, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
  }

  return trimmed
    .replace(/<[^>]*>/g, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '')
    .trim();
}

export function sanitizeHtmlStrict(input: string): string {
  if (typeof window !== 'undefined' && typeof DOMPurify.sanitize === 'function') {
    return DOMPurify.sanitize(input, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'code', 'pre', 'p', 'br', 'ul', 'ol', 'li'],
      ALLOWED_ATTR: [],
    });
  }
  return input.replace(/[&<>"']/g, (ch) => HTML_ENTITY_MAP[ch] ?? ch);
}

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\.0\.0\.0$/,
  /^\[?::1\]?$/,
  /\.local$/i,
  /\.internal$/i,
];

export interface PreviewUrlValidation {
  valid: boolean;
  reason?: string;
  normalizedUrl?: string;
}

/**
 * Validates host-supplied live preview URLs.
 * - Requires HTTPS (never http:, javascript:, data:, file:)
 * - Blocks raw localhost / private RFC1918 / loopback hosts so VibeRoom never
 *   proxies or embeds a user's unauthenticated localhost directly.
 *   Hosts must use an authenticated tunnel URL (e.g., *.trycloudflare.com, *.ngrok-free.app, or deployed HTTPS preview).
 */
export function validatePreviewUrl(rawUrl: string): PreviewUrlValidation {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, reason: 'Invalid URL format' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, reason: 'Live preview URL must use HTTPS' };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, reason: 'Embedded credentials in preview URL are not allowed' };
  }

  const host = parsed.hostname.toLowerCase();
  if (PRIVATE_HOST_PATTERNS.some((re) => re.test(host))) {
    return {
      valid: false,
      reason: 'Raw localhost or private network URLs are blocked; use an authenticated HTTPS tunnel you control',
    };
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

/**
 * Mandatory iframe sandbox attributes for host-approved live previews:
 * - NO allow-same-origin
 * - NO allow-top-navigation
 * - NO allow-popups-to-escape-sandbox
 */
export const PREVIEW_IFRAME_SANDBOX = 'allow-scripts allow-forms';

export const STRICT_CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self' https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co wss://*.viberoom.dev ws://localhost:* http://localhost:* https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com https:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

export interface WeightedRatingEntry {
  idea_score: number;
  ux_score: number;
  feasibility_score: number;
  polish_score: number;
  rater_weight: number;
}

export interface RatingBreakdown {
  overallWeighted: number;
  idea: number;
  ux: number;
  feasibility: number;
  polish: number;
  count: number;
}

export function computeWeightedRatings(entries: WeightedRatingEntry[]): RatingBreakdown {
  if (entries.length === 0) {
    return { overallWeighted: 0, idea: 0, ux: 0, feasibility: 0, polish: 0, count: 0 };
  }
  let weightSum = 0;
  let ideaSum = 0;
  let uxSum = 0;
  let feasSum = 0;
  let polishSum = 0;

  for (const e of entries) {
    const w = Math.max(0.5, Math.min(5, e.rater_weight || 1));
    weightSum += w;
    ideaSum += e.idea_score * w;
    uxSum += e.ux_score * w;
    feasSum += e.feasibility_score * w;
    polishSum += e.polish_score * w;
  }

  const idea = Number((ideaSum / weightSum).toFixed(2));
  const ux = Number((uxSum / weightSum).toFixed(2));
  const feasibility = Number((feasSum / weightSum).toFixed(2));
  const polish = Number((polishSum / weightSum).toFixed(2));
  const overallWeighted = Number(((idea + ux + feasibility + polish) / 4).toFixed(2));

  return { overallWeighted, idea, ux, feasibility, polish, count: entries.length };
}

/**
 * Computes discovery trending score with exponential time decay.
 */
export function computeActivityScore(params: {
  commentsCount: number;
  suggestionsCount: number;
  snapshotsCount: number;
  ratingCount: number;
  isStuck: boolean;
  ageHours: number;
}): number {
  const raw =
    params.snapshotsCount * 2.5 +
    params.commentsCount * 1.8 +
    params.suggestionsCount * 3.0 +
    params.ratingCount * 2.2 +
    (params.isStuck ? 4.0 : 0);

  const gravity = Math.pow(Math.max(0, params.ageHours) + 2, 1.35);
  return Number(((raw + 1) / gravity).toFixed(4));
}
