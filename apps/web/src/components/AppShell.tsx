import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  Clock,
  Coins,
  Crown,
  Flame,
  Handshake,
  Layers,
  Lightbulb,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Radio,
  Smartphone,
  Terminal,
  Trophy,
  UserCheck,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { computeKarmaTier, mutateNetworkState, useDbStatus, useNetworkState } from '../lib/socialStore.js';
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';
import { sanitizePlainText } from '@viberoom/shared';

interface AppShellProps {
  children: React.ReactNode;
  onNewSession: () => void;
  vibeXp: number;
}

const CORE_SECTIONS = [
  {
    to: '/vibe-bar',
    label: 'The Vibe Bar',
    sub: 'Daily 1h live room & pairs',
    icon: Clock,
    match: (p: string) => p.startsWith('/vibe-bar') || p.startsWith('/vibe-hour') || p.startsWith('/match'),
  },
  {
    to: '/',
    label: 'Homepage',
    sub: 'Spotlight, Built-With & Roasts',
    icon: MessageSquare,
    match: (p: string) => p === '/' || p === '/home' || p === '/community',
  },
  {
    to: '/dashboard',
    label: 'Showcase & Karma',
    sub: 'Level up -> Top of Home',
    icon: Crown,
    match: (p: string) => p.startsWith('/dashboard'),
  },
  {
    to: '/arcade',
    label: 'App Lab & Squads',
    sub: 'Live games, sandboxes & squads',
    icon: Layers,
    match: (p: string) => p.startsWith('/arcade'),
  },
  {
    to: '/ideas',
    label: 'Ideas & Roadmap',
    sub: 'Propose & nominate features',
    icon: Lightbulb,
    match: (p: string) => p.startsWith('/ideas'),
  },
  {
    to: '/friends',
    label: 'Friends & Partners',
    sub: 'Accepted DM & co-builders',
    icon: Handshake,
    match: (p: string) => p.startsWith('/friends'),
  },
  {
    to: '/hackathon',
    label: 'Weekly Hackathon',
    sub: 'Free theme · keep 100% IP',
    icon: Trophy,
    match: (p: string) => p.startsWith('/hackathon'),
  },
  {
    to: '/craft',
    label: 'VibeCraft',
    sub: 'Prompts & system drills',
    icon: Terminal,
    match: (p: string) => p.startsWith('/craft') || p.startsWith('/studio'),
  },
] as const;

export function AppShell({ children, onNewSession }: AppShellProps) {
  const { user, profile, setAuthModalOpen, signOut } = useAuth();
  const net = useNetworkState();
  const dbStatus = useDbStatus();
  const barSchedule = getVibeBarSchedule();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pocketOpen, setPocketOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [ideaDraft, setIdeaDraft] = useState('');
  const [ideaTool, setIdeaTool] = useState('Claude Code');

  const myHandle = profile?.username ?? '';
  const myUser = myHandle ? net.users[myHandle] : undefined;
  const myCoins = myUser?.vibe_coins ?? 50;
  const myKarma = myUser?.karma_score ?? 0;
  const myTier = computeKarmaTier(myKarma);
  const realBuilderCount = Object.keys(net.users).length;

  const myNotifs = net.notifications.filter((n) => n.recipient === myHandle);
  const unreadNotifs = myNotifs.filter((n) => !n.read).length;
  const myIdeas = net.companionIdeas.filter((i) => i.username === myHandle);

  const savePocketIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaDraft.trim() || !myHandle) return;
    mutateNetworkState((prev) => ({
      ...prev,
      companionIdeas: [
        {
          id: crypto.randomUUID(),
          username: myHandle,
          note: sanitizePlainText(ideaDraft),
          built_with_hint: ideaTool,
          created_at: new Date().toISOString(),
        },
        ...prev.companionIdeas,
      ],
    }));
    setIdeaDraft('');
  };

  const markNotifsRead = () => {
    setNotifOpen((o) => !o);
    mutateNetworkState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.recipient === myHandle ? { ...n, read: true } : n
      ),
    }));
  };

  const sidebarContent = (
    <div className="vibe-kraft-board flex h-full flex-col justify-between text-[#f3efe4]">
      <div className="space-y-4 p-3.5">
        <div className="flex items-center justify-between px-1 pt-0.5">
          <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5">
            <span className="vibe-accent-grad flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#141711] vibe-stamp-shadow">
              <Radio className="h-4 w-4" />
            </span>
            {!collapsed && (
              <div>
                <span className="font-display text-base font-black tracking-tight text-white">VibeRoom</span>
                <span className="ml-1.5 rounded bg-[#facc15] px-1 py-0.5 font-mono text-[8px] font-black text-[#141711]">
                  CLUB
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden rounded-lg border border-white/10 bg-[#141712] p-1.5 text-[#9da694] transition hover:border-[#8ce619] hover:text-white lg:inline-flex"
          >
            {collapsed ? <PanelLeftOpen className="h-3.5 w-3.5" /> : <PanelLeftClose className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!collapsed && (
          <Link
            to="/vibe-bar"
            onClick={() => setMobileOpen(false)}
            className="vibe-paper-note vibe-tape-strip vibe-tilt-card tilt-n1 vibe-zine-cut block p-2.5"
          >
            <div className="flex items-center justify-between font-mono text-[9px] font-black uppercase text-neutral-700">
              <span>VIBE BAR · 1–2 PM ET</span>
              <span className="rounded bg-[#141711] px-1.5 py-0.5 text-[#8ce619]">
                {barSchedule.isOpenNow ? 'OPEN' : barSchedule.localStartFormatted}
              </span>
            </div>
            <div className="mt-1 font-mono text-[10px] font-bold text-[#141711]">
              {barSchedule.isOpenNow ? barSchedule.countdownText : `Opens in ${barSchedule.countdownText}`}
            </div>
          </Link>
        )}

        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            if (user || profile) onNewSession();
            else setAuthModalOpen(true);
          }}
          className="vibe-yellow-grad flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#141711] px-3 py-2 text-xs font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
        >
          <Plus className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Showcase / New Room</span>}
        </button>

        <nav className="space-y-1.5" aria-label="Core sections">
          {!collapsed && (
            <div className="px-1 pb-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-[#9da694]">
              Club Spaces
            </div>
          )}
          {CORE_SECTIONS.map((item) => {
            const active = item.match(location.pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center gap-3 px-2.5 py-2 transition ${
                  active
                    ? 'vibe-zine-cut tilt-n05 border-2 border-[#141711] bg-[#8ce619] text-[#141711] vibe-stamp-shadow'
                    : 'rounded-xl border border-transparent text-[#c6cebf] hover:border-white/15 hover:bg-[#171b14] hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition ${
                    active ? 'text-[#141711]' : 'text-[#8ce619] group-hover:text-[#facc15]'
                  }`}
                />
                {!collapsed && (
                  <div className="min-w-0">
                    <div className={`truncate text-[13px] leading-tight ${active ? 'font-black' : 'font-semibold'}`}>
                      {item.label}
                    </div>
                    <div className={`truncate text-[10px] ${active ? 'font-semibold text-[#141711]/80' : 'text-[#8e9885]'}`}>
                      {item.sub}
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="pt-1">
            <div className="flex items-center justify-between px-1 pb-1.5 font-mono text-[9px] font-bold uppercase tracking-widest text-[#9da694]">
              <span>Showcase Apps ({net.builds.length})</span>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="text-[#facc15] hover:underline">
                Pin Yours
              </Link>
            </div>
            {net.builds.length === 0 ? (
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl border border-dashed border-white/15 bg-[#121610] px-3 py-2 text-[11px] text-[#9da694] hover:border-[#8ce619] hover:text-white"
              >
                No apps showcased yet — claim Slot #1!
              </Link>
            ) : (
              <div className="space-y-1">
                {net.builds.slice(0, 4).map((b) => (
                  <Link
                    key={b.id}
                    to={`/u/${b.username}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#121610] px-2.5 py-1.5 text-xs text-[#f3efe4] hover:border-[#8ce619]"
                  >
                    <span className="truncate font-semibold">{b.title}</span>
                    <span className="font-mono text-[10px] text-[#8ce619]">@{b.username}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="border-t-2 border-white/10 bg-[#0d100c] p-3 space-y-2.5">
        {!collapsed && (
          <Link
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl border-2 border-[#facc15]/35 bg-[#141812] px-3 py-2 text-[11px] transition hover:border-[#facc15]"
          >
            <div className="flex items-center justify-between font-mono">
              <span className="flex items-center gap-1 font-bold text-[#8ce619]">
                <Flame className="h-3.5 w-3.5" />
                {myKarma} Karma ({myTier.multiplier.toFixed(1)}x)
              </span>
              <span className="flex items-center gap-1 font-bold text-[#facc15]" title="Non-cashout coins">
                <Coins className="h-3.5 w-3.5" />
                {myCoins}
              </span>
            </div>
            <div className="mt-1 font-mono text-[9px] text-[#9da694]">
              Lv {myTier.level} {myTier.tierName} · Tap to boost app
            </div>
          </Link>
        )}

        {profile ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-white/15 bg-[#141712] px-2.5 py-2 vibe-stamp-shadow">
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className="flex min-w-0 flex-1 items-center gap-2 hover:opacity-90"
            >
              <span className="vibe-accent-grad flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#141711] text-xs font-black">
                {(profile.display_name?.[0] ?? profile.username[0] ?? 'V').toUpperCase()}
              </span>
              {!collapsed && (
                <div className="min-w-0">
                  <div className="truncate text-xs font-black text-white">@{profile.username}</div>
                  <div className="truncate font-mono text-[10px] text-[#8ce619]">
                    {profile.vibe_frequency.replace('_', ' ')}
                  </div>
                </div>
              )}
            </Link>
            {!collapsed && (
              <button
                type="button"
                onClick={signOut}
                title="Sign out"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#8ce619]/40 bg-[#141712] px-3 py-2 text-xs font-bold text-white"
          >
            <UserCheck className="h-3.5 w-3.5 text-[#8ce619]" />
            {!collapsed && <span>Sign in · Build Profile</span>}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0b0d0a] text-[#f3efe4]">
      <aside
        className={`hidden shrink-0 border-r-2 border-[#f3eedc]/12 transition-all duration-200 lg:block ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-68 border-r-2 border-[#f3eedc]/15">{sidebarContent}</div>
          <div className="flex-1 bg-black/70 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b-2 border-[#f3eedc]/10 bg-[#0d100c]/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-1.5 text-zinc-300 hover:bg-white/10 hover:text-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="flex items-center gap-2 font-mono text-[11px] text-[#c6cebf]">
              <span className="animate-soft-pulse inline-block h-2 w-2 rounded-full bg-[#8ce619]" />
              <span>
                {realBuilderCount} real builder{realBuilderCount === 1 ? '' : 's'}
              </span>
              <span className="hidden text-zinc-600 sm:inline">·</span>
              <span className="hidden text-[#8ce619] sm:inline">
                {dbStatus.connected ? `SQLite DB v${dbStatus.version}` : 'Local Sync'}
              </span>
              <span className="hidden text-zinc-600 md:inline">·</span>
              <span className="hidden text-[#facc15] md:inline">
                Vibe Bar: {barSchedule.localStartFormatted}–{barSchedule.localEndFormatted}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPocketOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#141712] px-2.5 py-1 text-[11px] font-semibold text-[#f3efe4] hover:border-[#8ce619]"
              title="Companion Pocket App: save ideas & see who is live"
            >
              <Smartphone className="h-3 w-3 text-[#8ce619]" />
              <span className="hidden sm:inline">Companion</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={markNotifsRead}
                className="relative rounded-lg border border-white/15 bg-[#141712] p-1.5 text-zinc-300 hover:border-[#facc15] hover:text-white"
                title="Human-only notifications"
                aria-label="Notifications"
              >
                <Bell className="h-3.5 w-3.5" />
                {unreadNotifs > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#facc15] px-1 text-[9px] font-black text-[#141711]">
                    {unreadNotifs}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border-2 border-[#f3eedc]/20 bg-[#121610] p-3 text-xs shadow-2xl z-50 vibe-stamp-shadow">
                  <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5 font-mono text-[10px] font-bold text-[#8ce619]">
                    <span>REAL-PEOPLE NOTIFICATIONS</span>
                    <button type="button" onClick={() => setNotifOpen(false)}>
                      <X className="h-3.5 w-3.5 text-zinc-400" />
                    </button>
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {myNotifs.map((n) => (
                      <Link
                        key={n.id}
                        to={n.link}
                        onClick={() => setNotifOpen(false)}
                        className="block rounded-lg border border-white/10 bg-[#0b0d0a] p-2 hover:border-[#8ce619]"
                      >
                        <strong className="text-[#facc15]">@{n.actor}</strong>{' '}
                        <span className="text-[#f3efe4]">{n.text}</span>
                      </Link>
                    ))}
                    {myNotifs.length === 0 && (
                      <p className="py-4 text-center text-zinc-500">
                        Quiet for now — notifications fire only from real user actions.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {profile && (
              <Link
                to="/profile"
                className="hidden items-center gap-1.5 rounded-lg border border-white/15 bg-[#141712] px-3 py-1 text-[11px] font-semibold text-white hover:border-[#8ce619] sm:inline-flex"
              >
                <Layers className="h-3 w-3 text-[#8ce619]" />
                @{profile.username}
              </Link>
            )}
            <Link
              to="/vibe-bar"
              className="vibe-yellow-grad inline-flex items-center gap-1.5 rounded-lg border-2 border-[#141711] px-3.5 py-1 text-[11px] font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
            >
              <Video className="h-3 w-3" />
              The Vibe Bar
            </Link>
          </div>
        </header>

        <div className="flex-1">{children}</div>
      </div>

      {pocketOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-sm flex-col border-l-2 border-[#f3eedc]/15 bg-[#0b0d0a] p-5 space-y-5 overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="font-mono text-[10px] font-bold text-[#8ce619]">COMPANION POCKET MODE</div>
                <h3 className="text-base font-black text-white">Capture Ideas Away From Laptop</h3>
              </div>
              <button type="button" onClick={() => setPocketOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#121610] p-3 text-xs space-y-1.5">
              <div className="font-mono text-[10px] font-bold text-[#facc15]">REAL BUILDERS JOINED ({realBuilderCount})</div>
              <div className="flex flex-wrap gap-1.5">
                {Object.values(net.users).slice(0, 6).map((u) => (
                  <Link
                    key={u.username}
                    to={`/u/${u.username}`}
                    onClick={() => setPocketOpen(false)}
                    className="rounded-full border border-[#8ce619]/30 bg-[#8ce619]/10 px-2 py-0.5 font-mono text-[10px] text-[#8ce619]"
                  >
                    @{u.username}
                  </Link>
                ))}
                {realBuilderCount === 0 && (
                  <span className="text-zinc-500">Sign in to appear here!</span>
                )}
              </div>
            </div>

            <form onSubmit={savePocketIdea} className="space-y-2.5">
              <textarea
                required
                rows={3}
                value={ideaDraft}
                onChange={(e) => setIdeaDraft(e.target.value)}
                placeholder="Jot down an app idea before you forget..."
                className="w-full rounded-xl border border-white/15 bg-[#121610] p-3 text-xs text-white focus:border-[#8ce619] focus:outline-none"
              />
              <div className="flex gap-2">
                <select
                  value={ideaTool}
                  onChange={(e) => setIdeaTool(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#121610] px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="Claude Code">Claude Code</option>
                  <option value="Antigravity">Antigravity</option>
                  <option value="Cursor">Cursor</option>
                  <option value="Lovable">Lovable</option>
                </select>
                <button type="submit" className="vibe-yellow-grad flex-1 rounded-lg border-2 border-[#141711] py-1.5 text-xs font-black">
                  Save Idea
                </button>
              </div>
            </form>

            <div className="space-y-2">
              <div className="font-mono text-[10px] uppercase text-zinc-500">Saved Idea Notebook ({myIdeas.length})</div>
              {myIdeas.map((idea) => (
                <div key={idea.id} className="vibe-paper-note rounded-xl p-3 text-xs">
                  <div className="font-mono text-[9px] font-bold text-neutral-700">{idea.built_with_hint}</div>
                  <p className="mt-0.5 font-semibold text-[#141711]">{idea.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
