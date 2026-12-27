import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Clock,
  Flame,
  Gamepad2,
  Lock,
  Radio,
  ShieldCheck,
  Trophy,
  Users,
  Video,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { ClayVibeStage } from '../components/ClayVibeStage.js';
import { BuilderMemeWall } from '../components/BuilderMemes.js';
import { Footer } from '../components/Footer.js';
import { KineticWords } from '../components/KineticText.js';
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';

const ROADMAP_STAGES = [
  {
    stage: '1. Test',
    what: 'Four weekly Vibe Hours with 30 builders, pairs matched carefully with a human host.',
    gate: 'Move on when ~40% show up in week four without needing reminders.',
    badge: 'ACTIVE NOW',
  },
  {
    stage: '2. Build',
    what: 'Instagram-grade profiles, Built-With posts, Roast My App comments, accepted friends, report & block.',
    gate: 'Move on when new posts reliably get real feedback within 24 hours.',
    badge: 'NEXT UP',
  },
  {
    stage: '3. Play',
    what: 'VibeRoom Arcade with 10 instant browser games, friend challenges, Daily Drop & maker credit remixes.',
    gate: 'Move on when players return daily and builders publish original games.',
    badge: 'STAGE 3',
  },
  {
    stage: '4. Grow',
    what: 'Live 1-on-1 rooms, automatic stack matching, Squads of 5, weekly hackathons, and shareable scorecards.',
    gate: 'Move on when weekly vibe hours and hackathon entries stay full.',
    badge: 'STAGE 4',
  },
];

export function LandingPage() {
  const { setAuthModalOpen } = useAuth();
  const heroTrackRef = useRef<HTMLDivElement | null>(null);
  const [heroProgress, setHeroProgress] = useState(0);
  const barSchedule = getVibeBarSchedule();

  // Interactive 30-second "Try an App" taste right on the landing page
  const [quickTapCount, setQuickTapCount] = useState(0);
  const [quickReaction, setQuickReaction] = useState<string | null>(null);

  useEffect(() => {
    let raf = 0;
    const updateHero = () => {
      const el = heroTrackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, -rect.top);
      setHeroProgress(Math.max(0, Math.min(1, scrolled / total)));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateHero);
    };
    updateHero();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0d0a] text-[#f3efe4]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#f3eedc]/10 bg-[#0b0d0a]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="vibe-accent-grad flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#141711] vibe-stamp-shadow">
              <Radio className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-[#f3efe4]">
              VibeRoom
            </span>
            <span className="hidden rounded border border-[#facc15]/40 bg-[#facc15]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#facc15] sm:inline">
              18+ BUILDER CLUB
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-[#9da694] md:flex">
            <a href="#memes" className="transition hover:text-[#8ce619]">
              Why VibeRoom
            </a>
            <a href="#vibe-bar" className="transition hover:text-[#8ce619]">
              The Vibe Bar
            </a>
            <a href="#roadmap" className="transition hover:text-[#8ce619]">
              Roadmap
            </a>
            <a href="#safety" className="transition hover:text-[#facc15]">
              Rules &amp; Safety
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-lg border border-white/15 bg-[#151913] px-3.5 py-1.5 text-xs font-semibold text-[#f3efe4] transition hover:border-[#8ce619]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="vibe-yellow-grad rounded-lg border-2 border-[#141711] px-4 py-1.5 text-xs font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
            >
              Join Free
            </button>
          </div>
        </div>
      </header>

      {/* PANORAMIC ZINE HERO + INTERACTIVE CLAY/VIBE STAGE */}
      <section ref={heroTrackRef} className="vibe-kraft-board relative border-b border-white/10 lg:min-h-[190vh]">
        <div className="lg:sticky lg:top-14">
          <div className="mx-auto flex max-w-7xl flex-col justify-center px-4 py-8 sm:px-6 lg:min-h-[calc(100vh-3.5rem)]">
            <div className="mx-auto max-w-3xl space-y-4 text-center">
              <div className="inline-flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#141711] bg-[#f3eedc] px-3.5 py-1 font-mono text-[11px] font-bold text-[#141711] vibe-stamp-lime">
                  <span className="animate-soft-pulse h-2 w-2 rounded-full bg-[#65c80d]" />
                  BUILT WITH CLAUDE CODE · ANTIGRAVITY · CURSOR · LOVABLE
                </span>
              </div>

              <h1 className="font-display text-4xl font-black tracking-tight text-[#f3efe4] sm:text-5xl lg:text-6xl">
                Ship in a weekend.{' '}
                <span className="inline-block -rotate-1 bg-[#facc15] px-2.5 py-0.5 text-[#141711] vibe-stamp-lime">
                  Actually get people to try it.
                </span>
              </h1>

              <div className="mx-auto max-w-2xl text-sm leading-relaxed text-[#c6cebf] sm:text-base">
                {heroProgress < 0.06 ? (
                  <p>
                    Building with AI is easy now — getting anyone to care is hard. Post your app and aim for real human feedback within 24 hours, meet in a weekly Vibe Hour, find a project partner, and play each other&apos;s games.
                  </p>
                ) : (
                  <KineticWords
                    text="One weekly Vibe Hour so rooms feel alive, Give-Before-You-Get reviews so posts never die in silence, and sandboxed browser games you can remix with credit."
                    progress={heroProgress}
                    start={0.06}
                    end={0.78}
                    highlightWords={['Vibe', 'Hour', 'alive,', 'never', 'silence,', 'remix']}
                    className="justify-center"
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="vibe-accent-grad inline-flex items-center gap-2 rounded-xl border-2 border-[#141711] px-6 py-3 text-sm font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
                >
                  Enter VibeRoom (Free)
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#vibe-bar"
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-[#f3eedc]/20 bg-[#151913] px-5 py-3 text-sm font-semibold text-[#f3efe4] transition hover:border-[#facc15]"
                >
                  Daily Vibe Bar ({barSchedule.localStartFormatted}–{barSchedule.localEndFormatted})
                  <ArrowDown className="h-4 w-4 text-[#facc15]" />
                </a>
              </div>
            </div>

            {/* Interactive Scroll Canvas */}
            <div className="vibe-rolling-frame mt-7 w-full shadow-2xl">
              <div className="rounded-[calc(1.5rem-2px)] bg-[#10130e]">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-2.5 font-mono text-[10px]">
                  <span className="text-[#8ce619]">
                    LIVE CLUB WORKBENCH · {Math.round(heroProgress * 100)}%
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="hidden text-[#facc15] sm:inline">
                      Target: Real feedback inside 24h (being proven weekly)
                    </span>
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="vibe-yellow-grad h-full transition-all duration-75"
                        style={{ width: `${Math.round(heroProgress * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
                <ClayVibeStage progress={heroProgress} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: MEME BULLETIN BOARD (WHY WE BUILT THIS) */}
      <section id="memes" className="vibe-cork-surface border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded bg-[#facc15] px-2 py-0.5 font-mono text-[11px] font-black text-[#141711]">
                THE PROBLEM (IN FOUR MEMES)
              </span>
              <h2 className="mt-2 font-display text-3xl font-black text-[#f3efe4] sm:text-4xl">
                Everyone can build now. Nobody deserves an empty launch.
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#b2bbab]">
              Casual builders churn fast when launch posts get zero replies. VibeRoom replaces lonely 24/7 empty queues with a real weekly builder hour, blunt helpful roasts, and a 2-review Give-Before-You-Get contract.
            </p>
          </div>

          <BuilderMemeWall />
        </div>
      </section>

      {/* SECTION 2: THE VIBE BAR (DAILY 1-2 PM US TIME -> LOCAL COUNTRY TIME) */}
      <section id="vibe-bar" className="vibe-grid-bg border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8ce619]/40 bg-[#8ce619]/10 px-3 py-1 font-mono text-[11px] font-bold text-[#8ce619]">
              <Clock className="h-3.5 w-3.5" />
              THE VIBE BAR · DAILY {barSchedule.usWindowFormatted} ({barSchedule.localStartFormatted} – {barSchedule.localEndFormatted} FOR YOU)
            </span>
            <h2 className="font-display text-3xl font-black text-[#f3efe4] sm:text-4xl">
              One packed daily Vibe Bar hour where every builder shows up.
            </h2>
            <p className="text-sm text-[#b7c0b0]">
              Instead of an empty 24/7 lobby, The Vibe Bar opens once every day from <strong>{barSchedule.usWindowFormatted}</strong> (US Eastern) — automatically adjusted to your local clock (<strong>{barSchedule.localStartFormatted} – {barSchedule.localEndFormatted}</strong>). Live video &amp; screen sharing happen right inside The Vibe Bar.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { min: '5 MIN', title: 'Check In', desc: 'Drop what you are building & where you need eyes.', bg: 'bg-[#facc15] text-[#141711]' },
                { min: '20 MIN', title: 'Pair Up', desc: 'Matched by project type. Screen share Claude Code or Antigravity.', bg: 'bg-[#8ce619] text-[#141711]' },
                { min: '20 MIN', title: 'Rotate', desc: 'Meet a second builder and swap fresh honest feedback.', bg: 'bg-[#f3eedc] text-[#141711]' },
                { min: '15 MIN', title: 'Wrap Up', desc: 'Post your progress update & add each other as friends.', bg: 'bg-[#ff6242] text-white' },
              ].map((slot) => (
                <div
                  key={slot.title}
                  className="rounded-xl border-2 border-[#f3eedc]/15 bg-[#121610] p-4 vibe-stamp-shadow"
                >
                  <span className={`inline-block rounded px-2 py-0.5 font-mono text-[10px] font-black ${slot.bg}`}>
                    {slot.min}
                  </span>
                  <h3 className="mt-2 text-base font-extrabold text-[#f3efe4]">{slot.title}</h3>
                  <p className="mt-1 text-xs text-[#9da694]">{slot.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive 30-Second App Try Card */}
          <div className="lg:col-span-5 vibe-paper-note vibe-tape-strip rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-neutral-700">
              <span>TRY AN APP IN 30 SECONDS</span>
              <span className="rounded bg-[#141711] px-2 py-0.5 text-[#8ce619]">LIVE TOY</span>
            </div>
            <h3 className="text-lg font-black text-[#141711]">
              Mini VibeCheck: Tap 5 bugs before lunch!
            </h3>
            <p className="text-xs text-neutral-700">
              Right from the feed, members play mini-apps or sandboxes for 30 seconds and react in one tap.
            </p>
            <div className="rounded-xl border-2 border-[#141711] bg-[#141711] p-4 text-center text-[#f3efe4]">
              <div className="font-mono text-xs text-[#facc15]">SQUASHED: {quickTapCount}</div>
              <button
                type="button"
                onClick={() => setQuickTapCount((c) => c + 1)}
                className="mt-3 rounded-xl border-2 border-[#8ce619] bg-[#8ce619]/15 px-5 py-2.5 font-mono text-sm font-black text-[#8ce619] transition active:scale-95 hover:bg-[#8ce619] hover:text-[#141711]"
              >
                🐛 TAP TO FIX BUG
              </button>
              <div className="mt-3 flex justify-center gap-2">
                {['🔥 Ship It', '💀 Roast UX', '🧠 Smart'].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setQuickReaction(label)}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                      quickReaction === label
                        ? 'border-[#facc15] bg-[#facc15] text-[#141711]'
                        : 'border-white/15 bg-white/5 text-[#f3efe4]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: CORE CLUB ROOMS */}
      <section className="vibe-kraft-board border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="text-center space-y-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#facc15]">
              EVERYTHING INSIDE THE CLUB
            </span>
            <h2 className="font-display text-3xl font-black text-[#f3efe4] sm:text-4xl">
              Not another cold directory. Built to stay social.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Video,
                title: 'Live Rooms (Google-Meet Simple)',
                desc: 'Screen share Claude Code or Antigravity, toggle mic/cam, chat live, and use Skip, Block & Report from day one.',
              },
              {
                icon: Flame,
                title: 'Feed with Built-With & Roast Badges',
                desc: 'Embed YouTube prototype demos, drop GitHub links, hit "Stuck" to ping builders on your tool, or invite a blunt UX roast.',
              },
              {
                icon: Gamepad2,
                title: 'VibeRoom Arcade (10 Games + Remix)',
                desc: 'Play 10 hand-picked browser games in a sandbox, challenge friends, play the Daily Drop, or remix with maker credit.',
              },
              {
                icon: Users,
                title: 'Squads of 5 & Accepted Friends',
                desc: 'Only accepted friends can DM. Team up in 5-person squads with a shared streak, squad chat, and one weekly ship goal.',
              },
              {
                icon: Trophy,
                title: 'Free Weekly Hackathon',
                desc: 'One theme every week. Judged on Usefulness, Execution, and Originality — builders always keep 100% ownership.',
              },
              {
                icon: ShieldCheck,
                title: 'Pocket Companion & Zero Noise',
                desc: 'Install as a mobile companion app to jot new ideas and get notified only by real human actions.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border-2 border-[#f3eedc]/15 bg-[#111510] p-5 vibe-stamp-shadow"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#8ce619] text-[#141711]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-base font-extrabold text-[#f3efe4]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9da694]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: EARNED ROADMAP & HONEST RULES */}
      <section id="roadmap" className="vibe-cork-surface border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl">
            <span className="rounded bg-[#8ce619] px-2 py-0.5 font-mono text-[10px] font-black text-[#141711]">
              DISCIPLINED ROADMAP
            </span>
            <h2 className="mt-2 font-display text-3xl font-black text-[#f3efe4]">
              Each stage earns the next.
            </h2>
            <p className="mt-1.5 text-xs text-[#b7c0b0]">
              Instead of launching bloated hype, every milestone is gated on real human behavior.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {ROADMAP_STAGES.map((r) => (
              <div
                key={r.stage}
                className="rounded-xl border-2 border-[#f3eedc]/15 bg-[#111510] p-4 space-y-2.5 vibe-stamp-shadow"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-black text-[#facc15]">{r.stage}</span>
                  <span className="rounded border border-[#8ce619]/30 bg-[#8ce619]/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#8ce619]">
                    {r.badge}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#f3efe4]">{r.what}</p>
                <p className="border-t border-white/10 pt-2 font-mono text-[10px] text-[#9da694]">
                  Gate: {r.gate}
                </p>
              </div>
            ))}
          </div>

          {/* Safety, Business Model & 18+ Rules */}
          <div id="safety" className="vibe-paper-note rounded-2xl p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-3 text-xs">
              <div>
                <h3 className="font-mono text-xs font-black uppercase text-[#141711]">
                  Free for Builders
                </h3>
                <p className="mt-1.5 text-neutral-800">
                  VibeRoom is free to join and enter weekly hackathons. Future revenue experiments (sponsored tool challenges or optional power extras) never lock out solo builders.
                </p>
              </div>
              <div>
                <h3 className="font-mono text-xs font-black uppercase text-[#141711]">
                  Coins &amp; Sandboxed Games
                </h3>
                <p className="mt-1.5 text-neutral-800">
                  Coins and streaks unlock frames and spotlight only — zero purchases, zero cash-out, zero entry fees. Uploaded arcade games run isolated in sandboxes.
                </p>
              </div>
              <div>
                <h3 className="font-mono text-xs font-black uppercase text-[#141711]">
                  Adults 18+ &amp; Ownership
                </h3>
                <p className="mt-1.5 text-neutral-800">
                  Planned for adults 18+ with strict block/report/moderation controls. Builders keep 100% ownership of every project, prompt, and game.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="rounded-2xl border-2 border-[#8ce619]/40 bg-[#121610] p-8 text-center vibe-stamp-lime">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#8ce619]">
              <Lock className="h-3.5 w-3.5" />
              GIVE 2 REVIEWS · GET REAL FEEDBACK TODAY
            </div>
            <h2 className="mt-2 font-display text-3xl font-black text-white">
              Ready to show what you built this weekend?
            </h2>
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="vibe-yellow-grad inline-flex items-center gap-2 rounded-xl border-2 border-[#141711] px-7 py-3.5 text-sm font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
              >
                Sign In with Email &amp; Enter
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
