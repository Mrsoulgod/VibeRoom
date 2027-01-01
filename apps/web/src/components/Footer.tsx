import { Link } from 'react-router-dom';
import { Radio, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';

export function Footer() {
  const { setAuthModalOpen } = useAuth();

  return (
    <footer className="vibe-kraft-board border-t border-[#EFEAD8]/15 text-xs text-[#C2B89F]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="vibe-accent-grad flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#14110E] vibe-stamp-shadow">
                <Radio className="h-4 w-4" />
              </span>
              <span className="font-display text-base tracking-tight text-[#F4F2E6]">
                VibeRoom <span className="font-serif-italic text-[#A9D996]">Route 66</span>
              </span>
            </Link>
            <p className="leading-relaxed">
              By Gaurav Umesh Baghel &amp; web builders worldwide. Showcase any AI-built app (SaaS, dev tools, fintech, consumer apps, or games), get honest human feedback in The Daily Vibe Bar, and grow together.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A9D996]/35 bg-[#16251C] px-3 py-1 font-mono text-[10px] text-[#A9D996]">
              <span className="animate-soft-pulse h-2 w-2 rounded-full bg-[#F7D432]" />
              Free for Builders · 18+ Only
            </div>
          </div>

          {/* Club Spaces */}
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Club Rooms
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a href="/#vibe-bar" className="hover:text-[#8ce619]">
                  The Vibe Bar (Daily 1–2 PM ET)
                </a>
              </li>
              <li>
                <button type="button" onClick={() => setAuthModalOpen(true)} className="hover:text-[#8ce619]">
                  Daily Live Bar Tables &amp; Screen Share
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setAuthModalOpen(true)} className="hover:text-[#8ce619]">
                  App Lab Sandboxes &amp; Squads
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setAuthModalOpen(true)} className="hover:text-[#8ce619]">
                  Weekly Free Hackathon
                </button>
              </li>
            </ul>
          </div>

          {/* Safety, Rules & Policies */}
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Safety &amp; Rules
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link to="/terms" className="hover:text-[#8ce619]">
                  Terms, 18+ Eligibility &amp; Ownership
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#8ce619]">
                  Privacy Policy &amp; P2P Video
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="hover:text-[#8ce619]">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link to="/acceptable-use" className="hover:text-[#8ce619]">
                  Acceptable Use, Block &amp; Report
                </Link>
              </li>
              <li>
                <Link to="/security-policy" className="hover:text-[#8ce619]">
                  Security, Coins &amp; App Sandboxing
                </Link>
              </li>
            </ul>
          </div>

          {/* Access Column */}
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Enter Club
            </h3>
            <p className="leading-relaxed">
              Give 2 honest app reviews to unlock your own spotlight drop. Zero bots, zero fake stars.
            </p>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="vibe-yellow-grad inline-flex items-center gap-1.5 rounded-lg border-2 border-[#141711] px-4 py-2 text-xs font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
            >
              Sign In / Create Profile
            </button>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-[11px] text-[#7c8773]">
          <span>© 2026 VibeRoom · Live App Collaboration Network</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#8ce619]" />
            Non-Cashout Coins · Sandboxed App Previews · Accepted-Friends DM Only
          </span>
        </div>
      </div>
    </footer>
  );
}
