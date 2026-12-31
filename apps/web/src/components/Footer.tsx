import { Link } from 'react-router-dom';
import { ArrowRight, Radio, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';

export function Footer() {
  const { setAuthModalOpen } = useAuth();

  return (
    <footer className="border-t border-white/10 bg-[#050705] text-xs text-[#9da694]">
      {/* DIMMED WINDOWS SKYLINE BAND -> "LEAVE YOUR LIGHT ON" */}
      <div className="border-b border-white/10 bg-gradient-to-b from-[#080a07] to-[#050604] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-5xl rounded-2xl border border-white/10 bg-[#090b08] p-6 sm:p-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            {/* Row of mostly dimmed windows + 1 warm lit beacon */}
            <div className="flex items-center gap-2">
              {[false, false, true, false, false, false, false].map((lit, i) => (
                <span
                  key={i}
                  className={`h-6 w-5 rounded-sm border transition ${
                    lit
                      ? 'border-amber-300/80 bg-gradient-to-b from-amber-300/45 to-amber-500/20 shadow-[0_0_16px_rgba(250,204,21,0.45)] animate-window-glow'
                      : 'border-white/5 bg-[#0e110d] opacity-40'
                  }`}
                />
              ))}
              <span className="ml-2 font-mono text-[10px] text-[#7c8773]">
                Most lights are down for the night
              </span>
            </div>

            <h2 className="font-display text-2xl font-black text-[#f3efe4] sm:text-3xl">
              Leave your{' '}
              <span className="font-editorial italic font-normal text-[#facc15]">light</span> on.
            </h2>
            <p className="max-w-md text-xs text-[#9da694]">
              Drop what you&apos;re making, wake up to real human feedback, and join tonight&apos;s Vibe Hour when the bell rings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="vibe-accent-grad inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-[#141711] px-6 py-3.5 text-sm font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
          >
            Leave your light on
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="vibe-accent-grad flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#141711] vibe-stamp-shadow">
                <Radio className="h-4 w-4" />
              </span>
              <span className="font-display text-base font-extrabold tracking-tight text-white">
                VibeRoom
              </span>
            </Link>
            <p className="leading-relaxed">
              By Gaurav Umesh Baghel &amp; builders worldwide. Showcase any AI-built app, get honest feedback in The Daily Vibe Bar, and build alongside real humans.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8ce619]/30 bg-[#141712] px-3 py-1 font-mono text-[10px] text-[#8ce619]">
              <span className="animate-soft-pulse h-2 w-2 rounded-full bg-[#8ce619]" />
              Free for Builders · 18+ Only
            </div>
          </div>

          {/* Club Spaces */}
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Inside The Building
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a href="/#vibe-hour" className="hover:text-[#8ce619]">
                  Tonight&apos;s Vibe Hour (1–2 PM ET)
                </a>
              </li>
              <li>
                <a href="/#just-shipped" className="hover:text-[#8ce619]">
                  Just Shipped Launches
                </a>
              </li>
              <li>
                <a href="/#stuck-now" className="hover:text-[#8ce619]">
                  Stuck Right Now Board
                </a>
              </li>
              <li>
                <a href="/#hackathon" className="hover:text-[#8ce619]">
                  Weekly Free Hackathon
                </a>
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
              Give 2 honest app reviews to unlock your own spotlight drop. Zero bots, zero fake stats.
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
