import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Check,
  Crown,
  ExternalLink,
  Flame,
  Gamepad2,
  Layers,
  MessageSquare,
  Plus,
  Rocket,
  TrendingUp,
} from 'lucide-react';
import { sanitizePlainText, validatePreviewUrl } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import {
  computeKarmaTier,
  getKarmaLeaderboard,
  getTopSpotlightEntry,
  mutateNetworkState,
  useNetworkState,
} from '../lib/socialStore.js';
import type { PostCategory, UserBuild } from '../lib/demoData.js';

export function DashboardPage() {
  const { profile } = useAuth();
  const net = useNetworkState();

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState<PostCategory>('SaaS');
  const [builtWith, setBuiltWith] = useState(profile?.primary_tools?.[0] ?? 'Claude Code');
  const [liveUrl, setLiveUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [pinNow, setPinNow] = useState(true);

  const myHandle = profile?.username ?? '';
  const leaderboard = getKarmaLeaderboard(net);
  const myRow = leaderboard.find((r) => r.user.username === myHandle);
  const myUser = myHandle ? net.users[myHandle] : undefined;
  const myKarma = myUser?.karma_score ?? 0;
  const myTier = myRow?.info ?? { ...computeKarmaTier(myKarma), rank: leaderboard.length + 1, spotlightChancePct: 100 };
  const progressPct = Math.min(100, Math.round(((myKarma % 50) / 50) * 100));

  const myBuilds = net.builds.filter((b) => b.username === myHandle);
  const topSpotlight = getTopSpotlightEntry(net);

  const liveCheck = liveUrl.trim() ? validatePreviewUrl(liveUrl) : { valid: true };
  const repoCheck = repoUrl.trim() ? validatePreviewUrl(repoUrl) : { valid: true };

  const handleCreateShowcaseApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !title.trim() || !summary.trim() || !liveCheck.valid || !repoCheck.valid) return;
    const newId = `app-${crypto.randomUUID()}`;
    const newApp: UserBuild = {
      id: newId,
      username: profile.username,
      title: sanitizePlainText(title),
      summary: sanitizePlainText(summary),
      category,
      version_tag: builtWith,
      live_url: liveCheck.normalizedUrl ?? null,
      repo_url: repoCheck.normalizedUrl ?? null,
      stack: [builtWith.toLowerCase(), category.toLowerCase()],
      created_at: new Date().toISOString(),
    };
    mutateNetworkState((prev) => ({
      ...prev,
      builds: [newApp, ...prev.builds],
      users: {
        ...prev.users,
        [profile.username]: {
          ...prev.users[profile.username]!,
          spotlight_build_id: pinNow ? newId : prev.users[profile.username]?.spotlight_build_id ?? newId,
        },
      },
    }));
    setTitle('');
    setSummary('');
    setLiveUrl('');
    setRepoUrl('');
  };

  const pinShowcaseApp = (buildId: string) => {
    if (!profile) return;
    mutateNetworkState((prev) => ({
      ...prev,
      users: {
        ...prev.users,
        [profile.username]: {
          ...prev.users[profile.username]!,
          spotlight_build_id: buildId,
        },
      },
    }));
  };

  return (
    <main className="vibe-cork-surface min-h-[calc(100vh-3rem)] px-4 py-7 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        {/* TOP SPOTLIGHT WINNER & KARMA HEADER */}
        <section className="vibe-paper-note rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded bg-[#141711] px-2.5 py-1 font-mono text-[10px] font-black text-[#facc15]">
                <Crown className="h-3.5 w-3.5" />
                SHOWCASE DASHBOARD &amp; VISIBILITY ENGINE
              </div>
              <h1 className="font-display text-3xl font-black text-[#141711] sm:text-4xl">
                Help others get feedback → Shine at Top of Homepage.
              </h1>
              <p className="text-xs leading-relaxed text-neutral-800 sm:text-sm">
                Every time you react, comment, roast an app, or playtest someone&apos;s game, your <strong>Karma Score &amp; Leaderboard Rank</strong> climb. Higher ranks unlock up to a <strong>4.0x Visibility Boost</strong> — and #1 on the board claims the Top-of-Homepage Spotlight!
              </p>
            </div>

            {profile && (
              <div className="w-full sm:w-80 rounded-2xl border-2 border-[#141711] bg-[#141711] p-4 text-[#f3efe4] space-y-2.5 vibe-stamp-lime">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="font-bold text-[#8ce619]">LEVEL {myTier.level} · {myTier.tierName.toUpperCase()}</span>
                  <span className="rounded bg-[#facc15] px-1.5 py-0.5 font-black text-[#141711]">
                    Rank #{myTier.rank}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <div className="text-2xl font-black text-white">{myKarma} Karma</div>
                  <div className="font-mono text-xs font-bold text-[#8ce619]">
                    {myTier.multiplier.toFixed(2)}x Boost · {myTier.spotlightChancePct}% Odds
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="vibe-accent-grad h-full transition-all" style={{ width: `${progressPct}%` }} />
                  </div>
                  <div className="flex justify-between font-mono text-[10px] text-[#9da694]">
                    <span>{progressPct}% to Level {myTier.level + 1}</span>
                    <span>Next tier: {myTier.nextLevelAt} pts</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Earn Karma Guide Strip */}
          <div className="grid gap-2.5 sm:grid-cols-4 text-xs">
            {[
              { icon: Flame, pts: '+10 KARMA', act: 'React on Homepage posts', to: '/' },
              { icon: MessageSquare, pts: '+25 KARMA', act: 'Review / Roast another app', to: '/' },
              { icon: Gamepad2, pts: '+20 KARMA', act: 'Playtest a user game', to: '/arcade' },
              { icon: TrendingUp, pts: '+40 KARMA', act: 'Check in at The Vibe Bar', to: '/vibe-bar' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.act}
                  to={item.to}
                  className="flex items-center gap-2.5 rounded-xl border-2 border-[#141711] bg-white px-3 py-2.5 transition hover:-translate-y-0.5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#8ce619] text-[#141711]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="font-mono text-[10px] font-black text-[#141711]">{item.pts}</div>
                    <div className="text-[11px] font-semibold text-neutral-700">{item.act}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ACTIVE TOP-OF-HOMEPAGE SPOTLIGHT WINNER PREVIEW */}
        {topSpotlight && (
          <section className="rounded-2xl border-2 border-[#facc15] bg-[#141812] p-5 flex flex-wrap items-center justify-between gap-4 vibe-stamp-yellow">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded bg-[#facc15] px-2 py-0.5 font-mono text-[10px] font-black text-[#141711]">
                <Crown className="h-3 w-3" /> CURRENT TOP-OF-HOMEPAGE WINNER
              </div>
              <h2 className="text-xl font-black text-white">
                {topSpotlight.build.title}{' '}
                <span className="text-sm font-semibold text-[#8ce619]">by @{topSpotlight.user.username}</span>
              </h2>
              <p className="text-xs text-[#c6cebf]">{topSpotlight.build.summary}</p>
            </div>
            <div className="flex items-center gap-2">
              {topSpotlight.build.live_url && (
                <a
                  href={topSpotlight.build.live_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="vibe-accent-grad inline-flex items-center gap-1 rounded-xl border-2 border-[#141711] px-4 py-2 text-xs font-black"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Try Winner App
                </a>
              )}
              <Link
                to="/"
                className="rounded-xl border border-white/15 bg-[#0b0d0a] px-3.5 py-2 text-xs font-bold text-white hover:border-[#facc15]"
              >
                See on Homepage →
              </Link>
            </div>
          </section>
        )}

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* LEFT: MY SHOWCASE APPS + PUBLISH FORM */}
          <section className="lg:col-span-6 space-y-5">
            <form
              onSubmit={handleCreateShowcaseApp}
              className="rounded-2xl border-2 border-[#8ce619]/35 bg-[#121610] p-6 space-y-3.5 vibe-stamp-shadow"
            >
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-lg font-black text-white">
                  <Rocket className="h-4 w-4 text-[#8ce619]" />
                  Showcase Your Application
                </h2>
                <span className="font-mono text-[10px] text-[#facc15]">DASHBOARD SLOT</span>
              </div>

              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Application Name"
                className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3.5 py-2.5 text-xs text-white focus:border-[#8ce619] focus:outline-none"
              />
              <textarea
                required
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="What does it do & what kind of feedback helps most?"
                className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3.5 py-2 text-xs text-white focus:border-[#8ce619] focus:outline-none"
              />

              <div className="grid gap-2.5 sm:grid-cols-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PostCategory)}
                  className="rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white"
                >
                  {['SaaS', 'AI Agents', 'UI / Design', 'DevTools', 'Games', 'Roast My App'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={builtWith}
                  onChange={(e) => setBuiltWith(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white"
                >
                  {['Claude Code', 'Antigravity', 'Cursor', 'Lovable', 'Bolt.new', 'Windsurf'].map((t) => (
                    <option key={t} value={t}>Built with {t}</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="Live App URL (https://...)"
                  className="rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white"
                />
                <input
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="GitHub Repo (optional)"
                  className="rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#c6cebf]">
                <input
                  type="checkbox"
                  checked={pinNow}
                  onChange={(e) => setPinNow(e.target.checked)}
                  className="accent-[#8ce619]"
                />
                Pin as my active Top-of-Homepage Spotlight candidate
              </label>

              {(!liveCheck.valid || !repoCheck.valid) && (
                <p className="text-xs text-[#ff6242]">URLs must start with https:// or http://localhost.</p>
              )}

              <button
                type="submit"
                className="vibe-yellow-grad flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#141711] py-2.5 text-xs font-black vibe-stamp-shadow"
              >
                <Plus className="h-4 w-4" />
                Save Showcase App to Dashboard
              </button>
            </form>

            {/* User's Saved Showcase Apps */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#9da694]">
                <Layers className="h-3.5 w-3.5 text-[#8ce619]" />
                Your Showcase Applications ({myBuilds.length})
              </h3>
              {myBuilds.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-[#121610] p-5 text-center text-xs text-[#9da694]">
                  Add your app above to enter the Top-of-Homepage Spotlight rotation!
                </div>
              ) : (
                myBuilds.map((b) => {
                  const isPinned = myUser?.spotlight_build_id === b.id;
                  return (
                    <div
                      key={b.id}
                      className={`rounded-xl border-2 p-4 space-y-2 ${
                        isPinned ? 'border-[#8ce619] bg-[#161e13]' : 'border-white/12 bg-[#121610]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-sm font-black text-white">{b.title}</div>
                        <button
                          type="button"
                          onClick={() => pinShowcaseApp(b.id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[10px] font-black ${
                            isPinned ? 'bg-[#8ce619] text-[#141711]' : 'border border-white/15 text-zinc-300'
                          }`}
                        >
                          {isPinned && <Check className="h-3 w-3" />}
                          {isPinned ? 'Pinned Candidate' : 'Pin for Spotlight'}
                        </button>
                      </div>
                      <p className="text-xs text-[#c6cebf]">{b.summary}</p>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* RIGHT: REAL USER KARMA LEADERBOARD */}
          <section className="lg:col-span-6 rounded-2xl border-2 border-white/15 bg-[#121610] p-6 space-y-4 vibe-stamp-shadow">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="flex items-center gap-2 font-display text-lg font-black text-white">
                <Award className="h-4 w-4 text-[#facc15]" />
                Community Karma Leaderboard
              </h2>
              <span className="font-mono text-[10px] text-[#8ce619]">
                {leaderboard.length} REAL BUILDER{leaderboard.length === 1 ? '' : 'S'}
              </span>
            </div>

            {leaderboard.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#9da694]">
                No builders signed up yet. Complete onboarding to claim Rank #1!
              </div>
            ) : (
              <div className="space-y-2.5">
                {leaderboard.map((row) => {
                  const isMe = row.user.username === myHandle;
                  return (
                    <div
                      key={row.user.username}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${
                        isMe
                          ? 'border-[#8ce619]/60 bg-[#182114]'
                          : 'border-white/10 bg-[#0b0d0a]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-lg font-mono text-xs font-black ${
                            row.info.rank === 1
                              ? 'bg-[#facc15] text-[#141711]'
                              : 'bg-white/10 text-white'
                          }`}
                        >
                          #{row.info.rank}
                        </span>
                        <div>
                          <Link
                            to={`/u/${row.user.username}`}
                            className="text-xs font-black text-white hover:text-[#8ce619]"
                          >
                            {row.user.display_name} (@{row.user.username})
                          </Link>
                          <div className="font-mono text-[10px] text-[#9da694]">
                            Lv {row.info.level} · {row.info.tierName} ·{' '}
                            {row.showcaseBuild ? `App: ${row.showcaseBuild.title}` : 'No app pinned yet'}
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <div className="text-xs font-black text-[#8ce619]">{row.info.karma} Karma</div>
                        <div className="text-[10px] text-[#facc15]">
                          {row.info.multiplier.toFixed(2)}x · {row.info.spotlightChancePct}% Top-Home
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
