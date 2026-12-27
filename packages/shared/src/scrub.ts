import type { RedactionFinding } from './schemas.js';

export interface ScrubResult {
  redactedText: string;
  findings: RedactionFinding[];
  hasSecrets: boolean;
}

interface SecretRule {
  name: string;
  severity: 'high' | 'medium';
  regex: RegExp;
  /** Group index to redact (defaults to 0 = whole match) */
  captureGroup?: number;
}

const SECRET_RULES: SecretRule[] = [
  {
    name: 'private_key_pem',
    severity: 'high',
    regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/g,
  },
  {
    name: 'openai_key',
    severity: 'high',
    regex: /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{20,}\b/g,
  },
  {
    name: 'anthropic_key',
    severity: 'high',
    regex: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g,
  },
  {
    name: 'github_token',
    severity: 'high',
    regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{24,}\b|\bgithub_pat_[A-Za-z0-9_]{22,}\b/g,
  },
  {
    name: 'aws_access_key',
    severity: 'high',
    regex: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g,
  },
  {
    name: 'gcp_api_key',
    severity: 'high',
    regex: /\bAIza[0-9A-Za-z_-]{35}\b/g,
  },
  {
    name: 'stripe_key',
    severity: 'high',
    regex: /\b(?:sk|rk)_(?:live|test)_[0-9a-zA-Z]{16,}\b/g,
  },
  {
    name: 'slack_token',
    severity: 'high',
    regex: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/g,
  },
  {
    name: 'viberoom_token',
    severity: 'high',
    regex: /\bvbr_[A-Za-z0-9_-]{20,}\b/g,
  },
  {
    name: 'jwt_token',
    severity: 'high',
    regex: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  },
  {
    name: 'connection_string_password',
    severity: 'high',
    regex: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis(?:s)?):\/\/[^:\s]+:([^@\s]{4,})@[^\s'"]+/gi,
    captureGroup: 1,
  },
  {
    name: 'bearer_header',
    severity: 'high',
    regex: /\b(?:Authorization|X-Api-Key)\s*:\s*(?:Bearer\s+)?([A-Za-z0-9._~+/=-]{16,})/gi,
    captureGroup: 1,
  },
  {
    name: 'dotenv_secret_assignment',
    severity: 'medium',
    regex: /(?:^|[\r\n])\s*(?:export\s+)?([A-Z0-9_]*(?:KEY|SECRET|TOKEN|PASSWORD|PASSWD|AUTH|CREDENTIAL|DSN|WEBHOOK)[A-Z0-9_]*)\s*=\s*["']?([^\s"'#\r\n]{6,})["']?/g,
    captureGroup: 2,
  },
];

export function shannonEntropy(str: string): number {
  if (!str.length) return 0;
  const counts = new Map<string, number>();
  for (const ch of str) {
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  let entropy = 0;
  const len = str.length;
  for (const count of counts.values()) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function maskPreview(secret: string): string {
  if (secret.length <= 8) return '***';
  return `${secret.slice(0, 4)}...${secret.slice(-4)}`;
}

function lineNumberAt(text: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

const URL_LIKE_RE = /^https?:\/\//i;
const FILE_PATH_RE = /^[A-Za-z0-9_./\\-]+\.(?:ts|tsx|js|jsx|py|sql|md|json|css|html|png|webp|jpg)$/i;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isLikelySecretEntropyToken(token: string): boolean {
  if (token.length < 24 || token.length > 256) return false;
  if (URL_LIKE_RE.test(token) || FILE_PATH_RE.test(token) || UUID_RE.test(token)) return false;
  // Require at least 3 character classes (upper, lower, digit, symbol)
  let classes = 0;
  if (/[a-z]/.test(token)) classes++;
  if (/[A-Z]/.test(token)) classes++;
  if (/[0-9]/.test(token)) classes++;
  if (/[_+/=-]/.test(token)) classes++;
  if (classes < 3) return false;
  return shannonEntropy(token) >= 4.05;
}

/**
 * Scrubs known credential patterns, .env values, and high-entropy secret tokens.
 * Returns both the redacted output and a findings list so hosts can review a
 * Redaction Preview before publishing.
 */
export function scrubSecrets(input: string): ScrubResult {
  if (!input) {
    return { redactedText: '', findings: [], hasSecrets: false };
  }

  interface Span {
    start: number;
    end: number;
    rule: string;
    severity: 'high' | 'medium';
    raw: string;
  }

  const spans: Span[] = [];

  for (const rule of SECRET_RULES) {
    const re = new RegExp(rule.regex.source, rule.regex.flags);
    let m: RegExpExecArray | null;
    while ((m = re.exec(input)) !== null) {
      let start = m.index;
      let raw = m[0];
      if (rule.captureGroup && m[rule.captureGroup]) {
        const cap = m[rule.captureGroup]!;
        const offsetInMatch = m[0].indexOf(cap);
        if (offsetInMatch >= 0) {
          start = m.index + offsetInMatch;
          raw = cap;
        }
      }
      // Skip obvious placeholder values in .env examples
      if (/^(?:your[-_]|replace[-_]|example|changeme|placeholder|<.*>|\*+)$/i.test(raw)) {
        continue;
      }
      spans.push({
        start,
        end: start + raw.length,
        rule: rule.name,
        severity: rule.severity,
        raw,
      });
      if (m.index === re.lastIndex) re.lastIndex++;
    }
  }

  // Entropy pass on standalone tokens not already covered
  const tokenRe = /[A-Za-z0-9_+/=-]{24,}/g;
  let tm: RegExpExecArray | null;
  while ((tm = tokenRe.exec(input)) !== null) {
    const start = tm.index;
    const end = start + tm[0].length;
    const overlaps = spans.some((s) => !(end <= s.start || start >= s.end));
    if (overlaps) continue;
    if (isLikelySecretEntropyToken(tm[0])) {
      spans.push({
        start,
        end,
        rule: 'high_entropy_token',
        severity: 'medium',
        raw: tm[0],
      });
    }
  }

  // Sort & merge overlapping spans (prefer earlier/longer)
  spans.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: Span[] = [];
  for (const sp of spans) {
    const prev = merged[merged.length - 1];
    if (prev && sp.start < prev.end) {
      if (sp.end > prev.end && sp.severity === 'high' && prev.severity !== 'high') {
        merged[merged.length - 1] = sp;
      }
      continue;
    }
    merged.push(sp);
  }

  if (merged.length === 0) {
    return { redactedText: input, findings: [], hasSecrets: false };
  }

  let out = '';
  let cursor = 0;
  const findings: RedactionFinding[] = [];

  for (const sp of merged) {
    out += input.slice(cursor, sp.start);
    const replacement = `[REDACTED:${sp.rule}]`;
    out += replacement;
    findings.push({
      rule: sp.rule,
      severity: sp.severity,
      matchPreview: maskPreview(sp.raw),
      start: sp.start,
      end: sp.end,
      line: lineNumberAt(input, sp.start),
    });
    cursor = sp.end;
  }
  out += input.slice(cursor);

  return {
    redactedText: out,
    findings,
    hasSecrets: findings.length > 0,
  };
}

/**
 * Sanitizes captured DOM HTML snapshots before storage:
 * strips scripts, inline event handlers, password values, and scrubs secrets.
 */
export function scrubDomSnapshot(rawHtml: string): ScrubResult {
  const withoutScripts = rawHtml
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(<input[^>]*type\s*=\s*["']?password["']?[^>]*value\s*=\s*["'])([^"']*)(["'])/gi, '$1[REDACTED:password_input]$3')
    .replace(/javascript\s*:/gi, 'blocked:');

  return scrubSecrets(withoutScripts);
}
