import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Coins,
  Copy,
  ExternalLink,
  Flame,
  Gamepad2,
  GitFork,
  Maximize2,
  Play,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { sanitizePlainText, validatePreviewUrl } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { awardCommunityKarma, mutateNetworkState, useNetworkState } from '../lib/socialStore.js';
import type { ArcadeEngineKind, ArcadeGame } from '../lib/demoData.js';
import { ArcadeGamePoster, ArcadeMiniGamePlayer } from '../components/ArcadeMiniGamePlayer.js';

interface ArcadePageProps {
  onAwardXp: (xp: number) => void;
}

export function ArcadePage({ onAwardXp }: ArcadePageProps) {
  const { profile } = useAuth();
  const net = useNetworkState();

  const [tab, setTab] = useState<'arcade' | 'daily' | 'squads'>('arcade');
  const [activeGame, setActiveGame] = useState<ArcadeGame>(net.arcadeGames[0]!);
  const [gameSearch, setGameSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'Made with AI' | 'Classic' | 'Fan / Retro'>('ALL');
  const [genreFilter, setGenreFilter] = useState<string>('ALL');
  const [fullscreenSignal, setFullscreenSignal] = useState(0);
  const stageRef = useRef<HTMLElement | null>(null);

  // Post a User Game Drawer (defaults to live deployed URL)
  const [postGameOpen, setPostGameOpen] = useState(false);
  const [newGameMode, setNewGameMode] = useState<'engine' | 'embed'>('embed');
  const [newTitle, setNewTitle] = useState('');
  const [newTagline, setNewTagline] = useState('');
  const [newHowToPlay, setNewHowToPlay] = useState('');
  const [newBuiltWith, setNewBuiltWith] = useState(profile?.primary_tools?.[0] ?? 'Claude Code');
  const [newEngine, setNewEngine] = useState<ArcadeEngineKind>('bug_whack');
  const [newEmbedUrl, setNewEmbedUrl] = useState('');

  // Remix Drawer
  const [remixSource, setRemixSource] = useState<ArcadeGame | null>(null);
  const [remixTitle, setRemixTitle] = useState('');
  const [remixTagline, setRemixTagline] = useState('');
  const [remixTool, setRemixTool] = useState('Claude Code');
  const [challengeCopiedId, setChallengeCopiedId] = useState<string | null>(null);

  // Squads of 5
  const [squadName, setSquadName] = useState('');
  const [squadGoal, setSquadGoal] = useState('');
  const [squadChatDrafts, setSquadChatDrafts] = useState<Record<string, string>>({});

  const myHandle = profile?.username ?? '';
  const myUser = myHandle ? net.users[myHandle] : undefined;
  const dailyGame = net.arcadeGames.find((g) => g.is_daily_drop) ?? net.arcadeGames[0]!;
  const dailyScores = net.dailyDropScores[dailyGame.id] ?? [];

  const communityGames = net.arcadeGames.filter((g) => !g.is_house_game);
  const starterGames = net.arcadeGames.filter((g) => g.is_house_game);

  const genres = useMemo(() => {
    const set = new Set<string>();
    starterGames.forEach((g) => {
      if (g.genre_badge) set.add(g.genre_badge);
    });
    return ['ALL', ...Array.from(set)];
  }, [starterGames]);

  const filteredCatalogGames = useMemo(() => {
    const q = gameSearch.trim().toLowerCase();
    return starterGames.filter((g) => {
      if (categoryFilter !== 'ALL' && g.category_tag !== categoryFilter) return false;
      if (genreFilter !== 'ALL' && g.genre_badge !== genreFilter) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q) ||
        g.maker_display_name.toLowerCase().includes(q) ||
        (g.genre_badge ?? '').toLowerCase().includes(q) ||
        (g.release_year ?? '').includes(q)
      );
    });
  }, [starterGames, categoryFilter, genreFilter, gameSearch]);

  const launchGameInStage = (g: ArcadeGame, goFullscreen = false) => {
    setActiveGame(g);
    if (goFullscreen) {
      setFullscreenSignal((s) => s + 1);
    } else {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const TILT_CLASSES = [
    'vibe-tilt-card tilt-n1 vibe-zine-cut',
    'vibe-tilt-card tilt-p05 vibe-zine-cut-alt',
    'vibe-tilt-card tilt-n05 vibe-zine-cut',
    'vibe-tilt-card tilt-p1 vibe-zine-cut-alt',
  ] as const;

  const embedUrlCheck = newGameMode === 'embed' && newEmbedUrl.trim()
    ? validatePreviewUrl(newEmbedUrl)
    : { valid: true };

  const handleFinishScore = (gameId: string, finalScore: number) => {
    if (!myHandle) return;
    mutateNetworkState((prev) => {
      const updatedGames = prev.arcadeGames.map((g) => {
        if (g.id !== gameId) return g;
        const beat = finalScore > g.high_score;
        return {
          ...g,
          plays: g.plays + 1,
          high_score: beat ? finalScore : g.high_score,
          high_scorer: beat ? myHandle : g.high_scorer,
        };
      });

      const currDaily = prev.dailyDropScores[gameId] ?? [];
      const nextDaily =
        gameId === dailyGame.id
          ? [
            { username: myHandle, score: finalScore, playedAt: new Date().toISOString() },
            ...currDaily.filter((s) => s.username !== myHandle || finalScore > s.score),
          ]
            .sort((a, b) => b.score - a.score)
            .slice(0, 10)
          : currDaily;

      return {
        ...prev,
        arcadeGames: updatedGames,
        dailyDropScores: {
          ...prev.dailyDropScores,
          [gameId]: nextDaily,
        },
      };
    });
    awardCommunityKarma(myHandle, 20, 'games_played', 15);
    onAwardXp(15);
  };

  const handlePostUserGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !newTitle.trim() || !newTagline.trim() || !embedUrlCheck.valid) return;
    const posted: ArcadeGame = {
      id: `user-game-${crypto.randomUUID()}`,
      slug: `game-${Date.now()}`,
      title: sanitizePlainText(newTitle),
      tagline: sanitizePlainText(newTagline),
      how_to_play: sanitizePlainText(newHowToPlay) || undefined,
      embed_url: newGameMode === 'embed' ? embedUrlCheck.normalizedUrl ?? null : null,
      is_house_game: false,
      maker_username: profile.username,
      maker_display_name: profile.display_name,
      built_with: sanitizePlainText(newBuiltWith) || 'Claude Code',
      engine: newEngine,
      remixed_from: null,
      plays: 0,
      high_score: 0,
      high_scorer: '—',
      sandbox_origin:
        newGameMode === 'embed' && embedUrlCheck.normalizedUrl
          ? embedUrlCheck.normalizedUrl
          : `https://arcade-sandbox.viberoom.dev/${Date.now()}`,
    };
    mutateNetworkState((prev) => ({
      ...prev,
      arcadeGames: [posted, ...prev.arcadeGames],
    }));
    awardCommunityKarma(profile.username, 30, undefined, 25);
    onAwardXp(25);
    setActiveGame(posted);
    setPostGameOpen(false);
    setNewTitle('');
    setNewTagline('');
    setNewHowToPlay('');
    setNewEmbedUrl('');
  };

  const handleCreateRemix = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !remixSource || !remixTitle.trim()) return;
    const remixed: ArcadeGame = {
      id: `game-remix-${crypto.randomUUID()}`,
      slug: `remix-${Date.now()}`,
      title: sanitizePlainText(remixTitle),
      tagline: sanitizePlainText(remixTagline) || `Fresh remix of ${remixSource.title}`,
      how_to_play: remixSource.how_to_play,
      is_house_game: false,
      maker_username: profile.username,
      maker_display_name: profile.display_name,
      built_with: remixTool,
      engine: remixSource.engine,
      remixed_from: {
        title: remixSource.title,
        maker_username: remixSource.maker_username,
      },
      plays: 0,
      high_score: 0,
      high_scorer: '—',
      sandbox_origin: `https://arcade-sandbox.viberoom.dev/remix-${Date.now()}`,
    };
    mutateNetworkState((prev) => ({
      ...prev,
      arcadeGames: [remixed, ...prev.arcadeGames],
    }));
    awardCommunityKarma(profile.username, 30, undefined, 25);
    onAwardXp(25);
    setActiveGame(remixed);
    setRemixSource(null);
    setRemixTitle('');
    setRemixTagline('');
  };

  const copyChallengeCard = (game: ArcadeGame) => {
    const msg = `Beat my score (${game.high_score}) on "${game.title}" in VibeRoom Arcade! ${window.location.origin}/arcade`;
    navigator.clipboard?.writeText(msg);
    setChallengeCopiedId(game.id);
    window.setTimeout(() => setChallengeCopiedId(null), 1800);
  };

  const toggleJoinSquad = (squadId: string) => {
    if (!myHandle) return;
    mutateNetworkState((prev) => ({
      ...prev,
      squads: prev.squads.map((sq) => {
        if (sq.id !== squadId) return sq;
        const inSquad = sq.members.includes(myHandle);
        if (!inSquad && sq.members.length >= 5) return sq;
        return {
          ...sq,
          members: inSquad ? sq.members.filter((m) => m !== myHandle) : [...sq.members, myHandle],
        };
      }),
    }));
  };

  const handleCreateSquad = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myHandle || !squadName.trim() || !squadGoal.trim()) return;
    mutateNetworkState((prev) => ({
      ...prev,
      squads: [
        {
          id: `squad-${crypto.randomUUID()}`,
          name: sanitizePlainText(squadName),
          weekly_goal: sanitizePlainText(squadGoal),
          streak_days: 1,
          members: [myHandle],
          messages: [],
        },
        ...prev.squads,
      ],
    }));
    setSquadName('');
    setSquadGoal('');
  };

  const sendSquadMsg = (squadId: string) => {
    const body = squadChatDrafts[squadId]?.trim();
    if (!body || !myHandle) return;
    mutateNetworkState((prev) => ({
      ...prev,
      squads: prev.squads.map((sq) =>
        sq.id === squadId
          ? {
            ...sq,
            messages: [
              ...sq.messages,
              {
                id: crypto.randomUUID(),
                author_username: myHandle,
                body: sanitizePlainText(body),
                created_at: new Date().toISOString(),
              },
            ],
          }
          : sq
      ),
    }));
    setSquadChatDrafts((p) => ({ ...p, [squadId]: '' }));
  };

  const displayGame = tab === 'daily' ? dailyGame : activeGame;

  return (
    <main className="vibe-kraft-board min-h-[calc(100vh-3rem)] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold">
              <span className="rounded bg-[#8ce619] px-2 py-0.5 text-[#141711]">
                APP LAB &amp; SANDBOXES · {communityGames.length} COMMUNITY BUILDS + {starterGames.length} STARTERS
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-white/15 bg-[#121610] px-2 py-0.5 text-[#c6cebf]">
                <ShieldCheck className="h-3 w-3 text-[#8ce619]" />
                Sandboxed · Test Interactive Apps to Earn +20 Spotlight Karma
              </span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-black text-white">
              Test Community Web Apps, Post Sandboxes &amp; Join Squads
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPostGameOpen(true)}
              className="vibe-yellow-grad inline-flex items-center gap-1.5 rounded-xl border-2 border-[#141711] px-4 py-2 text-xs font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
            >
              <Plus className="h-4 w-4" />
              Post Interactive App
            </button>
            <div className="rounded-xl border-2 border-[#facc15]/40 bg-[#121610] px-3.5 py-2 font-mono text-xs vibe-stamp-shadow">
              <span className="inline-flex items-center gap-1.5 font-black text-[#facc15]">
                <Coins className="h-4 w-4" />
                {myUser?.vibe_coins ?? 50}
              </span>
              <span className="mx-2 text-zinc-600">|</span>
              <span className="inline-flex items-center gap-1 text-[#8ce619]">
                <Flame className="h-3.5 w-3.5" />
                {myUser?.karma_score ?? 0} Karma
              </span>
            </div>
          </div>
        </header>

        {/* Sub-Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'arcade', label: `All Sandboxes (${net.arcadeGames.length})`, icon: Gamepad2 },
              { id: 'daily', label: 'Today’s Daily Drop', icon: Trophy },
              { id: 'squads', label: `Squads of 5 (${net.squads.length})`, icon: Users },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-black transition ${tab === t.id
                  ? 'border-[#141711] bg-[#facc15] text-[#141711] vibe-stamp-shadow'
                  : 'border-white/15 bg-[#121610] text-zinc-300 hover:border-[#8ce619]/60'
                  }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* PLAYABLE CABINET — FULL-WIDTH THEATER STAGE */}
        {tab !== 'squads' && (
          <section ref={stageRef} className="space-y-5 scroll-mt-6">
            <div className="space-y-3">
              <ArcadeMiniGamePlayer
                engine={displayGame.engine}
                title={displayGame.title}
                tagline={displayGame.tagline}
                howToPlay={displayGame.how_to_play}
                embedUrl={displayGame.embed_url}
                playableShUrl={displayGame.playable_sh_url}
                thumbnailUrl={displayGame.thumbnail_url}
                externalLaunchOnly={displayGame.external_launch_only}
                genreBadge={displayGame.genre_badge}
                releaseYear={displayGame.release_year}
                fullscreenSignal={fullscreenSignal}
                onFinishScore={(sc) => handleFinishScore(displayGame.id, sc)}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9da694]">
                <span>
                  Maker:{' '}
                  <strong className="text-white">{displayGame.maker_display_name}</strong>{' '}
                  <span className="text-[#8ce619]">(@{displayGame.maker_username})</span>
                  {displayGame.release_year ? ` · ${displayGame.release_year}` : ''}
                </span>
                <div className="flex items-center gap-2">
                  {displayGame.playable_sh_url && (
                    <a
                      href={displayGame.playable_sh_url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#121610] px-2.5 py-1 text-[11px] font-bold text-[#8ce619] hover:border-[#8ce619]"
                    >
                      playable.sh <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setRemixSource(displayGame)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#121610] px-2.5 py-1 text-[11px] font-bold text-[#facc15] hover:border-[#facc15]"
                  >
                    <GitFork className="h-3 w-3" />
                    Remix &amp; Credit
                  </button>
                </div>
              </div>
            </div>

            <aside className="vibe-paper-note vibe-tape-strip vibe-tilt-card tilt-n05 vibe-zine-cut p-5 grid gap-4 md:grid-cols-12 items-center">
              <div className="md:col-span-6 space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px] font-black uppercase text-neutral-700">
                  <span>{tab === 'daily' ? 'DAILY DROP · +20 KARMA' : 'GAME INFO & LEADERBOARD'}</span>
                  <span className="rounded bg-[#141711] px-2 py-0.5 text-[#8ce619]">
                    {displayGame.built_with}
                  </span>
                </div>
                <h2 className="text-xl font-black text-[#141711]">{displayGame.title}</h2>
                <p className="text-xs text-neutral-800">{displayGame.tagline}</p>

                {displayGame.remixed_from && (
                  <div className="rounded-lg border border-[#141711]/30 bg-white/70 px-3 py-1.5 text-[11px] font-semibold">
                    Remixed from <strong>{displayGame.remixed_from.title}</strong> by @{displayGame.remixed_from.maker_username}
                  </div>
                )}
              </div>

              <div className="md:col-span-6 space-y-3">
                <div className="rounded-xl border-2 border-[#141711] bg-[#141711] p-3 text-xs text-[#f3efe4] space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#facc15]">
                  <span>HIGH SCORE BOARD</span>
                  <span>+20 KARMA · +15 COINS</span>
                </div>
                {displayGame.high_score > 0 ? (
                  <div className="flex items-center justify-between">
                    <span>Best: @{displayGame.high_scorer}</span>
                    <span className="font-mono font-bold text-[#8ce619]">{displayGame.high_score} pts</span>
                  </div>
                ) : (
                  <div className="text-zinc-400">No scores recorded yet — set the #1 record!</div>
                )}
                {dailyScores.length > 0 && tab === 'daily' && (
                  <div className="border-t border-white/10 pt-2 space-y-1">
                    {dailyScores.map((entry, idx) => (
                      <div key={entry.username} className="flex items-center justify-between">
                        <span>#{idx + 1} @{entry.username}</span>
                        <span className="font-mono font-bold text-[#8ce619]">{entry.score} pts</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

                <button
                  type="button"
                  onClick={() => copyChallengeCard(displayGame)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#141711] bg-[#facc15] py-2.5 text-xs font-black text-[#141711] hover:bg-[#8ce619]"
                >
                  {challengeCopiedId === displayGame.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {challengeCopiedId === displayGame.id ? 'Challenge Card Copied!' : 'Challenge a Friend'}
                </button>
              </div>
            </aside>
          </section>
        )}

        {/* USER-POSTED GAMES + STARTERS */}
        {tab === 'arcade' && (
          <div className="space-y-8">
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-black text-white">
                  User-Posted Games ({communityGames.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setPostGameOpen(true)}
                  className="font-mono text-xs font-bold text-[#facc15] hover:underline"
                >
                  + Post Your Game
                </button>
              </div>

              {communityGames.length === 0 ? (
                <div className="vibe-paper-note rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-mono text-[10px] font-black uppercase text-neutral-700">
                      NO USER GAMES POSTED YET
                    </div>
                    <h3 className="text-base font-black text-[#141711]">
                      Built a vibe-coded game? Post its live URL or configure a cabinet!
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPostGameOpen(true)}
                    className="rounded-xl border-2 border-[#141711] bg-[#8ce619] px-5 py-2 text-xs font-black text-[#141711] vibe-stamp-shadow"
                  >
                    + Post First Community Game
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {communityGames.map((g) => (
                    <div
                      key={g.id}
                      className={`rounded-xl border-2 p-4 flex flex-col justify-between gap-3 ${activeGame.id === g.id ? 'border-[#8ce619] bg-[#161e13] vibe-stamp-lime' : 'border-white/15 bg-[#121610] vibe-stamp-shadow'
                        }`}
                    >
                      <div className="space-y-2">
                        <ArcadeGamePoster engine={g.engine} title={g.title} />
                        <div className="flex items-center justify-between font-mono text-[10px]">
                          <span className="rounded bg-[#facc15] px-1.5 py-0.5 font-black text-[#141711]">
                            USER GAME
                          </span>
                          <span className="text-[#8ce619]">{g.built_with}</span>
                        </div>
                        <h3 className="text-base font-black text-white">{g.title}</h3>
                        <p className="text-xs text-[#9da694]">{g.tagline}</p>
                      </div>
                      <div className="flex items-center justify-between border-t border-white/10 pt-3">
                        <Link to={`/u/${g.maker_username}`} className="text-[11px] text-zinc-400 hover:text-[#8ce619]">
                          by @{g.maker_username} · {g.plays} plays
                        </Link>
                        <button
                          type="button"
                          onClick={() => setActiveGame(g)}
                          className="vibe-accent-grad inline-flex items-center gap-1 rounded-lg border border-[#141711] px-3 py-1 text-[11px] font-black"
                        >
                          <Play className="h-3 w-3" /> Play
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-black text-white">
                    Playable Browser &amp; AI Games ({filteredCatalogGames.length} / {starterGames.length})
                  </h2>
                  <p className="text-xs text-[#9da694]">
                    Curated directory inspired by{' '}
                    <a
                      href="https://playable.sh/"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-[#8ce619] underline"
                    >
                      playable.sh
                    </a>{' '}
                    — tap any card to play right here or open direct.
                  </p>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#9da694]" />
                  <input
                    type="search"
                    value={gameSearch}
                    onChange={(e) => setGameSearch(e.target.value)}
                    placeholder={`Search ${starterGames.length} games, makers, genres...`}
                    className="w-full rounded-xl border-2 border-white/15 bg-[#0b0d0a] py-2 pl-8 pr-3 text-xs text-white placeholder-[#7c8773] focus:border-[#8ce619] focus:outline-none"
                  />
                </div>
              </div>

              {/* Category + Genre Filter Strip */}
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'ALL', label: `All (${starterGames.length})` },
                      { id: 'Made with AI', label: 'Made with AI' },
                      { id: 'Classic', label: 'Classic Browser' },
                      { id: 'Fan / Retro', label: 'Fan / Retro' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryFilter(cat.id)}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] font-black transition ${
                        categoryFilter === cat.id
                          ? 'border-[#141711] bg-[#facc15] text-[#141711] -rotate-1'
                          : 'border-white/12 bg-[#121610] text-zinc-300 hover:border-[#8ce619]/60'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {genres.map((gen) => (
                    <button
                      key={gen}
                      type="button"
                      onClick={() => setGenreFilter(gen)}
                      className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                        genreFilter === gen
                          ? 'border-[#8ce619] bg-[#8ce619]/20 text-[#8ce619]'
                          : 'border-white/10 bg-[#0b0d0a] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {gen}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCatalogGames.map((g, idx) => (
                  <div
                    key={g.id}
                    className={`border-2 p-4 flex flex-col justify-between gap-3 ${TILT_CLASSES[idx % TILT_CLASSES.length]} ${
                      activeGame.id === g.id
                        ? 'border-[#8ce619] bg-[#161e13] vibe-stamp-lime'
                        : 'border-white/12 bg-[#121610] vibe-stamp-shadow'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => launchGameInStage(g)}
                        className="block w-full text-left focus:outline-none"
                      >
                        <ArcadeGamePoster
                          engine={g.engine}
                          title={g.title}
                          genreBadge={g.genre_badge}
                          thumbnailUrl={g.thumbnail_url}
                          releaseYear={g.release_year}
                        />
                      </button>

                      <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[#8ce619]">
                          {g.category_tag ?? g.built_with}
                        </span>
                        {g.is_daily_drop ? (
                          <span className="rotate-1 rounded bg-[#facc15] px-1.5 py-0.5 font-black text-[#141711]">
                            DAILY DROP
                          </span>
                        ) : (
                          <span className="rounded border border-[#8ce619]/30 px-1.5 py-0.5 text-[9px] text-[#8ce619]">
                            {g.external_launch_only ? 'DIRECT + PLAYABLE.SH' : 'IN-APP LIVE'}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-base font-black text-white leading-snug">{g.title}</h3>
                        <p className="mt-1 line-clamp-2 text-xs text-[#9da694]">{g.tagline}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                      <span className="truncate font-mono text-[10px] text-zinc-400">
                        {g.maker_display_name}
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {g.embed_url && (
                          <a
                            href={g.embed_url}
                            target="_blank"
                            rel="noreferrer noopener"
                            title="Open game directly in new tab"
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#0b0d0a] px-2 py-1 font-mono text-[10px] font-bold text-[#f3efe4] hover:border-[#facc15] hover:text-[#facc15]"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => launchGameInStage(g, true)}
                          title="Launch Fullscreen"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#0b0d0a] px-2 py-1 font-mono text-[10px] font-bold text-[#8ce619] hover:border-[#8ce619]"
                        >
                          <Maximize2 className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => launchGameInStage(g)}
                          className="vibe-accent-grad inline-flex items-center gap-1 rounded-lg border border-[#141711] px-3 py-1 text-[11px] font-black"
                        >
                          <Play className="h-3 w-3" /> Play
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* SQUADS OF 5 TAB (USER-ONLY) */}
        {tab === 'squads' && (
          <section className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 space-y-4">
              {net.squads.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-white/15 bg-[#121610] p-10 text-center text-sm text-[#9da694]">
                  No Squads created yet! Start the first 5-builder squad on the right.
                </div>
              ) : (
                net.squads.map((sq) => {
                  const amMember = Boolean(myHandle && sq.members.includes(myHandle));
                  const full = sq.members.length >= 5;
                  return (
                    <div key={sq.id} className="rounded-2xl border-2 border-white/15 bg-[#121610] p-5 space-y-4 vibe-stamp-shadow">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 font-mono text-[10px]">
                            <span className="rounded bg-[#8ce619] px-2 py-0.5 font-black text-[#141711]">
                              {sq.members.length} / 5 BUILDERS
                            </span>
                            <span className="text-[#facc15]">🔥 {sq.streak_days}d streak</span>
                          </div>
                          <h3 className="mt-1.5 text-lg font-black text-white">{sq.name}</h3>
                          <p className="text-xs text-[#c6cebf]">Weekly goal: {sq.weekly_goal}</p>
                        </div>
                        <button
                          type="button"
                          disabled={!amMember && full}
                          onClick={() => toggleJoinSquad(sq.id)}
                          className={`rounded-xl border-2 border-[#141711] px-4 py-1.5 text-xs font-black ${amMember ? 'bg-white/10 text-white' : 'vibe-yellow-grad disabled:opacity-40'
                            }`}
                        >
                          {amMember ? 'Leave Squad' : full ? 'Squad Full (5/5)' : 'Join Squad'}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {sq.members.map((m) => (
                          <Link key={m} to={`/u/${m}`} className="rounded-full border border-white/15 bg-[#0b0d0a] px-2.5 py-0.5 font-mono text-[11px] text-[#8ce619]">
                            @{m}
                          </Link>
                        ))}
                      </div>
                      <div className="rounded-xl border border-white/10 bg-[#0b0d0a] p-3 space-y-2">
                        <div className="max-h-40 overflow-y-auto space-y-1.5 text-xs">
                          {sq.messages.map((m) => (
                            <div key={m.id}>
                              <strong className="text-[#8ce619]">@{m.author_username}: </strong>
                              <span className="text-[#f3efe4]">{m.body}</span>
                            </div>
                          ))}
                          {sq.messages.length === 0 && <div className="text-zinc-500">No squad messages yet.</div>}
                        </div>
                        {amMember && (
                          <div className="flex gap-2 pt-1">
                            <input
                              value={squadChatDrafts[sq.id] ?? ''}
                              onChange={(e) => setSquadChatDrafts((p) => ({ ...p, [sq.id]: e.target.value }))}
                              onKeyDown={(e) => { if (e.key === 'Enter') sendSquadMsg(sq.id); }}
                              placeholder="Message your 5-person squad..."
                              className="flex-1 rounded-lg border border-white/15 bg-[#121610] px-3 py-1.5 text-xs text-white"
                            />
                            <button type="button" onClick={() => sendSquadMsg(sq.id)} className="vibe-accent-grad rounded-lg px-3 py-1.5 text-xs font-black">
                              <Send className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleCreateSquad} className="lg:col-span-4 vibe-paper-note rounded-2xl p-5 space-y-3">
              <div className="font-mono text-[10px] font-black uppercase text-neutral-700">START A SQUAD OF 5</div>
              <h3 className="text-lg font-black text-[#141711]">Share a Streak &amp; Ship Weekly</h3>
              <input
                required
                value={squadName}
                onChange={(e) => setSquadName(e.target.value)}
                placeholder="Squad name"
                className="w-full rounded-lg border-2 border-[#141711] bg-white px-3 py-2 text-xs text-[#141711]"
              />
              <textarea
                required
                rows={2}
                value={squadGoal}
                onChange={(e) => setSquadGoal(e.target.value)}
                placeholder="Weekly ship goal"
                className="w-full rounded-lg border-2 border-[#141711] bg-white px-3 py-2 text-xs text-[#141711]"
              />
              <button type="submit" className="w-full rounded-xl border-2 border-[#141711] bg-[#141711] py-2.5 text-xs font-black text-[#8ce619]">
                Create Squad
              </button>
            </form>
          </section>
        )}
      </div>

      {/* SLIDE-OVER: POST YOUR GAME */}
      {postGameOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
          <form
            onSubmit={handlePostUserGame}
            className="h-full w-full max-w-md border-l-2 border-[#f3eedc]/15 bg-[#0b0d0a] p-6 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-base font-black text-white">Post a Game to VibeRoom Arcade</h3>
                <button type="button" onClick={() => setPostGameOpen(false)} className="text-zinc-400 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewGameMode('engine')}
                  className={`rounded-xl border-2 py-2 text-xs font-black ${newGameMode === 'engine' ? 'border-[#8ce619] bg-[#8ce619] text-[#141711]' : 'border-white/15 text-zinc-300'
                    }`}
                >
                  Arcade Cabinet Mode
                </button>
                <button
                  type="button"
                  onClick={() => setNewGameMode('embed')}
                  className={`rounded-xl border-2 py-2 text-xs font-black ${newGameMode === 'embed' ? 'border-[#facc15] bg-[#facc15] text-[#141711]' : 'border-white/15 text-zinc-300'
                    }`}
                >
                  Embed My Live URL
                </button>
              </div>

              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Game Title"
                className="w-full rounded-xl border border-white/15 bg-[#121610] px-3 py-2 text-xs text-white"
              />
              <textarea
                required
                rows={2}
                value={newTagline}
                onChange={(e) => setNewTagline(e.target.value)}
                placeholder="Short pitch — why is it fun?"
                className="w-full rounded-xl border border-white/15 bg-[#121610] px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={2}
                value={newHowToPlay}
                onChange={(e) => setNewHowToPlay(e.target.value)}
                placeholder="How to Play / Controls (shown before Start)"
                className="w-full rounded-xl border border-white/15 bg-[#121610] px-3 py-2 text-xs text-white"
              />

              {newGameMode === 'embed' ? (
                <div className="space-y-1">
                  <input
                    required
                    value={newEmbedUrl}
                    onChange={(e) => setNewEmbedUrl(e.target.value)}
                    placeholder="HTTPS URL of your HTML5 game (runs sandboxed)"
                    className="w-full rounded-xl border border-white/15 bg-[#121610] px-3 py-2 text-xs text-white"
                  />
                  {!embedUrlCheck.valid && <p className="text-xs text-[#ff6242]">{embedUrlCheck.reason}</p>}
                </div>
              ) : (
                <label className="block text-[11px] font-mono uppercase text-[#9da694]">
                  Base Playable Engine
                  <select
                    value={newEngine}
                    onChange={(e) => setNewEngine(e.target.value as ArcadeEngineKind)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#121610] px-3 py-2 text-xs text-white"
                  >
                    <option value="bug_whack">Bug Squash Arena</option>
                    <option value="regex_racer">Commit Brick Breaker</option>
                    <option value="memory_stack">Neon Snake.env</option>
                    <option value="timing_snap">Flappy Deploy 502</option>
                    <option value="vibe_trivia">Neon 2048 Merge</option>
                  </select>
                </label>
              )}

              <input
                value={newBuiltWith}
                onChange={(e) => setNewBuiltWith(e.target.value)}
                placeholder="Built with (Claude Code, Cursor, Lovable...)"
                className="w-full rounded-xl border border-white/15 bg-[#121610] px-3 py-2 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="vibe-yellow-grad mt-4 w-full rounded-xl border-2 border-[#141711] py-2.5 text-xs font-black vibe-stamp-shadow"
            >
              Publish Game (+30 Karma &amp; +25 Coins)
            </button>
          </form>
        </div>
      )}

      {/* Remix Slide-Over */}
      {remixSource && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
          <form
            onSubmit={handleCreateRemix}
            className="h-full w-full max-w-md border-l border-white/10 bg-[#0b0d0a] p-6 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-base font-black text-white">Remix &quot;{remixSource.title}&quot;</h3>
                <button type="button" onClick={() => setRemixSource(null)} className="text-zinc-400 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="rounded-lg border border-[#facc15]/35 bg-[#facc15]/10 p-3 text-xs text-[#facc15]">
                Original maker <strong>@{remixSource.maker_username}</strong> stays credited on your remix (+30 Karma).
              </p>
              <input
                required
                value={remixTitle}
                onChange={(e) => setRemixTitle(e.target.value)}
                placeholder="Your Remix Title"
                className="w-full rounded-xl border border-white/15 bg-[#121610] px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={2}
                value={remixTagline}
                onChange={(e) => setRemixTagline(e.target.value)}
                placeholder="What did you change?"
                className="w-full rounded-xl border border-white/15 bg-[#121610] px-3 py-2 text-xs text-white"
              />
              <input
                value={remixTool}
                onChange={(e) => setRemixTool(e.target.value)}
                placeholder="Built with"
                className="w-full rounded-xl border border-white/15 bg-[#121610] px-3 py-2 text-xs text-white"
              />
            </div>
            <button type="submit" className="vibe-yellow-grad w-full rounded-xl border-2 border-[#141711] py-2.5 text-xs font-black">
              Publish Credited Remix
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
