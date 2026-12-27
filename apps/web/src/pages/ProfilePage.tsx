import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Clapperboard,
  ExternalLink,
  Grid,
  Heart,
  Layers,
  MessageCircle,
  Plus,
  Video,
  X,
} from 'lucide-react';
import { sanitizePlainText, validatePreviewUrl } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { supabase } from '../lib/supabase.js';
import {
  getFollowersOf,
  getFollowingOf,
  mutateNetworkState,
  useNetworkState,
} from '../lib/socialStore.js';
import type { PostCategory, UserBuild } from '../lib/demoData.js';
import { LiveDemoReel } from '../components/LiveDemoReel.js';

export function ProfilePage() {
  const { username } = useParams<{ username?: string }>();
  const { user, profile, setOnboardingOpen, setWalkthroughOpen } = useAuth();
  const net = useNetworkState();

  const [tab, setTab] = useState<'posts' | 'videos' | 'builds'>('posts');
  const [followDrawer, setFollowDrawer] = useState<'followers' | 'following' | null>(null);
  const [uploadBuildOpen, setUploadBuildOpen] = useState(false);

  // Upload Build Window state
  const [buildTitle, setBuildTitle] = useState('');
  const [buildSummary, setBuildSummary] = useState('');
  const [buildCategory, setBuildCategory] = useState<PostCategory>('SaaS');
  const [buildVersion, setBuildVersion] = useState('v1.0');
  const [buildUrl, setBuildUrl] = useState('');
  const [buildStack, setBuildStack] = useState('react, typescript, tailwind');

  const targetUsername = username ?? profile?.username ?? Object.keys(net.users)[0] ?? 'builder';
  const isOwn = Boolean(profile && targetUsername === profile.username);

  const dirUser = net.users[targetUsername] ?? {
    username: targetUsername,
    display_name: isOwn ? profile?.display_name ?? targetUsername : targetUsername,
    bio: isOwn ? profile?.bio ?? '' : 'VibeRoom builder',
    vibe_frequency: isOwn ? profile?.vibe_frequency ?? 'daily' : 'daily',
    primary_tools: isOwn ? profile?.primary_tools ?? ['Cursor'] : ['Cursor'],
    experience_level: isOwn ? profile?.experience_level ?? 'indie_hacker' : 'indie_hacker',
    building_focus: isOwn ? profile?.building_focus ?? [] : [],
    stack_skills: isOwn ? profile?.stack_skills ?? [] : [],
    reputation_weight: isOwn ? profile?.reputation_weight ?? 1.25 : 1.5,
  };

  const myHandle = profile?.username ?? 'guest';
  const followers = getFollowersOf(net, targetUsername);
  const following = getFollowingOf(net, targetUsername);
  const isFollowingTarget = (net.follows[myHandle] ?? []).includes(targetUsername);

  const allUserPosts = net.posts.filter((p) => p.author_username === targetUsername);
  const photoPosts = allUserPosts.filter((p) => !p.is_reel && p.media?.kind !== 'video');
  const videoReels = allUserPosts.filter((p) => p.is_reel || p.media?.kind === 'video');
  const userBuilds = net.builds.filter((b) => b.username === targetUsername);

  const toggleFollow = (handleToToggle: string) => {
    if (!profile || handleToToggle === profile.username) return;
    mutateNetworkState((prev) => {
      const curr = prev.follows[profile.username] ?? [];
      const exists = curr.includes(handleToToggle);
      return {
        ...prev,
        follows: {
          ...prev.follows,
          [profile.username]: exists
            ? curr.filter((u) => u !== handleToToggle)
            : [...curr, handleToToggle],
        },
      };
    });
  };

  const buildUrlCheck = buildUrl.trim() ? validatePreviewUrl(buildUrl) : { valid: true };

  const handlePublishBuild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buildTitle.trim() || !buildSummary.trim() || !buildUrlCheck.valid || !profile) return;

    const newBuild: UserBuild = {
      id: crypto.randomUUID(),
      username: profile.username,
      title: sanitizePlainText(buildTitle),
      summary: sanitizePlainText(buildSummary),
      category: buildCategory,
      version_tag: sanitizePlainText(buildVersion) || 'v1.0',
      live_url: buildUrlCheck.normalizedUrl ?? null,
      stack: buildStack
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 6),
      created_at: new Date().toISOString(),
    };

    if (supabase && user) {
      await supabase.from('user_builds').insert({
        user_id: user.id,
        title: newBuild.title,
        summary: newBuild.summary,
        category: newBuild.category,
        version_tag: newBuild.version_tag,
        live_url: newBuild.live_url,
        stack: newBuild.stack,
      });
    }

    mutateNetworkState((prev) => ({
      ...prev,
      builds: [newBuild, ...prev.builds],
    }));

    setBuildTitle('');
    setBuildSummary('');
    setBuildUrl('');
    setUploadBuildOpen(false);
    setTab('builds');
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-8">
      {/* INSTAGRAM-EXACT PROFILE HEADER (NO OUTER BOXES) */}
      <header className="animate-fade-up flex flex-col gap-7 sm:flex-row sm:items-start sm:gap-12">
        {/* Avatar with Story Ring */}
        <div className="shrink-0">
          <div className="vibe-story-ring inline-flex rounded-full p-[3px]">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#050705] bg-[#0e140c] text-3xl font-extrabold text-white sm:h-36 sm:w-36 sm:text-4xl">
              {dirUser.display_name[0]?.toUpperCase() ?? 'V'}
            </div>
          </div>
        </div>

        {/* Right Profile Info & Stats */}
        <div className="flex-1 space-y-4">
          {/* Row 1: Username + Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold text-white">@{dirUser.username}</h1>

            {isOwn ? (
              <>
                <button
                  type="button"
                  onClick={() => setOnboardingOpen(true)}
                  className="rounded-lg bg-white/[0.1] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/[0.16]"
                >
                  Edit profile
                </button>
                <button
                  type="button"
                  onClick={() => setUploadBuildOpen(true)}
                  className="vibe-yellow-grad inline-flex items-center gap-1 rounded-lg px-3.5 py-1.5 text-xs font-bold transition hover:opacity-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Upload Build
                </button>
                <button
                  type="button"
                  onClick={() => setWalkthroughOpen(true)}
                  className="text-xs font-medium text-[#8ce619] hover:underline"
                >
                  Platform Tour
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => toggleFollow(dirUser.username)}
                  className={`rounded-lg px-5 py-1.5 text-xs font-bold transition ${isFollowingTarget
                    ? 'bg-white/[0.1] text-white hover:bg-white/[0.16]'
                    : 'vibe-accent-grad'
                    }`}
                >
                  {isFollowingTarget ? 'Following' : 'Follow'}
                </button>
                <Link
                  to={`/vibe-bar?room=${encodeURIComponent(dirUser.username)}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.1] px-4 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.16]"
                >
                  <Video className="h-3.5 w-3.5 text-[#8ce619]" />
                  Invite to Vibe Bar
                </Link>
              </>
            )}
          </div>

          {/* Row 2: Live Instagram Counts (Posts, Clickable Followers, Clickable Following) */}
          <div className="flex flex-wrap items-center gap-7 text-sm">
            <div>
              <strong className="font-bold text-white">{allUserPosts.length}</strong>{' '}
              <span className="text-zinc-400">posts</span>
            </div>
            <button
              type="button"
              onClick={() => setFollowDrawer('followers')}
              className="text-left hover:opacity-80"
            >
              <strong className="font-bold text-white">{followers.length}</strong>{' '}
              <span className="text-zinc-400">followers</span>
            </button>
            <button
              type="button"
              onClick={() => setFollowDrawer('following')}
              className="text-left hover:opacity-80"
            >
              <strong className="font-bold text-white">{following.length}</strong>{' '}
              <span className="text-zinc-400">following</span>
            </button>
            <div>
              <strong className="font-bold text-[#8ce619]">{userBuilds.length}</strong>{' '}
              <span className="text-zinc-400">builds</span>
            </div>
          </div>

          {/* Row 3: Display Name, Bio & Builder Metadata */}
          <div className="space-y-1.5 text-sm">
            <div className="font-semibold text-white">{dirUser.display_name}</div>
            {dirUser.bio && <p className="max-w-xl text-zinc-300">{dirUser.bio}</p>}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-zinc-400">
              <span className="text-[#8ce619]">
                {dirUser.vibe_frequency.replace(/_/g, ' ')} builder
              </span>
              <span>•</span>
              <span>{dirUser.primary_tools.join(', ')}</span>
              <span>•</span>
              <span className="text-yellow-300">{dirUser.reputation_weight.toFixed(2)}x weight</span>
              <span>•</span>
              <span className="font-mono text-[#facc15]">{dirUser.vibe_coins ?? 60} coins</span>
            </div>
            {dirUser.looking_for_partner && (
              <div className="mt-2 inline-flex flex-wrap items-center gap-2 rounded-lg border border-[#facc15]/40 bg-[#facc15]/10 px-3 py-1 text-xs text-[#facc15]">
                <strong>Looking for a Partner</strong>
                <span>· {dirUser.partner_time_commitment || 'Flexible hours'}</span>
                {(dirUser.partner_skills_needed?.length ?? 0) > 0 && (
                  <span>· Needs: {dirUser.partner_skills_needed!.join(', ')}</span>
                )}
              </div>
            )}
            <div className="flex flex-wrap gap-2 pt-0.5 text-xs text-[#8ce619]/85">
              {dirUser.stack_skills.map((sk) => (
                <span key={sk}>#{sk}</span>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* 3 INSTAGRAM TABS: POSTS | VIDEOS | BUILDS */}
      <div className="border-t border-white/[0.12]">
        <div className="flex justify-center gap-12 text-xs font-semibold uppercase tracking-widest">
          <button
            type="button"
            onClick={() => setTab('posts')}
            className={`-mt-px flex items-center gap-2 border-t-2 py-3.5 transition ${tab === 'posts' ? 'border-[#8ce619] text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
          >
            <Grid className="h-3.5 w-3.5" />
            Posts ({photoPosts.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('videos')}
            className={`-mt-px flex items-center gap-2 border-t-2 py-3.5 transition ${tab === 'videos' ? 'border-yellow-400 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
          >
            <Clapperboard className="h-3.5 w-3.5" />
            Videos ({videoReels.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('builds')}
            className={`-mt-px flex items-center gap-2 border-t-2 py-3.5 transition ${tab === 'builds' ? 'border-[#8ce619] text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Builds ({userBuilds.length})
          </button>
        </div>
      </div>

      {/* TAB 1: POSTS 3-COLUMN GRID */}
      {tab === 'posts' && (
        <section>
          {photoPosts.length === 0 ? (
            <div className="py-16 text-center text-sm text-zinc-500">
              No image or progress posts yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
              {photoPosts.map((post) => (
                <div
                  key={post.id}
                  className="group relative aspect-square overflow-hidden bg-[#0c110a]"
                >
                  {post.media?.kind === 'image' ? (
                    <img src={post.media.url} alt={post.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full flex-col justify-between p-4 bg-gradient-to-br from-[#121c0e] to-[#060806]">
                      <span className="font-mono text-[10px] uppercase text-[#8ce619]">{post.category}</span>
                      <div className="text-sm font-bold text-white line-clamp-3">{post.title}</div>
                      <div className="text-[11px] text-zinc-400 line-clamp-2">{post.body}</div>
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center gap-5 bg-black/65 opacity-0 transition group-hover:opacity-100 text-xs font-bold text-white">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-4 w-4 fill-white" /> {post.upvotes}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="h-4 w-4 fill-white" /> {post.comments.length}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: VIDEOS / REELS 3-COLUMN GRID */}
      {tab === 'videos' && (
        <section>
          {videoReels.length === 0 ? (
            <div className="py-16 text-center text-sm text-zinc-500">
              No video reels uploaded yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {videoReels.map((post) => (
                <div key={post.id} className="space-y-1.5">
                  {post.media?.kind === 'video' ? (
                    <video
                      src={post.media.url}
                      poster={post.media.adjustments.coverDataUrl}
                      controls
                      muted
                      loop
                      playsInline
                      className="aspect-[4/5] w-full rounded-xl bg-black object-cover"
                    />
                  ) : (
                    <LiveDemoReel
                      theme={post.reel_demo_theme ?? 'waveform'}
                      title={post.title}
                      compact
                    />
                  )}
                  <div className="truncate text-xs font-medium text-zinc-200">{post.title}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: SHIPPED BUILDS + UPLOAD BUILD BUTTON */}
      {tab === 'builds' && (
        <section className="space-y-4">
          {isOwn && (
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <span className="text-xs text-zinc-400">
                Showcase live apps, demos, and versions you have shipped.
              </span>
              <button
                type="button"
                onClick={() => setUploadBuildOpen(true)}
                className="vibe-yellow-grad inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
              >
                <Plus className="h-3.5 w-3.5" />
                Upload Build
              </button>
            </div>
          )}

          {userBuilds.length === 0 ? (
            <div className="py-16 text-center text-sm text-zinc-500">
              No builds published yet.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.08]">
              {userBuilds.map((b) => (
                <div key={b.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-white">{b.title}</span>
                      <span className="rounded-full bg-[#8ce619]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#8ce619]">
                        {b.version_tag}
                      </span>
                      <span className="text-xs text-yellow-300">{b.category}</span>
                    </div>
                    <p className="max-w-2xl text-sm text-zinc-400">{b.summary}</p>
                    <div className="flex flex-wrap gap-2 text-xs text-[#8ce619]/80">
                      {b.stack.map((s) => (
                        <span key={s}>#{s}</span>
                      ))}
                    </div>
                  </div>

                  {b.live_url && (
                    <a
                      href={b.live_url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-white hover:border-[#8ce619]"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-[#8ce619]" />
                      Launch
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SLIDE-OVER FOLLOWERS / FOLLOWING WINDOW */}
      {followDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#080b07] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <h2 className="text-sm font-bold capitalize text-white">
                {followDrawer} ({followDrawer === 'followers' ? followers.length : following.length})
              </h2>
              <button
                type="button"
                onClick={() => setFollowDrawer(null)}
                className="rounded-lg p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 divide-y divide-white/[0.06] overflow-y-auto px-5">
              {(followDrawer === 'followers' ? followers : following).map((handle) => {
                const u = net.users[handle] ?? { username: handle, display_name: handle };
                const iFollow = (net.follows[myHandle] ?? []).includes(u.username);
                return (
                  <div key={u.username} className="flex items-center justify-between py-3.5">
                    <Link
                      to={`/u/${u.username}`}
                      onClick={() => setFollowDrawer(null)}
                      className="flex items-center gap-3"
                    >
                      <span className="vibe-story-ring flex h-10 w-10 items-center justify-center rounded-full p-[2px]">
                        <span className="flex h-full w-full items-center justify-center rounded-full bg-[#050705] text-xs font-bold text-white">
                          {u.display_name[0]?.toUpperCase()}
                        </span>
                      </span>
                      <div className="text-xs">
                        <div className="font-semibold text-white">@{u.username}</div>
                        <div className="text-zinc-500">{u.display_name}</div>
                      </div>
                    </Link>

                    {u.username !== myHandle && (
                      <button
                        type="button"
                        onClick={() => toggleFollow(u.username)}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${iFollow ? 'bg-white/[0.1] text-white' : 'vibe-accent-grad'
                          }`}
                      >
                        {iFollow ? 'Following' : 'Follow'}
                      </button>
                    )}
                  </div>
                );
              })}
              {(followDrawer === 'followers' ? followers : following).length === 0 && (
                <div className="py-12 text-center text-xs text-zinc-500">No users yet.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FULL-HEIGHT SLIDE-OVER UPLOAD BUILD WINDOW (NOT A CLUNKY BOX) */}
      {uploadBuildOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handlePublishBuild}
            className="animate-fade-up flex h-full w-full max-w-lg flex-col justify-between border-l border-yellow-400/25 bg-[#070a06] p-6 shadow-2xl"
          >
            <div className="space-y-5 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Upload Shipped Build</h2>
                  <p className="text-xs text-zinc-400">Add a live project to your profile Builds tab.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setUploadBuildOpen(false)}
                  className="rounded-lg p-1.5 text-zinc-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <label className="block text-xs font-medium text-zinc-300">
                Build Name
                <input
                  required
                  minLength={3}
                  value={buildTitle}
                  onChange={(e) => setBuildTitle(e.target.value)}
                  placeholder="e.g. PromptDiff CLI"
                  className="mt-1.5 w-full border-b border-white/15 bg-transparent py-2 text-sm text-white focus:border-[#8ce619] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block text-xs font-medium text-zinc-300">
                  Category
                  <select
                    value={buildCategory}
                    onChange={(e) => setBuildCategory(e.target.value as PostCategory)}
                    className="mt-1.5 w-full border-b border-white/15 bg-[#070a06] py-2 text-sm text-white"
                  >
                    <option value="SaaS">SaaS</option>
                    <option value="AI Agents">AI Agents</option>
                    <option value="UI / Design">UI / Design</option>
                    <option value="DevTools">DevTools</option>
                    <option value="Bugs & Rescue">Bugs &amp; Rescue</option>
                  </select>
                </label>

                <label className="block text-xs font-medium text-zinc-300">
                  Version Tag
                  <input
                    value={buildVersion}
                    onChange={(e) => setBuildVersion(e.target.value)}
                    placeholder="v1.0"
                    className="mt-1.5 w-full border-b border-white/15 bg-transparent py-2 text-sm text-white"
                  />
                </label>
              </div>

              <label className="block text-xs font-medium text-zinc-300">
                What does it do?
                <textarea
                  required
                  rows={3}
                  value={buildSummary}
                  onChange={(e) => setBuildSummary(e.target.value)}
                  placeholder="Short pitch and what changed in this version..."
                  className="mt-1.5 w-full border-b border-white/15 bg-transparent py-2 text-sm text-white focus:border-[#8ce619] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-zinc-300">
                Live HTTPS URL (optional)
                <input
                  value={buildUrl}
                  onChange={(e) => setBuildUrl(e.target.value)}
                  placeholder="https://my-build.trycloudflare.com"
                  className="mt-1.5 w-full border-b border-white/15 bg-transparent py-2 text-sm text-white focus:border-[#8ce619] focus:outline-none"
                />
                {!buildUrlCheck.valid && (
                  <span className="mt-1 block text-[11px] text-rose-400">{buildUrlCheck.reason}</span>
                )}
              </label>

              <label className="block text-xs font-medium text-zinc-300">
                Stack Tags
                <input
                  value={buildStack}
                  onChange={(e) => setBuildStack(e.target.value)}
                  className="mt-1.5 w-full border-b border-white/15 bg-transparent py-2 text-sm text-white"
                />
              </label>
            </div>

            <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
              <button
                type="button"
                onClick={() => setUploadBuildOpen(false)}
                className="rounded-full px-4 py-2 text-xs text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!buildUrlCheck.valid}
                className="vibe-yellow-grad rounded-full px-6 py-2.5 text-xs font-bold disabled:opacity-50"
              >
                Publish Build
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
