import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Github, Lock, Mail, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { TurnstileWidget, isTurnstileEnabled } from './TurnstileWidget.js';
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from '../lib/supabase.js';

function GoogleLogo() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.11A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.6H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4-3.11z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.11C6.23 6.87 8.88 4.76 12 4.76z"
      />
    </svg>
  );
}

interface ProviderFlags {
  google: boolean;
  github: boolean;
}

export function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    signInWithOAuth,
    signInWithPassword,
    signUpWithPassword,
    startLocalEmailOnboarding,
  } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailMode, setEmailMode] = useState<'signin' | 'signup'>('signin');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [adultConfirmed, setAdultConfirmed] = useState(true);
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [oauthNeedsSetup, setOauthNeedsSetup] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [providers, setProviders] = useState<ProviderFlags>({ google: true, github: false });

  useEffect(() => {
    if (!authModalOpen || !isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) return;
    let cancelled = false;
    setError(null);
    setNotice(null);
    setOauthNeedsSetup(false);

    fetch(`${supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: supabaseAnonKey },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { external?: Record<string, boolean> } | null) => {
        if (cancelled || !data?.external) return;
        setProviders({
          google: Boolean(data.external.google),
          github: Boolean(data.external.github),
        });
      })
      .catch(() => {
        // Keep optimistic defaults if offline
      });

    return () => {
      cancelled = true;
    };
  }, [authModalOpen]);

  if (!authModalOpen) return null;

  const handleOAuth = async (provider: 'google' | 'github') => {
    setError(null);
    setNotice(null);
    setOauthNeedsSetup(false);
    if (!adultConfirmed) {
      setError('VibeRoom is planned for builders aged 18+ only.');
      return;
    }
    if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) {
      setError('Supabase credentials are not configured in this environment yet.');
      return;
    }

    setSubmitting(true);
    try {
      const settingsRes = await fetch(`${supabaseUrl}/auth/v1/settings`, {
        headers: { apikey: supabaseAnonKey },
      });
      if (settingsRes.ok) {
        const data = (await settingsRes.json()) as { external?: Record<string, boolean> };
        const enabled = Boolean(data?.external?.[provider]);
        if (data?.external) {
          setProviders({
            google: Boolean(data.external.google),
            github: Boolean(data.external.github),
          });
        }
        if (!enabled) {
          setSubmitting(false);
          setOauthNeedsSetup(true);
          setShowEmailForm(true);
          setError(
            provider === 'google'
              ? 'Google Sign-In is wired up in VibeRoom, but still needs to be switched ON in your Supabase Auth Providers settings.'
              : 'GitHub Sign-In is not enabled in Supabase Auth Providers yet.'
          );
          return;
        }
      }
    } catch {
      // Proceed to Supabase OAuth if preflight check fails offline
    }

    const res = await signInWithOAuth(provider);
    setSubmitting(false);
    if (res.error) {
      const lower = res.error.toLowerCase();
      if (lower.includes('not enabled') || lower.includes('unsupported provider')) {
        setOauthNeedsSetup(true);
        setShowEmailForm(true);
        setError(
          provider === 'google'
            ? 'Google Sign-In is wired up in the app, but still needs to be switched ON in your Supabase Auth Providers settings.'
            : 'GitHub Sign-In is not enabled in Supabase Auth Providers yet.'
        );
      } else {
        setError(res.error);
      }
    }
  };

  const handleEmailPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!adultConfirmed) {
      setError('VibeRoom is planned for builders aged 18+ only.');
      return;
    }
    if (!email.trim()) return;

    if (!isSupabaseConfigured) {
      startLocalEmailOnboarding(email);
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const token = isTurnstileEnabled && turnstileToken ? turnstileToken : undefined;
    if (emailMode === 'signin') {
      const res = await signInWithPassword(email.trim(), password, token);
      setSubmitting(false);
      if (res.error) setError(res.error);
    } else {
      const res = await signUpWithPassword(email.trim(), password, token);
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
      } else if (res.needsConfirmation) {
        setNotice(
          `Account created for ${email.trim()}. Check your inbox to confirm your email, or use Google Sign-In once enabled.`
        );
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="vibe-kraft-board animate-fade-up relative w-full max-w-md rounded-2xl border border-emerald-200/20 p-6 vibe-stamp-lime">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#8fae9a] hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#facc15]/40 bg-[#facc15]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#facc15]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#facc15]" />
            18+ BUILDER CLUB · FREE ENTRY
          </div>
          <h2 id="auth-modal-title" className="font-display text-2xl font-medium text-white">
            Sign in to <span className="font-serif-italic text-[#86efac]">VibeRoom</span>
          </h2>
          <p className="mt-1 text-xs text-[#9da694]">
            One-tap Google sign-in to enter The Daily Vibe Bar, showcase your app, comment on builds, and vote on ideas.
          </p>
        </div>

        <label className="mb-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-white/10 bg-[#0b0d0a]/70 p-2.5 text-[11px] text-[#cfd6c8]">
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

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => handleOAuth('google')}
            disabled={!adultConfirmed || submitting}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border-2 border-[#141711] bg-white px-4 py-3 text-sm font-black text-[#141711] vibe-stamp-shadow transition hover:bg-[#f3efe4] disabled:opacity-45"
          >
            <GoogleLogo />
            Continue with Google
          </button>

          {!providers.google && isSupabaseConfigured && (
            <p className="text-center font-mono text-[10px] text-[#facc15]">
              Google OAuth is ready in the frontend — enable the Google provider in Supabase Dashboard to go live.
            </p>
          )}

          {providers.github && (
            <button
              type="button"
              onClick={() => handleOAuth('github')}
              disabled={!adultConfirmed || submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-white/15 bg-[#0b0d0a] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#8ce619]/60 disabled:opacity-45"
            >
              <Github className="h-4 w-4" />
              Continue with GitHub
            </button>
          )}
        </div>

        <div className="my-4">
          <button
            type="button"
            onClick={() => setShowEmailForm((prev) => !prev)}
            className="flex w-full items-center justify-center gap-1.5 font-mono text-[11px] text-[#9da694] transition hover:text-[#f3efe4]"
          >
            <Mail className="h-3.5 w-3.5" />
            {isSupabaseConfigured ? 'Or use email & password' : 'Or continue locally with email'}
            {showEmailForm ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {showEmailForm && (
          <form onSubmit={handleEmailPassword} className="space-y-3 border-t border-white/10 pt-3">
            {isSupabaseConfigured && (
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#0b0d0a] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setEmailMode('signin');
                    setError(null);
                    setNotice(null);
                  }}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    emailMode === 'signin'
                      ? 'bg-[#8ce619] text-[#141711]'
                      : 'text-[#9da694] hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmailMode('signup');
                    setError(null);
                    setNotice(null);
                  }}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    emailMode === 'signup'
                      ? 'bg-[#8ce619] text-[#141711]'
                      : 'text-[#9da694] hover:text-white'
                  }`}
                >
                  Create Account
                </button>
              </div>
            )}

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border-2 border-white/15 bg-[#0b0d0a] px-3.5 py-2.5 text-sm text-white placeholder-[#7c8773] focus:border-[#8ce619] focus:outline-none"
            />

            {isSupabaseConfigured && (
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#7c8773]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 6 chars)"
                  className="w-full rounded-xl border-2 border-white/15 bg-[#0b0d0a] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-[#7c8773] focus:border-[#8ce619] focus:outline-none"
                />
              </div>
            )}

            {isSupabaseConfigured && isTurnstileEnabled && (
              <TurnstileWidget onToken={setTurnstileToken} />
            )}

            <button
              type="submit"
              disabled={submitting}
              className="vibe-accent-grad flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#141711] px-4 py-2.5 text-sm font-black vibe-stamp-shadow transition hover:opacity-95 disabled:opacity-60"
            >
              {submitting
                ? 'Authenticating...'
                : !isSupabaseConfigured
                  ? 'Continue & Set Up Profile'
                  : emailMode === 'signin'
                    ? 'Sign In with Email'
                    : 'Create Builder Account'}
            </button>
          </form>
        )}

        {oauthNeedsSetup && (
          <div className="mt-3 rounded-xl border border-[#facc15]/40 bg-[#facc15]/10 p-3 text-[11px] text-[#fef08a]">
            <p className="font-bold">1-minute Google Sign-In setup (project owner):</p>
            <ol className="mt-1 list-inside list-decimal space-y-0.5 text-[#f3efe4]">
              <li>Open Supabase Dashboard → Authentication → Providers → Google.</li>
              <li>Paste your Google Cloud OAuth Client ID &amp; Secret and turn Google ON.</li>
              <li>
                Set Authorized Redirect URI in Google Cloud to{' '}
                <code className="break-all text-[#8ce619]">
                  {supabaseUrl ? `${supabaseUrl}/auth/v1/callback` : 'https://<ref>.supabase.co/auth/v1/callback'}
                </code>
              </li>
            </ol>
          </div>
        )}

        {notice && (
          <div className="mt-3 rounded-xl border border-[#8ce619]/40 bg-[#8ce619]/10 p-3 text-xs text-[#d9f99d]">
            {notice}
          </div>
        )}

        {error && <p className="mt-3 text-xs text-[#ff6242]">{error}</p>}

        <p className="mt-4 flex items-center gap-1.5 font-mono text-[10px] text-[#9da694]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#8ce619]" />
          Humans only. Accepted friends DM only.
        </p>
      </div>
    </div>
  );
}
