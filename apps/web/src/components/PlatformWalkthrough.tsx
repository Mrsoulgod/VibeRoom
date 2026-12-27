import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Clock, Gamepad2, MessageSquare, Trophy, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';

const TOUR_STEPS = [
  {
    route: '/',
    icon: MessageSquare,
    accent: 'text-yellow-300',
    title: '1. Homepage & Give Before You Get',
    desc: 'Review 2 apps first (with Roast My App tags, Built-With badges, YouTube embeds & meme reactions) to unlock dropping your own app — so nobody launches to silence.',
  },
  {
    route: '/vibe-bar',
    icon: Clock,
    accent: 'text-[#8ce619]',
    title: '2. The Vibe Bar — Daily 1–2 PM ET (Your Local Time)',
    desc: 'Our centerpiece live club opens every day for 1 hour (auto-converted to your country timezone): Check in (5m), share screens in Claude Code / Antigravity (20m + 20m), and add friends.',
  },
  {
    route: '/arcade',
    icon: Gamepad2,
    accent: 'text-[#facc15]',
    title: '3. Arcade, Daily Drop & Squads of 5',
    desc: 'Play 10 hand-picked browser games in sandboxed isolation, remix games with maker credit, earn zero-cashout Coins & Streaks, and join a 5-builder Squad.',
  },
  {
    route: '/hackathon',
    icon: Trophy,
    accent: 'text-[#8ce619]',
    title: '4. Free Weekly Hackathon & Friends',
    desc: 'Enter free weekly themes keeping 100% ownership, score Usefulness/Execution/Originality, and message accepted friends or Looking-for-a-Partner builders.',
  },
] as const;

export function PlatformWalkthrough() {
  const { walkthroughOpen, setWalkthroughOpen, profile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  if (!walkthroughOpen) return null;

  const current = TOUR_STEPS[step]!;
  const Icon = current.icon;

  const goNext = () => {
    if (step + 1 < TOUR_STEPS.length) {
      const nextStep = step + 1;
      setStep(nextStep);
      navigate(TOUR_STEPS[nextStep]!.route);
    } else {
      setWalkthroughOpen(false);
      navigate('/');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      <div className="vibe-rolling-frame w-full max-w-lg shadow-2xl">
        <div className="vibe-surface-grad rounded-[calc(1.75rem-2px)] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-[#8ce619]">
              WELCOME @{profile?.username ?? 'BUILDER'} · TOUR {step + 1}/{TOUR_STEPS.length}
            </span>
            <button
              type="button"
              onClick={() => setWalkthroughOpen(false)}
              className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white"
            >
              Skip <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.06]">
              <Icon className={`h-5 w-5 ${current.accent}`} />
            </div>
            <h2 className="text-xl font-bold text-white">{current.title}</h2>
            <p className="text-sm leading-relaxed text-zinc-300">{current.desc}</p>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex gap-1.5">
              {TOUR_STEPS.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === step ? 'w-6 bg-[#8ce619]' : 'w-2 bg-white/15'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={goNext}
              className="vibe-accent-grad inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold"
            >
              {step + 1 < TOUR_STEPS.length ? (
                <>
                  Next Section
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Start Building
                  <Check className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
