import { Link } from 'react-router-dom';
import { ArrowLeft, Radio, ShieldCheck } from 'lucide-react';
import { Footer } from '../components/Footer.js';

export type LegalSlug = 'terms' | 'privacy' | 'cookies' | 'acceptable-use' | 'security-policy';

interface LegalDoc {
  title: string;
  updated: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

const LEGAL_DOCS: Record<LegalSlug, LegalDoc> = {
  terms: {
    title: 'Terms & Conditions',
    updated: 'December 14, 2026',
    summary:
      'These Terms & Conditions govern your access to and use of VibeRoom, including 1-on-1 VibeConnect video rooms, Community posts, System Studio, Prompt Lab, and Publisher CLI tools.',
    sections: [
      {
        heading: '1. Adults 18+ Eligibility & Ownership',
        body: 'VibeRoom is intended for adults aged 18+. Builders retain 100% ownership of all apps, source code, prompts, videos, and games shared on the platform. Weekly hackathons never require giving up IP or equity, and any future investor or buyer introductions are optional and never guaranteed.',
      },
      {
        heading: '2. Zero-Cashout Coins & Free Daily Games',
        body: 'VibeRoom Arcade coins and streaks are non-monetary community points earned by playing, giving feedback, and shipping updates. Coins cannot be purchased or cashed out, and Daily Drop challenges carry zero entry fee.',
      },
      {
        heading: '3. Scoped API Tokens & Publisher Tools',
        body: 'Publisher CLI and browser extension tokens are scoped per session and revocable at any time. You are responsible for keeping tokens confidential and revoking compromised tokens immediately.',
      },
      {
        heading: '4. Disclaimers & Limitation of Liability',
        body: 'VibeRoom is a collaboration layer and does not host production code execution. Live preview links run inside sandboxed iframes without same-origin privileges, and community proposals are adopted at your own engineering discretion.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'December 14, 2026',
    summary:
      'VibeRoom collects only the minimum builder profile, telemetry, and media data needed to match partners, secure rooms, and improve platform craft.',
    sections: [
      {
        heading: '1. Information You Provide',
        body: 'When signing in and completing onboarding, we store your email address, @username, display name, bio, vibe-coding cadence, primary AI tools, stack tags, and building goals in Postgres protected by Row Level Security.',
      },
      {
        heading: '2. Automatic Secret & Metadata Protection',
        body: 'Uploaded prompts and DOM captures pass through regex + Shannon entropy redaction before public storage. Uploaded PNG, JPEG, and WebP images are validated by magic bytes and stripped of EXIF/GPS/XMP metadata server-side.',
      },
      {
        heading: '3. Peer-to-Peer Video & Audio (WebRTC)',
        body: '1-on-1 VibeConnect audio, camera video, and screen shares stream peer-to-peer over encrypted WebRTC DTLS/SRTP channels. VibeRoom signaling relays only connection metadata (SDP offers, ICE candidates) and never records your live call.',
      },
      {
        heading: '4. Data Retention & Deletion',
        body: 'You can edit your profile or soft-delete sessions, snapshots, and posts at any time. Deletion events and visibility changes are recorded in immutable security audit logs.',
      },
    ],
  },
  cookies: {
    title: 'Cookie Policy',
    updated: 'December 14, 2026',
    summary:
      'We use strictly necessary security and session cookies only—never third-party ad tracking cookies.',
    sections: [
      {
        heading: '1. Authentication & Session Cookies',
        body: 'Secure, HttpOnly, SameSite=Lax cookies maintain your authenticated session with Supabase Auth and our Edge Gateway.',
      },
      {
        heading: '2. CSRF & Bot-Protection Cookies',
        body: 'HMAC-signed double-submit CSRF tokens (vbr_csrf) and Cloudflare Turnstile verification tokens protect mutations against cross-site request forgery and automated abuse.',
      },
      {
        heading: '3. Local Preference Storage',
        body: 'Browser localStorage may store non-sensitive UI preferences (such as sidebar collapse state or local demo onboarding drafts) solely on your device.',
      },
    ],
  },
  'acceptable-use': {
    title: 'Acceptable Use & Moderation Policy',
    updated: 'December 14, 2026',
    summary:
      'VibeRoom is built to be an encouraging, high-craft community for builders. Harassment, credential harvesting, and malicious payloads are strictly prohibited.',
    sections: [
      {
        heading: '1. Respectful 1-on-1 & Community Conduct',
        body: 'Keep critiques constructive, honest, and focused on the product, UX, or architecture. Harassment, hate speech, or unsolicited recording of 1-on-1 VibeConnect calls results in immediate suspension.',
      },
      {
        heading: '2. Prohibited Content & Links',
        body: 'Never publish stolen credentials, unapproved phishing previews, raw unauthenticated localhost tunnels belonging to third parties, or malware.',
      },
      {
        heading: '3. Abuse Reporting & Moderation Queue',
        body: 'Every session and community post includes an Abuse Report action protected by Turnstile and rate limits. Moderators review open reports and can soft-delete violating resources.',
      },
    ],
  },
  'security-policy': {
    title: 'Security & Secret Scrubbing Policy',
    updated: 'December 14, 2026',
    summary:
      'Security is engineered into every VibeRoom boundary—from pre-upload secret scrubbing to deny-by-default Postgres Row Level Security.',
    sections: [
      {
        heading: '1. Two-Stage Secret Scrubbing Pipeline',
        body: 'Both our client UI / Publisher CLI and our Edge Worker run regex + Shannon entropy detection to redact API keys, JWTs, connection strings, private keys, and .env secrets before persistence.',
      },
      {
        heading: '2. Row Level Security & Unlisted Privacy',
        body: 'Every Postgres table enforces RLS deny-by-default. Unlisted sessions are excluded from public discovery queries and resolved exclusively via exact-slug RPC lookup.',
      },
      {
        heading: '3. Sandboxed Live Previews & CSP',
        body: 'Host-approved live preview URLs must use HTTPS (blocking private RFC1918/localhost hosts) and render inside strict sandboxed iframes without allow-same-origin or allow-top-navigation.',
      },
      {
        heading: '4. Responsible Vulnerability Disclosure',
        body: 'If you discover a security issue in VibeRoom, report it via security@viberoom.dev with reproduction steps and avoid accessing other users’ private data.',
      },
    ],
  },
};

export function LegalPage({ slug }: { slug: LegalSlug }) {
  const doc = LEGAL_DOCS[slug];

  return (
    <div className="min-h-screen bg-[#060806] text-[#f5f8f2]">
      <header className="sticky top-0 z-40 border-b border-[#8ce619]/15 bg-[#060806]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="vibe-accent-grad flex h-8 w-8 items-center justify-center rounded-xl text-[#050a03]">
              <Radio className="h-4 w-4" />
            </span>
            <span className="text-base font-bold text-white">VibeRoom</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0d120b] px-3 py-1.5 text-xs text-[#98a692] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
        <div className="space-y-3 border-b border-white/[0.08] pb-6">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#8ce619]/30 bg-[#8ce619]/10 px-3 py-1 text-[11px] font-semibold text-[#8ce619]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Last updated: {doc.updated}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{doc.title}</h1>
          <p className="text-sm leading-relaxed text-[#98a692]">{doc.summary}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(LEGAL_DOCS) as LegalSlug[]).map((key) => (
            <Link
              key={key}
              to={`/${key}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                key === slug
                  ? 'border-[#8ce619] bg-[#8ce619] text-[#050a03] font-semibold'
                  : 'border-white/10 bg-[#0d120b] text-[#98a692] hover:text-white'
              }`}
            >
              {LEGAL_DOCS[key].title}
            </Link>
          ))}
        </div>

        <div className="space-y-5">
          {doc.sections.map((sec) => (
            <section
              key={sec.heading}
              className="vibe-surface-grad rounded-2xl border border-white/[0.08] p-6 space-y-2"
            >
              <h2 className="text-base font-semibold text-white">{sec.heading}</h2>
              <p className="text-sm leading-relaxed text-[#b7c4b0]">{sec.body}</p>
            </section>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
