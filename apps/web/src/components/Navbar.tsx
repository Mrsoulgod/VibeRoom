import { Link, useLocation } from 'react-router-dom';
import { Flame, LogOut, Plus, Radio, Shield, Wrench } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';

interface NavbarProps {
  onNewSession: () => void;
}

export function Navbar({ onNewSession }: NavbarProps) {
  const { user, profile, setAuthModalOpen, signOut } = useAuth();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight text-zinc-100">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600/20 text-lime-400 ring-1 ring-lime-500/40">
              <Radio className="h-4 w-4" />
            </span>
            <span>VibeRoom</span>
            <span className="hidden rounded-full border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-400 sm:inline-block">
              collab layer
            </span>
          </Link>

          <nav className="hidden items-center gap-4 text-sm sm:flex" aria-label="Main navigation">
            <Link
              to="/"
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 transition ${
                location.pathname === '/'
                  ? 'bg-zinc-900 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              Discover
            </Link>
            <Link
              to="/?status=stuck"
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-zinc-400 transition hover:text-rose-300"
            >
              <Wrench className="h-3.5 w-3.5 text-rose-400" />
              Stuck Help
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1 rounded-lg border border-lime-500/20 bg-lime-500/5 px-2.5 py-1 text-[11px] text-lime-300 md:inline-flex">
            <Shield className="h-3 w-3" />
            Auto-Scrubbed
          </span>

          <button
            type="button"
            onClick={() => (user ? onNewSession() : setAuthModalOpen(true))}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Host Session
          </button>

          {user ? (
            <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-1">
              <span className="text-xs font-medium text-zinc-200">
                @{profile?.username ?? user.email?.split('@')[0] ?? 'viber'}
              </span>
              {profile && (
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-lime-300">
                  {profile.reputation_weight.toFixed(2)}x
                </span>
              )}
              <button
                type="button"
                onClick={signOut}
                title="Sign out"
                aria-label="Sign out"
                className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
            >
              Sign in
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
