import { Link } from 'react-router-dom';
import { ArrowRight, Radio, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';

export function Footer() {
  const { setAuthModalOpen } = useAuth();

  return (
    <footer className="w-full bg-[#050605] text-xs text-[#9da694]">
      {/* FULL-BLEED DIMMED HORIZON CTA */}
      <div className="flex w-full flex-col gap-6 border-b border-white/[0.08] px-6 py-12 sm:px-10 md:flex-row md:items-center md:justify-between lg:px-14">
        <div className="space-y-3">
          <div className="flex items-center gap-1.5">
            {[false, false, true, false, false, false, false].map((lit, i) => (
              <span
                key={i}
                className={`h-5 w-4 rounded-sm border ${
                  lit
                    ? 'border-amber-300/75 bg-amber-300/25 shadow-[0_0_12px_rgba(250,204,21,0.35)]'
                    : 'border-white/[0.06] bg-[#0a0c0a] opacity-40'
                }`}
              />
            ))}
            <span className="ml-2 font-mono text-[10px] text-[#7c8773]">
              Building late?
            </span>
          </div>

          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Leave your{' '}
            <span className="font-editorial italic font-normal text-[#facc15]">light</span> on.
          </h2>
          <p className="max-w-md text-xs text-[#9da694]">
            Post what you&apos;re making, wake up to real human feedback, and pull up to tonight&apos;s Vibe Hour.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#8ce619] px-6 py-3 text-xs font-bold text-[#0b0e09] transition hover:bg-[#9ef02c]"
        >
          Leave your light on
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* FULL-BLEED FOOTER DIRECTORY */}
      <div className="w-full px-6 py-12 sm:px-10 lg:px-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#8ce619] text-[#0b0e09]">
                <Radio className="h-3.5 w-3.5" />
              </span>
              <span className="font-display text-sm font-bold text-white">VibeRoom</span>
            </Link>
            <p className="leading-relaxed">
              By Gaurav Umesh Baghel &amp; builders worldwide. Publish AI-built apps, swap live human feedback, and find collaborators.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-white">
              Sections
            </h3>
            <ul className="space-y-2">
              <li><a href="/#thesis" className="hover:text-white">Thesis &amp; Platforms</a></li>
              <li><a href="/#features" className="hover:text-white">All Capabilities</a></li>
              <li><a href="/#live-proof" className="hover:text-white">Launches &amp; Blockers</a></li>
              <li><a href="/#vibe-hour" className="hover:text-white">Vibe Hour &amp; Hackathon</a></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-white">
              Safety &amp; Legal
            </h3>
            <ul className="space-y-2">
              <li><Link to="/terms" className="hover:text-white">Terms, 18+ &amp; Ownership</Link></li>
              <li><Link to="/privacy" className="hover:text-white">Privacy &amp; P2P Video</Link></li>
              <li><Link to="/cookies" className="hover:text-white">Cookie Policy</Link></li>
              <li><Link to="/acceptable-use" className="hover:text-white">Acceptable Use &amp; Reporting</Link></li>
              <li><Link to="/security-policy" className="hover:text-white">Security &amp; Sandboxing</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-white">
              Access
            </h3>
            <p className="leading-relaxed">
              Give 2 honest app reviews to unlock your own spotlight drop. Zero bots, zero fake stars.
            </p>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-lg border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white hover:text-[#0b0e09]"
            >
              Sign In / Create Profile
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 font-mono text-[10px] text-[#7c8773]">
          <span>© 2026 VibeRoom · Live Builder Collaboration</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#8ce619]" />
            Non-Cashout Coins · Sandboxed Previews · Accepted-Friends DM Only
          </span>
        </div>
      </div>
    </footer>
  );
}
