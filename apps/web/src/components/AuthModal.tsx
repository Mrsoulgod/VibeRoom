import React, { useState } from 'react';
import { Github, Mail, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { TurnstileWidget } from './TurnstileWidget.js';
import { isSupabaseConfigured } from '../lib/supabase.js';

export function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    signInWithOAuth,
    signInWithMagicLink,
    startLocalEmailOnboarding,
  } = useAuth();
  const [email, setEmail] = useState('');
  const [adultConfirmed, setAdultConfirmed] = useState(true);
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const handleEmailContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!adultConfirmed) {
      setError('VibeRoom is planned for builders aged 18+ only.');
      return;
    }
    if (!email.trim()) return;

    if (!isSupabaseConfigured) {
      startLocalEmailOnboarding(email);
      return;
    }

    setSubmitting(true);
    const res = await signInWithMagicLink(email.trim(), turnstileToken);
    setSubmitting(false);
    if (res.error) {
      setError(res.error);
    } else {
      setSent(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="vibe-kraft-board animate-fade-up relative w-full max-w-md rounded-2xl border-2 border-[#f3eedc]/25 p-6 vibe-stamp-lime">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#9da694] hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5">
          <div className="mb-2 inline-block rounded border border-[#facc15]/50 bg-[#facc15]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#facc15]">
            18+ BUILDER CLUB · FREE ENTRY
          </div>
          <h2 id="auth-modal-title" className="text-xl font-black text-[#f3efe4]">
            Join VibeRoom
          </h2>
          <p className="mt-1 text-xs text-[#9da694]">
            Sign in with your email to enter The Daily Vibe Bar, showcase your live app, give &amp; receive candid feedback, and find project partners.
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => signInWithOAuth('github')}
            disabled={!isSupabaseConfigured || !adultConfirmed}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-white/15 bg-[#0b0d0a] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#8ce619]/60 disabled:opacity-45"
          >
            <Github className="h-4 w-4" />
            Continue with GitHub
          </button>

          <button
            type="button"
            onClick={() => signInWithOAuth('google')}
            disabled={!isSupabaseConfigured || !adultConfirmed}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-white/15 bg-[#0b0d0a] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#8ce619]/60 disabled:opacity-45"
          >
            Continue with Google
          </button>
        </div>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#9da694]">
            or sign in with email
          </span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        {sent ? (
          <div className="rounded-xl border border-[#8ce619]/40 bg-[#8ce619]/10 p-4 text-xs text-[#d9f99d]">
            Magic link sent to <strong>{email}</strong>. Click it to enter your room.
          </div>
        ) : (
          <form onSubmit={handleEmailContinue} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border-2 border-white/15 bg-[#0b0d0a] px-3.5 py-2.5 text-sm text-white placeholder-[#7c8773] focus:border-[#8ce619] focus:outline-none"
            />

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-white/10 bg-[#0b0d0a]/70 p-2.5 text-[11px] text-[#cfd6c8]">
              <input
                type="checkbox"
                checked={adultConfirmed}
                onChange={(e) => setAdultConfirmed(e.target.checked)}
                className="mt-0.5 accent-[#8ce619]"
              />
              <span>
                I confirm I am <strong>18+ years old</strong> and understand VibeRoom coins have zero cash value and games run sandboxed.
              </span>
            </label>

            {isSupabaseConfigured && <TurnstileWidget onToken={setTurnstileToken} />}

            {error && <p className="text-xs text-[#ff6242]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="vibe-accent-grad flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#141711] px-4 py-2.5 text-sm font-black vibe-stamp-shadow transition hover:opacity-95 disabled:opacity-60"
            >
              <Mail className="h-4 w-4" />
              {submitting
                ? 'Sending Link...'
                : isSupabaseConfigured
                  ? 'Send Magic Link'
                  : 'Continue & Set Up Profile'}
            </button>
          </form>
        )}

        <p className="mt-4 flex items-center gap-1.5 font-mono text-[10px] text-[#9da694]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#8ce619]" />
          Humans only. Accepted friends DM only.
        </p>
      </div>
    </div>
  );
}
