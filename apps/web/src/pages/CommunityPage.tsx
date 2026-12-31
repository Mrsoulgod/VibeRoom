import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bookmark,
  Check,
  Clapperboard,
  Compass,
  Cpu,
  Crown,
  ExternalLink,
  Heart,
  Layers,
  Lightbulb,
  MessageCircle,
  PenTool,
  Plus,
  ShieldCheck,
  Terminal,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { sanitizePlainText, scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { supabase } from '../lib/supabase.js';
import {
  awardCommunityKarma,
  computeKarmaTier,
  getKarmaLeaderboard,
  getTopSpotlightEntry,
  isBlockedBetween,
  mutateNetworkState,
  pushHumanNotification,
  useNetworkState,
} from '../lib/socialStore.js';
import type { BuilderStory, CommunityPost, PostCategory } from '../lib/demoData.js';
import { getSafeYouTubeEmbedUrl } from '../lib/youtube.js';
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';
import { MEME_REACTIONS } from '../components/BuilderMemes.js';
import { aspectClass, buildMediaFilterCss } from '../components/MediaUploadEditor.js';
import { CreatePostReelModal } from '../components/CreatePostReelModal.js';
import { StoryViewerModal } from '../components/StoryViewerModal.js';
import { LiveDemoReel } from '../components/LiveDemoReel.js';

interface CommunityPageProps {
  onAwardXp: (xp: number) => void;
}

const CATEGORIES: Array<'All' | PostCategory> = [
  'All',
  'Roast My App',
  'Bugs & Rescue',
  'SaaS',
  'AI Agents',
  'UI / Design',
  'DevTools',
  'Games',
];

const APP_SHOWCASE_FILTERS = [
  'All',
  'SaaS',
  'AI Tool',
  'DevTool / CLI',
  'Fintech',
  'Productivity',
  'E-Commerce',
  'Creator / Media',
] as const;

const PLATFORM_CAPABILITIES = [
  {
    id: 'critique',
    label: 'Snapshot Critique',
    badge: 'FOR SAAS & UI APPS',
    title: 'Pin comments onto exact screen coordinates & scrub build history',
    desc: 'Click any region of a UI snapshot to anchor threaded feedback, or scrub chronological prompts + visual snapshots via Replay.',
    to: '/discover',
    cta: 'Open Snapshot Sessions',
    icon: Compass,
    accent: '#8ce619',
  },
  {
    id: 'whiteboard',
    label: 'Yjs Whiteboard',
    badge: 'FOR ARCHITECTURE & FLOWS',
    title: 'Multi-cursor CRDT canvas layered directly over app screenshots',
    desc: 'Sketch layout fixes, API flows, and onboarding changes together in real time with Yjs + tldraw.',
    to: '/studio',
    cta: 'Launch Studio Canvas',
    icon: PenTool,
    accent: '#facc15',
  },
  {
    id: 'vibebar',
    label: 'Sharded Vibe Bar',
    badge: 'FOR FINTECH, AI & DEVTOOLS',
    title: '64-shard O(1) matchmaking + pre-share .env secret guard',
    desc: 'List your app with thumbnail, deployed link, features, and target users, then pair 1-on-1 with WebRTC screen sharing & live scrubbed chat.',
    to: '/vibe-bar',
    cta: 'Enter Vibe Bar Window',
    icon: Video,
    accent: '#38bdf8',
  },
  {
    id: 'craft',
    label: 'Prompt Lab & SOS',
    badge: 'FOR STUCK BUILDERS',
    title: 'Curated system prompts + instant stack-matched helper pings',
    desc: 'Compare cursor/Claude prompts that solved real bugs and copy production prompt blueprints in one click.',
    to: '/craft',
    cta: 'Open VibeCraft Lab',
    icon: Terminal,
    accent: '#fb923c',
  },
  {
    id: 'ideas',
    label: 'Ideate & Nominate',
    badge: 'PRODUCT CO-DESIGN',
    title: 'Propose VibeRoom capabilities, refine threads & nominate top picks',
    desc: 'Builders submit structured proposals, add UX/Architecture refinements onto peers’ ideas, and vote top specs into active builds.',
    to: '/ideas',
    cta: 'Open Roadmap Board',
    icon: Lightbulb,
    accent: '#8ce619',
  },
] as const;

export function CommunityPage({ onAwardXp }: CommunityPageProps) {
  const { user, profile, setOnboardingOpen } = useAuth();
  const net = useNetworkState();

  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null);
  const [viewedStoryIds, setViewedStoryIds] = useState<string[]>([]);
  const [feedTab, setFeedTab] = useState<'for_you' | 'following' | 'reels'>('for_you');
  const [categoryFilter, setCategoryFilter] = useState<'All' | PostCategory>('All');
  const [appFilter, setAppFilter] = useState<string>('All');
  const [activeCapId, setActiveCapId] = useState<string>(PLATFORM_CAPABILITIES[0].id);
  const [extraPages, setExtraPages] = useState(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [gateHint, setGateHint] = useState(false);
  const [storyComposerOpen, setStoryComposerOpen] = useState(false);
  const [storyHeadline, setStoryHeadline] = useState('');
  const [storySnippet, setStorySnippet] = useState('');

  // Post Interactions
  const [heartFlashId, setHeartFlashId] = useState<string | null>(null);
  const [reactionBurst, setReactionBurst] = useState<{ postId: string; emoji: string; key: number } | null>(null);
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [proposePostId, setProposePostId] = useState<string | null>(null);
  const [proposalTitle, setProposalTitle] = useState('');
  const [proposalBody, setProposalBody] = useState('');

  const myHandle = profile?.username ?? 'builder';
  const following = net.follows[myHandle] ?? [];

  // Endless scroll IntersectionObserver
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setExtraPages((p) => (p < 12 ? p + 1 : p));
        }
      },
      { rootMargin: '320px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const toggleFollow = (username: string) => {
    if (!profile || username === myHandle) return;
    mutateNetworkState((prev) => {
      const curr = prev.follows[myHandle] ?? [];
      const exists = curr.includes(username);
      return {
        ...prev,
        follows: {
          ...prev.follows,
          [myHandle]: exists ? curr.filter((u) => u !== username) : [...curr, username],
        },
      };
    });
  };

  const openStory = (idx: number) => {
    const target = net.stories[idx];
    if (target && !viewedStoryIds.includes(target.id)) {
      setViewedStoryIds((prev) => [...prev, target.id]);
    }
    setActiveStoryIdx(idx);
  };

  const handlePublishStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyHeadline.trim()) return;
    const newStory: BuilderStory = {
      id: `story-${crypto.randomUUID()}`,
      username: myHandle,
      display_name: profile?.display_name ?? 'Builder',
      vibe_tag: 'Live Build',
      posted_ago: 'just now',
      headline: sanitizePlainText(scrubSecrets(storyHeadline).redactedText),
      snippet: storySnippet.trim() ? scrubSecrets(storySnippet).redactedText : undefined,
      accent_bg: 'from-[#28240b] via-[#10160a] to-[#050705]',
    };

    if (supabase && user) {
      await supabase.from('builder_stories').insert({
        user_id: user.id,
        vibe_tag: newStory.vibe_tag,
        headline: newStory.headline,
        snippet: newStory.snippet,
      });
    }

    mutateNetworkState((prev) => ({
      ...prev,
      stories: [newStory, ...prev.stories],
    }));

    setStoryHeadline('');
    setStorySnippet('');
    setStoryComposerOpen(false);
    onAwardXp(10);
  };

  const handlePublishPost = async (newPost: CommunityPost) => {
    if (supabase && user) {
      await supabase.from('community_posts').insert({
        author_id: user.id,
        kind: newPost.kind,
        is_reel: Boolean(newPost.is_reel),
        category: newPost.category,
        title: newPost.title,
        body: newPost.body,
        external_url: newPost.external_url ?? null,
        tags: newPost.tags,
      });
    }
    mutateNetworkState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
    }));
    onAwardXp(15);
  };

  const toggleLike = (postId: string, forceLike = false) => {
    mutateNetworkState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        const already = p.liked_by?.includes(myHandle);
        if (forceLike && already) return p;
        const nextLiked = forceLike ? true : !already;
        const liked_by = nextLiked
          ? Array.from(new Set([...(p.liked_by ?? []), myHandle]))
          : (p.liked_by ?? []).filter((u) => u !== myHandle);
        return {
          ...p,
          liked_by,
          upvotes: Math.max(0, p.upvotes + (nextLiked ? 1 : -1)),
        };
      }),
    }));
  };

  const handleDoubleTapMedia = (postId: string) => {
    toggleLike(postId, true);
    setHeartFlashId(postId);
    window.setTimeout(() => setHeartFlashId(null), 650);
  };

  const toggleBookmark = (postId: string) => {
    mutateNetworkState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        const curr = p.bookmarked_by ?? [];
        const saved = curr.includes(myHandle);
        return {
          ...p,
          bookmarked_by: saved ? curr.filter((u) => u !== myHandle) : [...curr, myHandle],
        };
      }),
    }));
  };

  const markReviewedPost = (
    postId: string,
    authorHandle: string,
    karmaDelta: number,
    statField: 'reactions_given' | 'reviews_given_count'
  ) => {
    mutateNetworkState((prev) => {
      const curr = prev.reviewsGiven[myHandle] ?? [];
      if (curr.includes(postId)) return prev;
      return {
        ...prev,
        reviewsGiven: {
          ...prev.reviewsGiven,
          [myHandle]: [...curr, postId],
        },
      };
    });
    awardCommunityKarma(myHandle, karmaDelta, statField, 15);
    pushHumanNotification(authorHandle, myHandle, 'left feedback on your build!', '/');
  };

  const toggleMemeReaction = (postId: string, reactionId: string, authorHandle: string) => {
    const meta = MEME_REACTIONS.find((rx) => rx.id === reactionId);
    let added = false;
    mutateNetworkState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        const currMap = p.reactions ?? {};
        const list = currMap[reactionId] ?? [];
        const has = list.includes(myHandle);
        added = !has;
        return {
          ...p,
          reactions: {
            ...currMap,
            [reactionId]: has ? list.filter((u) => u !== myHandle) : [...list, myHandle],
          },
        };
      }),
    }));
    if (added && meta) {
      setReactionBurst({ postId, emoji: meta.emoji, key: Date.now() });
      window.setTimeout(() => setReactionBurst((cur) => (cur?.postId === postId ? null : cur)), 900);
    }
    if (authorHandle !== myHandle) {
      markReviewedPost(postId, authorHandle, 10, 'reactions_given');
    }
  };

  const handleAddComment = async (postId: string) => {
    const raw = commentDrafts[postId]?.trim();
    if (!raw) return;
    const clean = sanitizePlainText(scrubSecrets(raw).redactedText);
    const targetAuthor = net.posts.find((p) => p.id === postId)?.author_username ?? '';

    if (supabase && user) {
      await supabase.from('community_post_comments').insert({
        post_id: postId,
        author_id: user.id,
        body: clean,
      });
    }

    mutateNetworkState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: crypto.randomUUID(),
                  author_username: myHandle,
                  author_badge: `${(profile?.reputation_weight ?? 1).toFixed(1)}x`,
                  body: clean,
                  created_at: new Date().toISOString(),
                },
              ],
            }
          : p
      ),
    }));
    if (targetAuthor && targetAuthor !== myHandle) {
      markReviewedPost(postId, targetAuthor, 25, 'reviews_given_count');
    }
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    onAwardXp(10);
  };

  const handleProposeIdea = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!proposalTitle.trim() || !proposalBody.trim()) return;
    const cleanTitle = sanitizePlainText(scrubSecrets(proposalTitle).redactedText);
    const cleanBody = sanitizePlainText(scrubSecrets(proposalBody).redactedText);

    if (supabase && user) {
      await supabase.from('community_post_proposals').insert({
        post_id: postId,
        author_id: user.id,
        title: cleanTitle,
        proposal_body: cleanBody,
      });
    }

    mutateNetworkState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              proposals: [
                {
                  id: crypto.randomUUID(),
                  author_username: myHandle,
                  title: cleanTitle,
                  proposal_body: cleanBody,
                  status: 'open',
                  created_at: new Date().toISOString(),
                },
                ...p.proposals,
              ],
            }
          : p
      ),
    }));
    setProposalTitle('');
    setProposalBody('');
    setProposePostId(null);
    const targetAuthor = net.posts.find((p) => p.id === postId)?.author_username ?? '';
    if (targetAuthor && targetAuthor !== myHandle) {
      markReviewedPost(postId, targetAuthor, 35, 'reviews_given_count');
    }
    onAwardXp(20);
  };

  const adoptProposal = (postId: string, propId: string) => {
    mutateNetworkState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              proposals: p.proposals.map((pr) =>
                pr.id === propId ? { ...pr, status: 'adopted' } : pr
              ),
            }
          : p
      ),
    }));
  };

  // Real user-only stream (ZERO dummy or AI templates)
  const allStreamPosts = net.posts;

  const visiblePosts = useMemo(() => {
    return allStreamPosts.filter((p) => {
      if (isBlockedBetween(net, myHandle, p.author_username)) return false;
      if (categoryFilter === 'Roast My App') {
        if (!p.roast_requested && p.category !== 'Roast My App') return false;
      } else if (categoryFilter !== 'All' && p.category !== categoryFilter) {
        return false;
      }
      if (feedTab === 'following') {
        return following.includes(p.author_username) || p.author_username === myHandle;
      }
      if (feedTab === 'reels') {
        return Boolean(p.is_reel || p.media?.kind === 'video' || p.youtube_url);
      }
      return true;
    });
  }, [allStreamPosts, categoryFilter, feedTab, following, myHandle, net]);

  const otherUsersPostCount = net.posts.filter((p) => p.author_username !== myHandle).length;
  const reviewsCount = (net.reviewsGiven[myHandle] ?? []).length;
  // Require 2 reviews once at least 2 other posts exist; let first builders seed cleanly
  const canPostApp = otherUsersPostCount < 2 || reviewsCount >= 2;

  const tryOpenCreator = () => {
    if (canPostApp) {
      setGateHint(false);
      setCreateModalOpen(true);
    } else {
      setGateHint(true);
    }
  };

  const allBuilders = Object.values(net.users);
  const barSchedule = getVibeBarSchedule();
  const partnerBuilders = allBuilders.filter((b) => b.looking_for_partner && b.username !== myHandle);
  const topSpotlight = getTopSpotlightEntry(net);
  const leaderboard = getKarmaLeaderboard(net);
  const myKarma = net.users[myHandle]?.karma_score ?? 0;
  const myTier = computeKarmaTier(myKarma);
  const myBoardRow = leaderboard.find((r) => r.user.username === myHandle);
  const activeCapability =
    PLATFORM_CAPABILITIES.find((c) => c.id === activeCapId) ?? PLATFORM_CAPABILITIES[0];
  const filteredApps = net.vibeHour.checkins.filter(
    (app) => appFilter === 'All' || app.project_type === appFilter
  );
  const topNominatedIdeas = [...net.ideaProposals]
    .sort((a, b) => b.nominated_by.length - a.nominated_by.length || b.upvotes_by.length - a.upvotes_by.length)
    .slice(0, 3);

  return (
    <main className="mx-auto flex max-w-6xl justify-center gap-8 px-4 py-6 sm:px-6">
      {/* CENTER HOMEPAGE STUDIO FEED */}
      <div className="w-full max-w-[660px] space-y-6">
        {/* TOP-OF-HOMEPAGE SPOTLIGHT WINNER (KARMA-EARNED VISIBILITY) */}
        {topSpotlight ? (
          <section className="vibe-pin-dot vibe-tilt-card tilt-p05 vibe-zine-cut border-2 border-[#facc15] bg-[#141912] p-4 sm:p-5 space-y-2.5 vibe-stamp-yellow">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-black">
              <span className="inline-flex items-center gap-1.5 rounded bg-[#facc15] px-2 py-0.5 text-[#141711]">
                <Crown className="h-3 w-3" />
                TOP OF HOMEPAGE SPOTLIGHT · RANK #1 ({topSpotlight.info.multiplier.toFixed(2)}x BOOST)
              </span>
              <Link to="/dashboard" className="text-[#8ce619] hover:underline">
                Beat their {topSpotlight.info.karma} Karma →
              </Link>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-black text-white">
                  {topSpotlight.build.title}{' '}
                  <span className="text-xs font-semibold text-[#8ce619]">by @{topSpotlight.user.username}</span>
                </h2>
                <p className="mt-0.5 text-xs text-[#c6cebf]">{topSpotlight.build.summary}</p>
              </div>
              {topSpotlight.build.live_url && (
                <a
                  href={topSpotlight.build.live_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="vibe-accent-grad inline-flex items-center gap-1 rounded-xl border-2 border-[#141711] px-4 py-2 text-xs font-black"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Try App
                </a>
              )}
            </div>
          </section>
        ) : (
          <section className="vibe-tilt-card tilt-n05 vibe-zine-cut border-2 border-dashed border-[#facc15]/60 bg-[#141812] p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-black text-[#facc15]">
                <Crown className="h-3.5 w-3.5" />
                TOP-OF-HOMEPAGE SPOTLIGHT IS OPEN
              </div>
              <p className="mt-0.5 text-xs text-[#c6cebf]">
                React, review &amp; level up on the Leaderboard to boost your Showcase App straight to #1!
              </p>
            </div>
            <Link
              to="/dashboard"
              className="vibe-yellow-grad rounded-xl border-2 border-[#141711] px-3.5 py-2 text-xs font-black vibe-stamp-shadow"
            >
              Pin Showcase App →
            </Link>
          </section>
        )}

        {/* CENTERPIECE DAILY VIBE BAR SPOTLIGHT (1-2 PM US ET -> LOCAL TIME) */}
        <section className="vibe-paper-note vibe-tape-strip vibe-tilt-card tilt-n05 vibe-zine-cut-alt p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black">
              <span className="rounded bg-[#141711] px-2 py-0.5 text-[#8ce619]">
                THE VIBE BAR · DAILY 1 HOUR
              </span>
              <span className="rounded bg-[#facc15] px-2 py-0.5 text-[#141711]">
                {barSchedule.isOpenNow ? `OPEN NOW · ${barSchedule.countdownText}` : `OPENS IN ${barSchedule.countdownText}`}
              </span>
            </div>
            <span className="font-mono text-[10px] font-bold text-neutral-700">
              {net.vibeHour.checkins.length} checked in
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-black text-[#141711]">
                Pull up a stool: {barSchedule.localStartFormatted} – {barSchedule.localEndFormatted}
              </h2>
              <p className="text-[11px] font-medium text-neutral-700">
                1:00 PM – 2:00 PM US Eastern · auto-tuned for {barSchedule.localZoneName} · instant 1v1 sharded pairing + Cheers
              </p>
            </div>
            <Link
              to="/vibe-bar"
              className="animate-pop-in rounded-xl border-2 border-[#141711] bg-[#8ce619] px-4 py-2 text-xs font-black text-[#141711] vibe-stamp-shadow transition hover:-translate-y-0.5 active:translate-y-0"
            >
              Pull Up to The Bar →
            </Link>
          </div>
        </section>

        {/* 30-SECOND APP DISCOVERY BAR */}
        <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Link
            to="/vibe-bar"
            className="vibe-tilt-card tilt-n1 vibe-zine-cut border border-[#facc15]/40 bg-gradient-to-br from-[#161b12] to-[#0f130d] p-3 hover:border-[#facc15]"
          >
            <div className="font-mono text-[9px] font-black text-[#facc15]">VIBE BAR WINDOW</div>
            <div className="mt-0.5 truncate text-xs font-black text-white">Submit Your App</div>
            <div className="mt-1 font-mono text-[10px] text-[#8ce619]">{net.vibeHour.checkins.length} apps live →</div>
          </Link>
          <Link
            to="/dashboard"
            className="vibe-tilt-card tilt-p05 vibe-zine-cut-alt border border-white/12 bg-[#121610] p-3 hover:border-[#8ce619]"
          >
            <div className="font-mono text-[9px] font-bold text-[#8ce619]">SHOWCASE BOARD</div>
            <div className="mt-0.5 truncate text-xs font-black text-white">Visibility &amp; Karma</div>
            <div className="mt-1 font-mono text-[10px] text-zinc-400">
              {myTier.multiplier.toFixed(2)}x Spotlight →
            </div>
          </Link>
          <Link
            to="/arcade"
            className="vibe-tilt-card tilt-n05 vibe-zine-cut border border-white/12 bg-[#121610] p-3 hover:border-[#facc15]"
          >
            <div className="font-mono text-[9px] font-bold text-[#ff6242]">PLAYABLE GAMES</div>
            <div className="mt-0.5 truncate text-xs font-black text-white">Playable.sh Arcade</div>
            <div className="mt-1 font-mono text-[10px] text-zinc-400">{net.arcadeGames.length} games →</div>
          </Link>
          <Link
            to="/ideas"
            className="vibe-tilt-card tilt-p1 vibe-zine-cut-alt border border-[#8ce619]/35 bg-[#121610] p-3 hover:border-[#8ce619]"
          >
            <div className="font-mono text-[9px] font-bold text-[#8ce619]">IDEATE &amp; NOMINATE</div>
            <div className="mt-0.5 truncate text-xs font-black text-white">Propose Platform Idea</div>
            <div className="mt-1 font-mono text-[10px] text-zinc-400">{net.ideaProposals.length} proposals →</div>
          </Link>
        </section>

        {/* INTERACTIVE PLATFORM CAPABILITIES EXPLORER */}
        <section className="overflow-hidden rounded-2xl border border-white/12 bg-[#10140f] p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-[10px] font-black uppercase tracking-wider text-[#8ce619]">
              <Cpu className="h-3.5 w-3.5" />
              Platform Capabilities Across Every App Type
            </div>
            <span className="font-mono text-[10px] text-zinc-500">Click any tool to inspect</span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {PLATFORM_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              const active = cap.id === activeCapability.id;
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => setActiveCapId(cap.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition ${
                    active
                      ? 'border-[#8ce619] bg-[#8ce619]/15 text-white'
                      : 'border-white/10 bg-[#0b0d0a] text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: cap.accent }} />
                  {cap.label}
                </button>
              );
            })}
          </div>

          <div
            key={activeCapability.id}
            className="animate-fade-up flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0a0d09] p-4 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <span
                className="inline-block rounded px-1.5 py-0.5 font-mono text-[9px] font-black text-[#141711]"
                style={{ backgroundColor: activeCapability.accent }}
              >
                {activeCapability.badge}
              </span>
              <h3 className="font-display text-base font-black text-white">
                {activeCapability.title}
              </h3>
              <p className="text-xs leading-relaxed text-[#b4beac]">{activeCapability.desc}</p>
            </div>
            <Link
              to={activeCapability.to}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#8ce619]/50 bg-[#8ce619]/15 px-3.5 py-2 font-mono text-[11px] font-bold text-[#8ce619] transition hover:bg-[#8ce619] hover:text-[#141711]"
            >
              {activeCapability.cta}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* POSTED APPLICATIONS DIRECTORY WITH CATEGORY FILTERS */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-black text-white">
                <Layers className="h-4 w-4 text-[#facc15]" />
                Posted Applications ({filteredApps.length})
              </h2>
              <p className="text-[11px] text-[#9da694]">
                SaaS, AI tools, DevTools, Fintech, E-Commerce &amp; Creative apps with live deployed links
              </p>
            </div>
            <Link to="/vibe-bar" className="font-mono text-[11px] font-bold text-[#8ce619] hover:underline">
              Submit / Inspect All →
            </Link>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {APP_SHOWCASE_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setAppFilter(cat)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold transition ${
                  appFilter === cat
                    ? 'border-[#facc15] bg-[#facc15] text-[#141711]'
                    : 'border-white/10 bg-[#121610] text-zinc-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            {filteredApps.slice(0, 4).map((app, idx) => (
              <article
                key={app.id}
                className={`group vibe-tilt-card ${
                  idx % 2 === 0 ? 'tilt-n05 vibe-zine-cut' : 'tilt-p05 vibe-zine-cut-alt'
                } flex flex-col justify-between overflow-hidden border border-white/12 bg-gradient-to-b from-[#131811] to-[#0e120d] p-4 space-y-3 hover:border-[#8ce619]/60 vibe-stamp-shadow`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 font-mono text-[9px]">
                    <span className="rounded bg-[#facc15] px-2 py-0.5 font-black text-[#141711]">
                      {app.project_type}
                    </span>
                    <span className="text-[#9da694]">{app.built_with}</span>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-black text-white group-hover:text-[#8ce619] transition">
                      {app.app_name || app.building_summary}
                    </h3>
                    {app.highlight_feature && (
                      <div className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#8ce619]">
                        <Zap className="h-3 w-3 shrink-0" />
                        {app.highlight_feature}
                      </div>
                    )}
                  </div>

                  {app.core_features && app.core_features.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {app.core_features.slice(0, 3).map((feat) => (
                        <span
                          key={feat}
                          className="rounded border border-white/10 bg-[#080b07] px-1.5 py-0.5 text-[10px] text-[#d4dcd0]"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>
                  )}

                  {app.target_audience && (
                    <div className="rounded-lg border border-white/10 bg-[#090c08] px-2.5 py-1.5 text-[11px] text-[#c6cebf]">
                      <span className="font-mono text-[9px] font-bold uppercase text-[#facc15]">For: </span>
                      {app.target_audience}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10px]">
                  {app.deployed_url ? (
                    <a
                      href={app.deployed_url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 font-bold text-[#8ce619] hover:underline"
                    >
                      Open Live App <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="text-zinc-500">@{app.username}</span>
                  )}
                  <Link to="/ideas" className="text-[#facc15] hover:underline">
                    Propose Feature →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Top Stories Tray (Yellow + Lime Story Rings) */}
        <section aria-label="Builder stories" className="flex items-center gap-4 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setStoryComposerOpen((s) => !s)}
            className="group flex shrink-0 flex-col items-center gap-1.5"
          >
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-yellow-400/75 bg-[#0d120b] transition group-hover:border-yellow-300">
              <span className="text-base font-bold text-white">
                {(profile?.display_name?.[0] ?? profile?.username?.[0] ?? 'Y').toUpperCase()}
              </span>
              <span className="vibe-yellow-grad absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#050705]">
                <Plus className="h-3 w-3" />
              </span>
            </div>
            <span className="text-[11px] font-medium text-yellow-300">Your story</span>
          </button>

          {net.stories.map((story, idx) => {
            const seen = viewedStoryIds.includes(story.id);
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => openStory(idx)}
                className="group flex shrink-0 flex-col items-center gap-1.5"
              >
                <div
                  className={`rounded-full p-[2.5px] transition group-hover:scale-105 ${
                    seen ? 'bg-white/20' : 'vibe-story-ring'
                  }`}
                >
                  <div className="flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-[#050705] bg-[#0d130b] text-sm font-bold text-white">
                    {story.display_name[0]?.toUpperCase()}
                  </div>
                </div>
                <span className="max-w-[66px] truncate text-[11px] text-zinc-300">
                  @{story.username}
                </span>
              </button>
            );
          })}
        </section>

        {/* Quick Story Composer */}
        {storyComposerOpen && (
          <form
            onSubmit={handlePublishStory}
            className="animate-fade-up space-y-2.5 border-b border-yellow-400/25 pb-4"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-yellow-300">
              <span>Post a 24h Builder Story</span>
              <button
                type="button"
                onClick={() => setStoryComposerOpen(false)}
                className="text-zinc-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              required
              value={storyHeadline}
              onChange={(e) => setStoryHeadline(e.target.value)}
              placeholder="What breakthrough or blocker just happened?"
              className="w-full border-b border-white/15 bg-transparent py-1.5 text-sm text-white placeholder:text-zinc-600 focus:border-yellow-400 focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                value={storySnippet}
                onChange={(e) => setStorySnippet(e.target.value)}
                placeholder="Optional 1-line code or prompt snippet"
                className="flex-1 bg-transparent font-mono text-xs text-yellow-200 placeholder:text-zinc-600 focus:outline-none"
              />
              <button type="submit" className="vibe-yellow-grad rounded-full px-4 py-1.5 text-xs font-bold">
                Share Story
              </button>
            </div>
          </form>
        )}

        {/* Categorized Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`shrink-0 rounded-xl border-2 px-3.5 py-1 text-xs font-bold transition ${
                categoryFilter === cat
                  ? 'border-[#141711] bg-[#8ce619] text-[#141711] vibe-stamp-shadow'
                  : 'border-white/15 bg-[#121610] text-zinc-300 hover:border-[#facc15]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Feed Mode Tabs + Yellow Upload Post / Reel Button */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
          <div className="flex items-center gap-5 text-xs font-semibold">
            {(
              [
                { id: 'for_you', label: 'For You' },
                { id: 'following', label: 'Following' },
                { id: 'reels', label: 'Reels' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFeedTab(tab.id)}
                className={`relative pb-2 transition ${
                  feedTab === tab.id ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {tab.label}
                {feedTab === tab.id && (
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full ${
                      tab.id === 'reels' ? 'bg-yellow-400' : 'bg-[#8ce619]'
                    }`}
                  />
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={tryOpenCreator}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              canPostApp
                ? 'vibe-yellow-grad hover:opacity-95'
                : 'border border-yellow-400/50 bg-[#151913] text-yellow-300'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            {canPostApp ? 'Drop App / Reel' : `Drop App (${Math.min(reviewsCount, 2)}/2 reviews)`}
          </button>
        </div>

        {/* Give Before You Get Contract Strip */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs ${
            canPostApp
              ? 'border-[#8ce619]/30 bg-[#121810] text-[#c6cebf]'
              : 'vibe-paper-note text-[#141711]'
          }`}
        >
          <span>
            {otherUsersPostCount < 2
              ? '✔ Early Club Pass: Drop your app freely right now — reactions & reviews earn Karma toward Top of Home!'
              : canPostApp
                ? '✔ Give-Before-You-Get unlocked! Drop your build anytime — every review boosts your Leaderboard rank.'
                : `Give Before You Get (${reviewsCount}/2): Comment or react on ${Math.max(0, 2 - reviewsCount)} more app(s) to unlock posting & earn Karma.`}
          </span>
          {gateHint && !canPostApp && (
            <span className="rounded bg-[#ff6242] px-2 py-0.5 font-mono text-[10px] font-black text-white">
              REVIEW {2 - reviewsCount} MORE FIRST!
            </span>
          )}
        </div>

        {/* ENDLESS FEED STREAM WITH DIFFERENTIATING GRADIENT DIVIDER LINES */}
        <div>
          {visiblePosts.map((post, idx) => {
            const isFollowing = following.includes(post.author_username);
            const likedByMe = Boolean(post.liked_by?.includes(myHandle));
            const savedByMe = Boolean(post.bookmarked_by?.includes(myHandle));
            const commentsOpen = openCommentsId === post.id;
            const proposingOpen = proposePostId === post.id;

            return (
              <div key={post.id}>
                <article className="py-6 space-y-3 first:pt-2">
                  {/* Post Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Link
                        to={`/u/${post.author_username}`}
                        className="vibe-story-ring rounded-full p-[2px]"
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#050705] bg-[#0d130b] text-xs font-bold text-white">
                          {post.author_display_name[0]?.toUpperCase()}
                        </span>
                      </Link>

                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <Link
                          to={`/u/${post.author_username}`}
                          className="font-semibold text-white hover:text-[#8ce619]"
                        >
                          @{post.author_username}
                        </Link>
                        {post.is_reel && (
                          <span className="vibe-yellow-grad inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase">
                            <Clapperboard className="h-2.5 w-2.5" />
                            Reel
                          </span>
                        )}
                        {post.built_with && (
                          <span className="rounded border border-[#8ce619]/35 bg-[#8ce619]/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#8ce619]">
                            Built with {post.built_with}
                          </span>
                        )}
                        {post.roast_requested && (
                          <span className="rounded bg-[#ff6242] px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                            ROAST MY APP
                          </span>
                        )}
                        {post.stuck_tool && (
                          <Link
                            to={`/vibe-bar?room=${encodeURIComponent(post.author_username)}`}
                            className="rounded bg-[#facc15] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#141711] hover:opacity-90"
                            title={`Help at The Vibe Bar (${post.stuck_tool})`}
                          >
                            STUCK: {post.stuck_tool}
                          </Link>
                        )}
                        <span className="text-zinc-600">•</span>
                        <span className="text-[11px] text-zinc-500">{post.category}</span>
                        {post.author_username !== myHandle && (
                          <>
                            <span className="text-zinc-600">•</span>
                            <button
                              type="button"
                              onClick={() => toggleFollow(post.author_username)}
                              className={`font-semibold ${
                                isFollowing ? 'text-zinc-500' : 'text-[#8ce619] hover:underline'
                              }`}
                            >
                              {isFollowing ? 'Following' : 'Follow'}
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <Link
                      to={`/vibe-bar?room=${encodeURIComponent(post.author_username)}`}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8ce619] hover:underline"
                    >
                      <Video className="h-3.5 w-3.5" />
                      Vibe Bar
                    </Link>
                  </div>

                  {/* Embedded YouTube Prototype Video OR Uploaded Media OR Playable Reel */}
                  {getSafeYouTubeEmbedUrl(post.youtube_url) ? (
                    <div className="overflow-hidden rounded-xl border border-white/10 bg-black aspect-video">
                      <iframe
                        src={getSafeYouTubeEmbedUrl(post.youtube_url)!}
                        title={post.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : post.media ? (
                    <div
                      onDoubleClick={() => handleDoubleTapMedia(post.id)}
                      className={`relative w-full cursor-pointer overflow-hidden rounded-xl bg-black ${aspectClass(
                        post.media.adjustments.aspect
                      )}`}
                    >
                      {post.media.kind === 'image' ? (
                        <img
                          src={post.media.url}
                          alt={post.title}
                          style={{
                            filter: buildMediaFilterCss(post.media.adjustments),
                            objectPosition: `${post.media.adjustments.panX}% ${post.media.adjustments.panY}%`,
                            transform: `scale(${post.media.adjustments.zoom})`,
                          }}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <video
                          src={post.media.url}
                          poster={post.media.adjustments.coverDataUrl}
                          controls
                          autoPlay={Boolean(post.is_reel)}
                          loop
                          muted={post.media.adjustments.muted}
                          playsInline
                          onLoadedMetadata={(e) => {
                            e.currentTarget.playbackRate = post.media!.adjustments.playbackRate;
                            e.currentTarget.currentTime = post.media!.adjustments.trimStartSec;
                          }}
                          onTimeUpdate={(e) => {
                            const v = e.currentTarget;
                            if (v.currentTime >= post.media!.adjustments.trimEndSec) {
                              v.currentTime = post.media!.adjustments.trimStartSec;
                            }
                          }}
                          style={{
                            filter: buildMediaFilterCss(post.media.adjustments),
                            objectPosition: `${post.media.adjustments.panX}% ${post.media.adjustments.panY}%`,
                            transform: `scale(${post.media.adjustments.zoom})`,
                          }}
                          className="h-full w-full object-cover"
                        />
                      )}

                      {heartFlashId === post.id && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <Heart className="h-16 w-16 animate-ping fill-[#8ce619] text-[#8ce619]" />
                        </div>
                      )}
                    </div>
                  ) : (
                    post.is_reel && (
                      <div onDoubleClick={() => handleDoubleTapMedia(post.id)} className="relative">
                        <LiveDemoReel
                          theme={post.reel_demo_theme ?? 'waveform'}
                          title={post.title}
                        />
                        {heartFlashId === post.id && (
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <Heart className="h-16 w-16 animate-ping fill-[#8ce619] text-[#8ce619]" />
                          </div>
                        )}
                      </div>
                    )
                  )}

                  {/* IG Action Row */}
                  <div className="flex items-center justify-between pt-0.5">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => toggleLike(post.id)}
                        aria-label="Like post"
                        className="transition active:scale-90"
                      >
                        <Heart
                          className={`h-5 w-5 ${
                            likedByMe
                              ? 'fill-[#8ce619] text-[#8ce619]'
                              : 'text-zinc-200 hover:text-[#8ce619]'
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setOpenCommentsId(commentsOpen ? null : post.id)}
                        aria-label="Comments"
                        className="text-zinc-200 transition hover:text-[#8ce619]"
                      >
                        <MessageCircle className="h-5 w-5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setProposePostId(proposingOpen ? null : post.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-yellow-300 hover:text-yellow-200"
                      >
                        <Lightbulb className="h-5 w-5" />
                        <span>Propose Idea</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleBookmark(post.id)}
                      aria-label="Save post"
                      className="transition"
                    >
                      <Bookmark
                        className={`h-5 w-5 ${
                          savedByMe ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-300 hover:text-white'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Likes + Inline Caption */}
                  <div className="space-y-1.5 text-sm">
                    <div className="text-xs font-bold text-white">{post.upvotes} likes</div>
                    <p className="leading-relaxed text-zinc-200">
                      <Link
                        to={`/u/${post.author_username}`}
                        className="mr-1.5 font-semibold text-white hover:text-[#8ce619]"
                      >
                        {post.author_username}
                      </Link>
                      <span className="font-semibold text-[#9df32a]">{post.title}</span> — {post.body}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {post.try_app_url && (
                        <a
                          href={post.try_app_url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="vibe-accent-grad inline-flex items-center gap-1 rounded-lg border border-[#141711] px-2.5 py-1 text-[11px] font-black"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Try App (30s)
                        </a>
                      )}
                      {post.github_url && (
                        <a
                          href={post.github_url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#121610] px-2.5 py-1 font-mono text-[11px] text-[#f3efe4] hover:border-[#8ce619]"
                        >
                          GitHub
                        </a>
                      )}
                      {post.external_url && !post.try_app_url && (
                        <a
                          href={post.external_url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 text-xs text-[#8ce619] hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {post.external_url}
                        </a>
                      )}
                    </div>

                    {/* 1-Tap Meme Reactions */}
                    <div className="relative flex flex-wrap items-center gap-1.5 pt-1">
                      {reactionBurst?.postId === post.id && (
                        <span
                          key={reactionBurst.key}
                          className="animate-emoji-float pointer-events-none absolute -top-5 left-4 text-xl"
                        >
                          {reactionBurst.emoji} +10
                        </span>
                      )}
                      {MEME_REACTIONS.map((rx) => {
                        const list = post.reactions?.[rx.id] ?? [];
                        const active = list.includes(myHandle);
                        return (
                          <button
                            key={rx.id}
                            type="button"
                            onClick={() => toggleMemeReaction(post.id, rx.id, post.author_username)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-mono text-[10px] font-bold transition hover:scale-105 active:scale-95 ${
                              active
                                ? 'animate-pop-in border-[#facc15] bg-[#facc15] text-[#141711]'
                                : 'border-white/10 bg-[#121610] text-zinc-300 hover:border-[#8ce619]/50'
                            }`}
                          >
                            <span>{rx.emoji}</span>
                            <span>{rx.label}</span>
                            {list.length > 0 && <span>{list.length}</span>}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs text-[#8ce619]/80">
                      {post.tags.map((t) => (
                        <span key={t}>#{t}</span>
                      ))}
                    </div>
                  </div>

                  {/* Proposals Strip */}
                  {post.proposals.length > 0 && (
                    <div className="space-y-1.5 border-l-2 border-yellow-400/60 pl-3 text-xs">
                      {post.proposals.map((prop) => (
                        <div key={prop.id} className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-semibold text-yellow-300">
                              @{prop.author_username}
                            </span>{' '}
                            <span className="font-medium text-white">proposed: {prop.title}</span> —{' '}
                            <span className="text-zinc-400">{prop.proposal_body}</span>
                          </div>
                          {prop.status === 'adopted' ? (
                            <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-bold text-[#8ce619]">
                              <Check className="h-3 w-3" /> Adopted
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => adoptProposal(post.id, prop.id)}
                              className="shrink-0 text-[10px] font-semibold text-[#8ce619] hover:underline"
                            >
                              Adopt
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {proposingOpen && (
                    <form
                      onSubmit={(e) => handleProposeIdea(e, post.id)}
                      className="animate-fade-up space-y-2 border-l-2 border-yellow-400 pl-3"
                    >
                      <input
                        required
                        value={proposalTitle}
                        onChange={(e) => setProposalTitle(e.target.value)}
                        placeholder="Your idea headline..."
                        className="w-full bg-transparent text-xs font-semibold text-white placeholder:text-zinc-600 focus:outline-none"
                      />
                      <div className="flex gap-2">
                        <input
                          required
                          value={proposalBody}
                          onChange={(e) => setProposalBody(e.target.value)}
                          placeholder="How to implement it..."
                          className="flex-1 bg-transparent text-xs text-zinc-300 placeholder:text-zinc-600 focus:outline-none"
                        />
                        <button type="submit" className="text-xs font-bold text-yellow-300 hover:underline">
                          Send (+15 XP)
                        </button>
                      </div>
                    </form>
                  )}

                  {post.comments.length > 0 && !commentsOpen && (
                    <button
                      type="button"
                      onClick={() => setOpenCommentsId(post.id)}
                      className="text-xs text-zinc-500 hover:text-zinc-300"
                    >
                      View all {post.comments.length} comment{post.comments.length === 1 ? '' : 's'}
                    </button>
                  )}

                  {commentsOpen && (
                    <div className="space-y-1.5 text-xs">
                      {post.comments.map((c) => (
                        <div key={c.id}>
                          <Link
                            to={`/u/${c.author_username}`}
                            className="mr-1.5 font-semibold text-white hover:text-[#8ce619]"
                          >
                            {c.author_username}
                          </Link>
                          <span className="text-zinc-300">{c.body}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      value={commentDrafts[post.id] ?? ''}
                      onChange={(e) =>
                        setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleAddComment(post.id);
                        }
                      }}
                      placeholder="Add a comment..."
                      className="flex-1 bg-transparent text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                    />
                    {(commentDrafts[post.id] ?? '').trim() && (
                      <button
                        type="button"
                        onClick={() => handleAddComment(post.id)}
                        className="text-xs font-bold text-[#8ce619] hover:text-[#9df32a]"
                      >
                        Post
                      </button>
                    )}
                  </div>
                </article>

                {/* DIFFERENTIATING GRADIENT DIVIDER LINE BETWEEN POSTS */}
                <div
                  className={`h-[1px] w-full bg-gradient-to-r from-transparent ${
                    idx % 2 === 0 ? 'via-[#8ce619]/55' : 'via-yellow-400/50'
                  } to-transparent`}
                />
              </div>
            );
          })}

          {visiblePosts.length === 0 && (
            <div className="my-5 overflow-hidden rounded-2xl border border-[#8ce619]/35 bg-gradient-to-br from-[#131911] via-[#0c100b] to-[#17160c] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-black">
                <span className="inline-flex items-center gap-1.5 rounded bg-[#8ce619] px-2 py-0.5 text-[#141711]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  100% REAL BUILDERS · ZERO FAKE FEED POSTS
                </span>
                <span className="text-[#facc15]">START THE CONVERSATION</span>
              </div>
              <div>
                <h3 className="font-display text-xl font-black text-white">
                  Publish your first app update, demo reel, or UX roast request.
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#b7c0b0]">
                  Drop a YouTube demo, upload a screen recording, link your live URL, or propose a new capability for VibeRoom itself.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={tryOpenCreator}
                  className="vibe-accent-grad inline-flex items-center gap-1.5 rounded-xl border-2 border-[#141711] px-4 py-2 text-xs font-black vibe-stamp-shadow"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Drop App / Prototype Reel
                </button>
                <Link
                  to="/ideas"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#facc15]/50 bg-[#facc15]/10 px-4 py-2 text-xs font-bold text-[#facc15] hover:bg-[#facc15] hover:text-[#141711]"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  Propose VibeRoom Idea
                </Link>
              </div>
            </div>
          )}

          {/* Endless Scroll Sentinel */}
          {visiblePosts.length > 0 && (
            <div ref={sentinelRef} className="py-6 text-center font-mono text-[11px] text-zinc-500">
              End of real community posts — invite friends or drop another update!
            </div>
          )}
        </div>
      </div>

      {/* RIGHT STUDIO RAIL: VISIBILITY, NOMINATED IDEAS & BUILDERS */}
      <aside className="hidden w-80 shrink-0 space-y-6 pt-2 xl:block">
        <div className="flex items-center justify-between">
          <Link to="/profile" className="flex items-center gap-3">
            <span className="vibe-story-ring flex h-11 w-11 items-center justify-center rounded-full p-[2px]">
              <span className="flex h-full w-full items-center justify-center rounded-full bg-[#050705] text-sm font-bold text-white">
                {(profile?.display_name?.[0] ?? 'Y').toUpperCase()}
              </span>
            </span>
            <div className="text-xs">
              <div className="font-bold text-white">@{myHandle}</div>
              <div className="text-zinc-500">{profile?.display_name ?? 'Vibe Coder'}</div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="text-xs font-semibold text-[#8ce619] hover:underline"
          >
            Edit
          </button>
        </div>

        <div className="rounded-xl border-2 border-[#8ce619]/40 bg-[#121610] p-4 space-y-2.5 vibe-stamp-shadow">
          <div className="flex items-center justify-between font-mono text-[10px] font-black text-[#8ce619]">
            <span>YOUR VISIBILITY LEVEL</span>
            <span>RANK #{myBoardRow?.info.rank ?? 1}</span>
          </div>
          <div className="text-base font-black text-white">
            Lv {myTier.level} {myTier.tierName} · {myKarma} Karma
          </div>
          <p className="text-[11px] text-[#c6cebf]">
            Current Spotlight boost: <strong className="text-[#facc15]">{myTier.multiplier.toFixed(2)}x</strong> (react, review &amp; play user games to reach Top of Home!).
          </p>
          <Link
            to="/dashboard"
            className="vibe-accent-grad inline-flex w-full items-center justify-center rounded-lg border-2 border-[#141711] py-1.5 text-xs font-black"
          >
            Open Showcase Dashboard →
          </Link>
        </div>

        <div className="rounded-2xl border border-[#facc15]/35 bg-[#121610] p-4 space-y-3">
          <div className="flex items-center justify-between font-mono text-[10px] font-black text-[#facc15]">
            <span className="inline-flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5" />
              NOMINATED PLATFORM IDEAS
            </span>
            <Link to="/ideas" className="text-[#8ce619] hover:underline">
              All ({net.ideaProposals.length})
            </Link>
          </div>
          {topNominatedIdeas.length === 0 ? (
            <p className="text-xs text-[#b4beac]">
              Got a feature idea for VibeRoom? Propose it and let builders nominate what gets built next.
            </p>
          ) : (
            <div className="space-y-2">
              {topNominatedIdeas.map((idea) => (
                <Link
                  key={idea.id}
                  to="/ideas"
                  className="block rounded-xl border border-white/10 bg-[#0b0d0a] p-2.5 text-xs hover:border-[#facc15]/60"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[9px]">
                    <span className="text-[#8ce619]">{idea.category}</span>
                    <span className="font-black text-[#facc15]">{idea.nominated_by.length} nominations</span>
                  </div>
                  <div className="mt-0.5 truncate font-bold text-white">{idea.title}</div>
                </Link>
              ))}
            </div>
          )}
          <Link
            to="/ideas"
            className="vibe-yellow-grad inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#141711] py-2 text-xs font-black"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Propose &amp; Nominate Ideas →
          </Link>
        </div>

        <div className="rounded-xl border border-yellow-400/35 bg-[#121610] p-4 space-y-2 vibe-stamp-shadow">
          <div className="flex items-center justify-between font-mono text-[10px] font-black text-[#facc15]">
            <span>DAILY VIBE BAR</span>
            <span>{barSchedule.localStartFormatted}</span>
          </div>
          <p className="text-xs text-[#c6cebf]">
            1–2 PM ET daily (your country: {barSchedule.localStartFormatted} – {barSchedule.localEndFormatted}). Check in, share screens &amp; make friends.
          </p>
          <Link
            to="/vibe-bar"
            className="vibe-yellow-grad inline-flex w-full items-center justify-center rounded-lg border border-[#141711] py-1.5 text-xs font-black"
          >
            Pull Up a Stool ({net.vibeHour.checkins.length} checked in)
          </Link>
        </div>

        {partnerBuilders.length > 0 && (
          <div className="rounded-xl border border-[#8ce619]/30 bg-[#121610] p-4 space-y-2.5">
            <div className="flex items-center justify-between font-mono text-[10px] font-black text-[#8ce619]">
              <span>LOOKING FOR PARTNER</span>
              <Link to="/friends" className="text-white hover:underline">All</Link>
            </div>
            {partnerBuilders.slice(0, 3).map((pb) => (
              <Link key={pb.username} to={`/u/${pb.username}`} className="block text-xs hover:opacity-90">
                <span className="font-bold text-white">@{pb.username}</span>{' '}
                <span className="text-[#facc15]">· {pb.partner_time_commitment}</span>
                <div className="truncate text-[11px] text-zinc-400">
                  Needs: {(pb.partner_skills_needed ?? []).join(', ')}
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="space-y-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-400">Builders on VibeRoom</span>
            <Link to="/vibe-bar" className="font-semibold text-white hover:text-[#8ce619]">
              Vibe Bar
            </Link>
          </div>

          <div className="space-y-3">
            {allBuilders
              .filter((b) => b.username !== myHandle)
              .slice(0, 6)
              .map((b) => {
                const isFol = following.includes(b.username);
                return (
                  <div key={b.username} className="flex items-center justify-between gap-2">
                    <Link to={`/u/${b.username}`} className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-xs font-bold text-white">
                        {b.display_name[0]?.toUpperCase()}
                      </span>
                      <div className="min-w-0 text-xs">
                        <div className="truncate font-semibold text-white hover:text-[#8ce619]">
                          @{b.username}
                        </div>
                        <div className="truncate text-[11px] text-zinc-500">
                          {b.stack_skills.slice(0, 2).join(' · ') || b.vibe_frequency}
                        </div>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFollow(b.username)}
                      className={`text-xs font-semibold ${
                        isFol ? 'text-zinc-500' : 'text-[#8ce619] hover:text-[#9df32a]'
                      }`}
                    >
                      {isFol ? 'Following' : 'Follow'}
                    </button>
                  </div>
                );
              })}
          </div>
        </div>

        <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] text-zinc-600">
          <Link to="/terms" className="hover:underline">Terms</Link>
          <span>·</span>
          <Link to="/privacy" className="hover:underline">Privacy</Link>
          <span>·</span>
          <Link to="/security-policy" className="hover:underline">Security</Link>
          <span>·</span>
          <Link to="/discover" className="hover:underline">Rooms</Link>
        </div>
      </aside>

      <CreatePostReelModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        authorUsername={myHandle}
        authorDisplayName={profile?.display_name ?? 'Builder'}
        authorWeight={profile?.reputation_weight ?? 1.2}
        onPublish={handlePublishPost}
      />

      <StoryViewerModal
        stories={net.stories}
        activeIndex={activeStoryIdx}
        onClose={() => setActiveStoryIdx(null)}
        onSelectIndex={openStory}
        onReplyStory={() => onAwardXp(5)}
      />
    </main>
  );
}
