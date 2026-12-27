import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Clock,
  ShieldCheck,
  UserPlus,
  Users,
  Video,
} from 'lucide-react';
import { sanitizePlainText } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import {
  awardUserCoins,
  mutateNetworkState,
  pushHumanNotification,
  useNetworkState,
} from '../lib/socialStore.js';
import type { VibeHourCheckin, VibeHourStage } from '../lib/demoData.js';

interface VibeHourPageProps {
  onAwardXp: (xp: number) => void;
}

const STAGES: { id: VibeHourStage; mins: string; title: string; summary: string }[] = [
  { id: 'checkin', mins: '5 min', title: '1. Check In', summary: 'Say what you built & where you need help.' },
  { id: 'pair_1', mins: '20 min', title: '2. Pair Up', summary: 'Matched by project type. Swap screens & honest feedback.' },
  { id: 'rotate', mins: '20 min', title: '3. Rotate', summary: 'Meet a second builder & compare progress.' },
  { id: 'wrapup', mins: '15 min', title: '4. Wrap Up', summary: 'Post update to Homepage & add friends.' },
];

export function VibeHourPage({ onAwardXp }: VibeHourPageProps) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const net = useNetworkState();

  const [projectType, setProjectType] = useState<VibeHourCheckin['project_type']>('SaaS');
  const [builtWith, setBuiltWith] = useState(profile?.primary_tools?.[0] ?? 'Claude Code');
  const [buildingSummary, setBuildingSummary] = useState('');
  const [helpNeeded, setHelpNeeded] = useState('');
  const [friendAdded, setFriendAdded] = useState<string[]>([]);

  const myHandle = profile?.username ?? 'guest';
  const hasCheckedIn = net.vibeHour.checkins.some((c) => c.username === myHandle);
  const hasRsvped = net.vibeHour.rsvps.includes(myHandle);

  const toggleRsvp = () => {
    if (!profile) return;
    mutateNetworkState((prev) => {
      const exists = prev.vibeHour.rsvps.includes(profile.username);
      return {
        ...prev,
        vibeHour: {
          ...prev.vibeHour,
          rsvps: exists
            ? prev.vibeHour.rsvps.filter((u) => u !== profile.username)
            : [...prev.vibeHour.rsvps, profile.username],
        },
      };
    });
  };

  const handleCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !buildingSummary.trim() || !helpNeeded.trim()) return;
    const entry: VibeHourCheckin = {
      id: crypto.randomUUID(),
      username: profile.username,
      display_name: profile.display_name,
      project_type: projectType,
      built_with: builtWith,
      building_summary: sanitizePlainText(buildingSummary),
      help_needed: sanitizePlainText(helpNeeded),
      created_at: new Date().toISOString(),
    };
    mutateNetworkState((prev) => ({
      ...prev,
      vibeHour: {
        ...prev.vibeHour,
        rsvps: Array.from(new Set([...prev.vibeHour.rsvps, profile.username])),
        checkins: [entry, ...prev.vibeHour.checkins.filter((c) => c.username !== profile.username)],
      },
    }));
    awardUserCoins(profile.username, 20);
    onAwardXp(20);
    setBuildingSummary('');
    setHelpNeeded('');
  };

  const setStage = (stage: VibeHourStage) => {
    mutateNetworkState((prev) => ({
      ...prev,
      vibeHour: { ...prev.vibeHour, stage },
    }));
  };

  const sendFriendReq = (target: string) => {
    if (!profile || target === profile.username) return;
    mutateNetworkState((prev) => {
      if (
        prev.friendRequests.some(
          (r) => (r.from === profile.username && r.to === target) || (r.from === target && r.to === profile.username)
        )
      ) {
        return prev;
      }
      return {
        ...prev,
        friendRequests: [
          {
            id: crypto.randomUUID(),
            from: profile.username,
            to: target,
            status: 'pending',
            created_at: new Date().toISOString(),
          },
          ...prev.friendRequests,
        ],
      };
    });
    pushHumanNotification(target, profile.username, 'sent you a Friend Request from Weekly Vibe Hour!', '/friends');
    setFriendAdded((prev) => [...prev, target]);
  };

  const pairIntoLiveRoom = (partnerHandle: string) => {
    const handles = [myHandle, partnerHandle].sort().join('-');
    const slug = `vh-${handles}`;
    navigate(`/match?room=${encodeURIComponent(slug)}`);
  };

  return (
    <main className="vibe-cork-surface min-h-[calc(100vh-3rem)] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header Ticket Strip */}
        <section className="vibe-paper-note rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase">
                <span className="rounded bg-[#141711] px-2 py-0.5 text-[#8ce619]">
                  WEEKLY VIBE HOUR · 30 SEATS MAX
                </span>
                <span className="rounded bg-[#facc15] px-2 py-0.5 text-[#141711]">
                  HUMAN HOST ONLINE: @{net.vibeHour.hostUsername}
                </span>
              </div>
              <h1 className="font-display text-3xl font-black text-[#141711] sm:text-4xl">
                Friday Builder Vibe Hour
              </h1>
              <p className="text-xs leading-relaxed text-neutral-800 sm:text-sm">
                One shared 60-minute window so rooms never feel empty. Check in for 5 minutes, pair up by project type for two 20-minute screen shares, and wrap up with friends &amp; real feedback.
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button
                type="button"
                onClick={toggleRsvp}
                className={`rounded-xl border-2 border-[#141711] px-5 py-2.5 text-xs font-black vibe-stamp-shadow transition ${
                  hasRsvped ? 'bg-[#8ce619] text-[#141711]' : 'bg-[#facc15] text-[#141711] hover:bg-[#8ce619]'
                }`}
              >
                {hasRsvped ? `✔ Seat Reserved (${net.vibeHour.rsvps.length}/30)` : `Reserve Seat (${net.vibeHour.rsvps.length}/30)`}
              </button>
              <span className="font-mono text-[10px] text-neutral-700">
                Nobody waits alone — host pairs stragglers manually
              </span>
            </div>
          </div>

          {/* Interactive 4-Phase Timeline */}
          <div className="mt-6 grid gap-3 sm:grid-cols-4">
            {STAGES.map((st) => {
              const active = net.vibeHour.stage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStage(st.id)}
                  className={`rounded-xl border-2 border-[#141711] p-3 text-left transition ${
                    active ? 'bg-[#141711] text-[#f3efe4] vibe-stamp-lime' : 'bg-[#fffdf5] text-[#141711] hover:bg-[#e7f9cf]'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold">
                    <span className={active ? 'text-[#facc15]' : 'text-neutral-600'}>{st.mins}</span>
                    {active && <span className="text-[#8ce619]">NOW</span>}
                  </div>
                  <div className="mt-1 text-sm font-black">{st.title}</div>
                  <div className={`mt-1 text-[11px] ${active ? 'text-[#c6cebf]' : 'text-neutral-700'}`}>
                    {st.summary}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Check-In Slip (5 min) */}
          <section className="lg:col-span-5 rounded-2xl border-2 border-white/15 bg-[#121610] p-6 space-y-4 vibe-stamp-shadow">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-black text-white">5-Min Check-In Card</h2>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8ce619]">
                <Clock className="h-3 w-3" /> +20 Coins
              </span>
            </div>
            <p className="text-xs text-[#9da694]">
              Drop what you&apos;re building so we can match your 20-minute pair &amp; rotation by project type.
            </p>

            <form onSubmit={handleCheckIn} className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="text-[10px] font-mono uppercase text-[#9da694]">
                  Project Type
                  <select
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value as VibeHourCheckin['project_type'])}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0b0d0a] px-2.5 py-2 text-xs text-white"
                  >
                    <option value="SaaS">SaaS</option>
                    <option value="Game">Game</option>
                    <option value="CLI / Tool">CLI / Tool</option>
                    <option value="AI Agent">AI Agent</option>
                  </select>
                </label>

                <label className="text-[10px] font-mono uppercase text-[#9da694]">
                  Built With
                  <select
                    value={builtWith}
                    onChange={(e) => setBuiltWith(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0b0d0a] px-2.5 py-2 text-xs text-white"
                  >
                    {['Claude Code', 'Antigravity', 'Cursor', 'Lovable', 'Bolt.new', 'Windsurf'].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <input
                required
                value={buildingSummary}
                onChange={(e) => setBuildingSummary(e.target.value)}
                placeholder="What are you building in 1 line?"
                className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#8ce619] focus:outline-none"
              />

              <textarea
                required
                rows={2}
                value={helpNeeded}
                onChange={(e) => setHelpNeeded(e.target.value)}
                placeholder="Where do you need blunt feedback or help today?"
                className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#8ce619] focus:outline-none"
              />

              <button
                type="submit"
                className="vibe-accent-grad w-full rounded-xl border-2 border-[#141711] py-2.5 text-xs font-black vibe-stamp-shadow transition hover:opacity-95"
              >
                {hasCheckedIn ? 'Update My Check-In Card' : 'Check In for Vibe Hour'}
              </button>
            </form>

            <div className="flex items-start gap-2 rounded-xl border border-[#8ce619]/25 bg-[#8ce619]/5 p-3 text-[11px] text-[#c6cebf]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8ce619]" />
              <span>
                Remember: hide <code>.env</code> secrets &amp; API keys before screen sharing in Live Rooms.
              </span>
            </div>
          </section>

          {/* Right: Checked-In Builders Table */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-black text-white">
                <Users className="h-4 w-4 text-[#facc15]" />
                Builders in This Vibe Hour ({net.vibeHour.checkins.length})
              </h2>
              <Link to="/match" className="font-mono text-xs font-bold text-[#8ce619] hover:underline">
                Open Live Room Lobby <ArrowRight className="inline h-3 w-3" />
              </Link>
            </div>

            <div className="space-y-3">
              {net.vibeHour.checkins.map((c) => {
                const isSelf = c.username === myHandle;
                return (
                  <div
                    key={c.id}
                    className="rounded-xl border-2 border-white/12 bg-[#121610] p-4 flex flex-wrap items-start justify-between gap-4 vibe-stamp-shadow"
                  >
                    <div className="space-y-1.5 max-w-md">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Link to={`/u/${c.username}`} className="font-black text-white hover:text-[#8ce619]">
                          {c.display_name} (@{c.username})
                        </Link>
                        <span className="rounded bg-[#facc15] px-1.5 py-0.5 font-mono text-[10px] font-black text-[#141711]">
                          {c.project_type}
                        </span>
                        <span className="rounded border border-[#8ce619]/35 bg-[#8ce619]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#8ce619]">
                          Built with {c.built_with}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#f3efe4]">{c.building_summary}</p>
                      <p className="text-[11px] text-[#9da694]">Needs feedback on: {c.help_needed}</p>
                    </div>

                    {!isSelf && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => sendFriendReq(c.username)}
                          disabled={friendAdded.includes(c.username)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#0b0d0a] px-2.5 py-1.5 text-[11px] font-semibold text-[#f3efe4] hover:border-[#facc15] disabled:opacity-50"
                        >
                          {friendAdded.includes(c.username) ? (
                            <Check className="h-3 w-3 text-[#8ce619]" />
                          ) : (
                            <UserPlus className="h-3 w-3 text-[#facc15]" />
                          )}
                          {friendAdded.includes(c.username) ? 'Sent' : 'Friend'}
                        </button>
                        <button
                          type="button"
                          onClick={() => pairIntoLiveRoom(c.username)}
                          className="vibe-accent-grad inline-flex items-center gap-1 rounded-lg border-2 border-[#141711] px-3 py-1.5 text-[11px] font-black"
                        >
                          <Video className="h-3 w-3" />
                          Pair Screen Share
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
