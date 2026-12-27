import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Check,
  Clock,
  Globe,
  Layers,
  ShieldCheck,
  Shuffle,
  UserPlus,
  Users,
  Video,
  Zap,
} from 'lucide-react';
import { sanitizePlainText, scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { WHITEBOARD_WS_URL } from '../lib/api.js';
import {
  areAcceptedFriends,
  awardCommunityKarma,
  isBlockedBetween,
  mutateNetworkState,
  pushHumanNotification,
  useNetworkState,
} from '../lib/socialStore.js';
import {
  VIBE_CHALLENGE_CARDS,
  type MatchPartnerProfile,
  type VibeHourCheckin,
  type VibeHourStage,
} from '../lib/demoData.js';
import { getVibeBarSchedule } from '../lib/vibeBarTime.js';
import { PairCallStage, type CallChatMessage } from '../components/PairCallStage.js';

interface VibeBarPageProps {
  onAwardXp: (xp: number) => void;
}

const STAGES: { id: VibeHourStage; mins: string; title: string; summary: string }[] = [
  { id: 'checkin', mins: '5 min', title: '1. Pull Up a Stool', summary: 'Drop what you built & where you want honest eyes.' },
  { id: 'pair_1', mins: '20 min', title: '2. Pair Table', summary: 'Screen share Claude Code, Antigravity or Cursor live.' },
  { id: 'rotate', mins: '20 min', title: '3. Rotate Seat', summary: 'Meet a fresh builder & swap feedback.' },
  { id: 'wrapup', mins: '15 min', title: '4. Last Call & Friends', summary: 'Post your progress & add partners as friends.' },
];

const ICEBREAKER_TIPS = [
  'Tip: Show your messy bug first — honest feedback beats polished slides!',
  'Scale Fact: Your seat is bucketed into O(1) project shards so 1M builders match without lag.',
  'Tip: Tap the emoji bar inside the table room to send floating reactions to your partner!',
  'Rule of thumb: Always toggle "I Hid My Keys" before hitting Share Screen.',
];

interface BarEngineStats {
  activeShards: number;
  shardBucketsConfigured: number;
  waitingInQueue: number;
  totalPairsFormed: number;
  targetCapacity: number;
}

export function VibeBarPage({ onAwardXp }: VibeBarPageProps) {
  const [searchParams] = useSearchParams();
  const invitedRoom = searchParams.get('room');
  const { profile } = useAuth();
  const net = useNetworkState();

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const schedule = getVibeBarSchedule(now);

  // Sharded 1M-scale matchmaking telemetry
  const [engineStats, setEngineStats] = useState<BarEngineStats>({
    activeShards: 1,
    shardBucketsConfigured: 64,
    waitingInQueue: 0,
    totalPairsFormed: 0,
    targetCapacity: 1_000_000,
  });

  // Check-in & instant match form state
  const [projectType, setProjectType] = useState<VibeHourCheckin['project_type']>('SaaS');
  const [builtWith, setBuiltWith] = useState(profile?.primary_tools?.[0] ?? 'Claude Code');
  const [buildingSummary, setBuildingSummary] = useState('');
  const [helpNeeded, setHelpNeeded] = useState('');
  const [friendAdded, setFriendAdded] = useState<string[]>([]);

  // Sharded queue state ('lobby' | 'searching' | 'matched')
  const [matchPhase, setMatchPhase] = useState<'lobby' | 'searching' | 'matched'>(
    invitedRoom ? 'matched' : 'lobby'
  );
  const [activeShardKey, setActiveShardKey] = useState('saas-00');
  const [tipIdx, setTipIdx] = useState(0);
  const queueWsRef = useRef<WebSocket | null>(null);

  // Live Bar Table state
  const [roomId, setRoomId] = useState<string | null>(invitedRoom);
  const [partner, setPartner] = useState<MatchPartnerProfile | null>(
    invitedRoom
      ? {
          id: 'invited-table',
          username: invitedRoom,
          display_name: `@${invitedRoom}`,
          vibe: 'building',
          stack_tags: [],
          building_now: 'Live Vibe Bar table session',
          reputation_weight: 1.0,
          streak_days: 1,
        }
      : null
  );
  const [compatScore, setCompatScore] = useState(95);
  const [secondsLeft, setSecondsLeft] = useState(1200);
  const [checkpoints, setCheckpoints] = useState(0);
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [messages, setMessages] = useState<CallChatMessage[]>([
    {
      id: 'bar-init-1',
      sender: 'system',
      kind: 'chat',
      authorName: 'Vibe Bar Host',
      body: 'Cheers! You have a live table. Chat below works immediately across tabs/browsers — click Share Screen or Start Video anytime!',
      createdAt: new Date().toISOString(),
    },
  ]);

  const myHandle = profile?.username ?? 'builder';
  const myDisplayName = profile?.display_name ?? myHandle;
  const hasCheckedIn = net.vibeHour.checkins.some((c) => c.username === myHandle);
  const hasRsvped = net.vibeHour.rsvps.includes(myHandle);

  // Fetch sharded engine telemetry cleanly
  useEffect(() => {
    const loadStats = () => {
      fetch('/api/vibe-bar/stats')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data && typeof data.targetCapacity === 'number') setEngineStats(data as BarEngineStats);
        })
        .catch(() => undefined);
    };
    loadStats();
    const id = window.setInterval(loadStats, 8000);
    return () => window.clearInterval(id);
  }, []);

  // Rotate playful queue tips while searching
  useEffect(() => {
    if (matchPhase !== 'searching') return;
    const t = window.setInterval(() => setTipIdx((i) => (i + 1) % ICEBREAKER_TIPS.length), 3000);
    return () => window.clearInterval(t);
  }, [matchPhase]);

  // Timer inside live table
  useEffect(() => {
    if (matchPhase !== 'matched') return;
    const t = window.setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => window.clearInterval(t);
  }, [matchPhase]);

  // Hydrate persisted room messages on entry + listen on BroadcastChannel for instant local echo
  useEffect(() => {
    if (!roomId || matchPhase !== 'matched') return;
    fetch(`/api/rooms/${encodeURIComponent(roomId)}/messages`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { messages?: Array<{ id: string; sender_username: string; author_name: string; kind: string; body: string; created_at: string }> } | null) => {
        if (!data?.messages?.length) return;
        const hydratedMsgs: CallChatMessage[] = data.messages.map((m) => ({
          id: m.id,
          sender: m.sender_username === myHandle ? 'me' : 'partner',
          kind: (m.kind as CallChatMessage['kind']) ?? 'chat',
          authorName: m.author_name,
          body: m.body,
          createdAt: m.created_at,
        }));
        setMessages((prev) => {
          const seen = new Set(prev.map((x) => x.id));
          return [...prev, ...hydratedMsgs.filter((x) => !seen.has(x.id))];
        });
      })
      .catch(() => undefined);

    const ch = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(`vbr_chat_${roomId}`) : null;
    if (ch) {
      ch.onmessage = (evt) => {
        const incoming = evt.data as CallChatMessage & { senderHandle?: string };
        if (!incoming?.id || incoming.senderHandle === myHandle) return;
        setMessages((prev) =>
          prev.some((m) => m.id === incoming.id) ? prev : [...prev, { ...incoming, sender: 'partner' }]
        );
      };
    }
    return () => ch?.close();
  }, [roomId, matchPhase, myHandle]);

  const enterMatchedTable = (nextRoomId: string, targetUsername: string, targetDisplay: string, summary: string) => {
    queueWsRef.current?.close();
    queueWsRef.current = null;
    setRoomId(nextRoomId);
    setPartner({
      id: `tbl-${targetUsername}`,
      username: targetUsername,
      display_name: targetDisplay,
      vibe: 'building',
      stack_tags: [builtWith.toLowerCase()],
      building_now: summary || 'Building live at The Vibe Bar',
      reputation_weight: 1.5,
      streak_days: 1,
    });
    setCompatScore(95);
    setSecondsLeft(1200);
    setMatchPhase('matched');
  };

  // Sharded O(1) Real-Time Matchmaking via Push WebSocket + Fallback Poll
  const findShardedMatch = async () => {
    setMatchPhase('searching');

    let needQueueSocket = true;
    try {
      const res = await fetch('/api/vibe-bar/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: myHandle,
          display_name: myDisplayName,
          project_type: projectType,
          built_with: builtWith,
          topic: buildingSummary || helpNeeded || `Building with ${builtWith}`,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          status: 'matched' | 'waiting';
          shardKey: string;
          roomId?: string;
          partner?: { username: string; display_name: string; topic?: string; built_with?: string };
        };
        setActiveShardKey(data.shardKey || 'saas-00');
        if (data.status === 'matched' && data.roomId && data.partner) {
          needQueueSocket = false;
          enterMatchedTable(
            data.roomId,
            data.partner.username,
            data.partner.display_name,
            data.partner.topic || `Built with ${data.partner.built_with ?? 'AI tools'}`
          );
          return;
        }
      }
    } catch {
      // Server offline fallback
    }

    if (!needQueueSocket) return;

    const wsBase = WHITEBOARD_WS_URL.replace(/\/ws\/whiteboard\/?$/, '').replace(/\/$/, '');
    try {
      const qws = new WebSocket(`${wsBase}/bar-queue/${encodeURIComponent(myHandle)}`);
      queueWsRef.current = qws;
      qws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(String(evt.data)) as {
            type?: string;
            status?: string;
            roomId?: string;
            partner?: { username: string; display_name: string; topic?: string; built_with?: string };
          };
          if (msg.type === 'match-found' && msg.roomId && msg.partner) {
            enterMatchedTable(
              msg.roomId,
              msg.partner.username,
              msg.partner.display_name,
              msg.partner.topic || `Built with ${msg.partner.built_with ?? 'AI tools'}`
            );
          }
        } catch {
          // Ignore malformed WS events
        }
      };
    } catch {
      // Fallback polling below handles it cleanly
    }
  };

  // Backpressure HTTP polling fallback while waiting in queue
  useEffect(() => {
    if (matchPhase !== 'searching') return;
    const poll = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/vibe-bar/match/${encodeURIComponent(myHandle)}`);
        if (!res.ok) return;
        const data = (await res.json()) as {
          status?: string;
          roomId?: string;
          partner?: { username: string; display_name: string; topic?: string; built_with?: string };
        };
        if (data.status === 'matched' && data.roomId && data.partner) {
          enterMatchedTable(
            data.roomId,
            data.partner.username,
            data.partner.display_name,
            data.partner.topic || `Built with ${data.partner.built_with ?? 'AI tools'}`
          );
        }
      } catch {
        // Ignore poll failures
      }
    }, 2000);
    return () => window.clearInterval(poll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchPhase, myHandle]);

  const cancelSearching = async () => {
    queueWsRef.current?.close();
    queueWsRef.current = null;
    await fetch(`/api/vibe-bar/match/${encodeURIComponent(myHandle)}`, { method: 'DELETE' }).catch(() => undefined);
    setMatchPhase('lobby');
  };

  const toggleRsvp = () => {
    mutateNetworkState((prev) => {
      const exists = prev.vibeHour.rsvps.includes(myHandle);
      return {
        ...prev,
        vibeHour: {
          ...prev.vibeHour,
          rsvps: exists
            ? prev.vibeHour.rsvps.filter((u) => u !== myHandle)
            : [...prev.vibeHour.rsvps, myHandle],
        },
      };
    });
  };

  const handleCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buildingSummary.trim() || !helpNeeded.trim()) return;
    const entry: VibeHourCheckin = {
      id: crypto.randomUUID(),
      username: myHandle,
      display_name: myDisplayName,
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
        rsvps: Array.from(new Set([...prev.vibeHour.rsvps, myHandle])),
        checkins: [entry, ...prev.vibeHour.checkins.filter((c) => c.username !== myHandle)],
      },
    }));
    awardCommunityKarma(myHandle, 40, undefined, 25);
    onAwardXp(20);
    setBuildingSummary('');
    setHelpNeeded('');
  };

  const handleSendMessage = (body: string, kind: 'chat' | 'prompt_swap') => {
    const clean = sanitizePlainText(scrubSecrets(body).redactedText);
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const msg: CallChatMessage = {
      id,
      sender: 'me',
      kind,
      authorName: myDisplayName,
      body: clean,
      createdAt,
    };
    setMessages((prev) => [...prev, msg]);
    if (roomId) {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel(`vbr_chat_${roomId}`);
        ch.postMessage({ ...msg, senderHandle: myHandle });
        ch.close();
      }
      void fetch(`/api/rooms/${encodeURIComponent(roomId)}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          senderHandle: myHandle,
          authorName: myDisplayName,
          kind,
          body: clean,
          createdAt,
        }),
      }).catch(() => undefined);
    }
    onAwardXp(5);
  };

  const sendFriendReq = (target: string) => {
    if (target === myHandle || target === 'waiting-partner') return;
    mutateNetworkState((prev) => {
      if (
        prev.friendRequests.some(
          (r) => (r.from === myHandle && r.to === target) || (r.from === target && r.to === myHandle)
        )
      ) {
        return prev;
      }
      return {
        ...prev,
        friendRequests: [
          {
            id: crypto.randomUUID(),
            from: myHandle,
            to: target,
            status: 'pending',
            created_at: new Date().toISOString(),
          },
          ...prev.friendRequests,
        ],
      };
    });
    pushHumanNotification(target, myHandle, 'sent you a Friend Request from The Vibe Bar!', '/friends');
    setFriendAdded((prev) => [...prev, target]);
  };

  if (matchPhase === 'matched' && partner) {
    return (
      <PairCallStage
        roomCode={roomId ?? 'vibebar-table'}
        myHandle={myHandle}
        myDisplayName={myDisplayName}
        partnerName={partner.display_name}
        partnerHandle={partner.username}
        partnerBuilding={partner.building_now}
        compatScore={compatScore}
        messages={messages}
        activeChallenge={VIBE_CHALLENGE_CARDS[challengeIdx]!}
        secondsLeft={secondsLeft}
        checkpoints={checkpoints}
        onSendMessage={handleSendMessage}
        onReceiveRemoteMessage={(incoming) => {
          setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]));
        }}
        onSendCheers={() => {
          awardCommunityKarma(myHandle, 10, 'reactions_given', 10);
          if (partner.username && partner.username !== 'waiting-partner') {
            awardCommunityKarma(partner.username, 15, undefined, 10);
          }
        }}
        onDrawChallenge={() => setChallengeIdx((i) => (i + 1) % VIBE_CHALLENGE_CARDS.length)}
        onCheckpoint={() => {
          setCheckpoints((c) => c + 1);
          awardCommunityKarma(myHandle, 15, undefined, 10);
          onAwardXp(15);
        }}
        onLeaveRoom={() => {
          void cancelSearching();
          setMatchPhase('lobby');
        }}
        onSkipPartner={() => {
          void findShardedMatch();
        }}
        onBlockPartner={() => {
          mutateNetworkState((prev) => ({
            ...prev,
            blocks: {
              ...prev.blocks,
              [myHandle]: Array.from(new Set([...(prev.blocks[myHandle] ?? []), partner.username])),
            },
          }));
          setMatchPhase('lobby');
        }}
        onReportPartner={(reason) => {
          mutateNetworkState((prev) => ({
            ...prev,
            reports: [
              {
                id: crypto.randomUUID(),
                reporter: myHandle,
                target: partner.username,
                kind: 'live_room',
                reason,
                created_at: new Date().toISOString(),
              },
              ...prev.reports,
            ],
          }));
        }}
        onAddFriend={() => sendFriendReq(partner.username)}
        isFriendAlready={areAcceptedFriends(net, myHandle, partner.username)}
      />
    );
  }

  if (matchPhase === 'searching') {
    return (
      <main className="vibe-cork-surface flex min-h-[calc(100vh-3rem)] items-center justify-center px-4 py-12">
        <div className="vibe-paper-note animate-pop-in w-full max-w-lg rounded-2xl p-7 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#141711] bg-[#8ce619] vibe-stamp-shadow">
            <Shuffle className="h-8 w-8 animate-spin text-[#141711]" style={{ animationDuration: '2.6s' }} />
          </div>

          <div className="space-y-1.5">
            <span className="inline-block rounded bg-[#141711] px-2.5 py-0.5 font-mono text-[10px] font-black text-[#facc15]">
              SHARD #{activeShardKey.toUpperCase()} · O(1) INSTANT MATCHING
            </span>
            <h2 className="font-display text-2xl font-black text-[#141711]">
              Finding your table partner...
            </h2>
            <p className="text-xs font-medium text-neutral-700">
              Matched instantly as soon as another builder taps &quot;Find My Bar Table&quot; (in another tab or browser!).
            </p>
          </div>

          <div className="rounded-xl border-2 border-[#141711] bg-[#fffdf5] p-3.5 text-xs font-semibold text-[#141711]">
            {ICEBREAKER_TIPS[tipIdx]}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() =>
                enterMatchedTable(
                  `vb-host-${myHandle}`,
                  'waiting-partner',
                  'Your Open Table (Copy Room Link)',
                  buildingSummary || 'Ready to screen-share & swap feedback'
                )
              }
              className="rounded-xl border-2 border-[#141711] bg-[#8ce619] px-5 py-2.5 text-xs font-black text-[#141711] vibe-stamp-shadow"
            >
              Open Table &amp; Copy Invite Link
            </button>
            <button
              type="button"
              onClick={cancelSearching}
              className="rounded-xl border-2 border-[#141711] bg-white px-4 py-2.5 text-xs font-bold text-[#141711]"
            >
              Cancel
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="vibe-cork-surface min-h-[calc(100vh-3rem)] px-4 py-7 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        {/* FLAGSHIP VIBE BAR BANNER + 1M SHARD TELEMETRY */}
        <section className="vibe-paper-note animate-pop-in rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase">
                <span className="rounded bg-[#141711] px-2.5 py-1 text-[#8ce619]">
                  🍸 THE VIBE BAR · DAILY 1 HOUR ONLY
                </span>
                <span
                  className={`rounded px-2.5 py-1 ${
                    schedule.isOpenNow ? 'bg-[#8ce619] text-[#141711]' : 'bg-[#facc15] text-[#141711]'
                  }`}
                >
                  {schedule.isOpenNow ? `OPEN NOW · ${schedule.countdownText}` : `OPENS IN ${schedule.countdownText}`}
                </span>
                <span className="inline-flex items-center gap-1 rounded border border-[#141711] bg-white px-2 py-0.5 text-[#141711]">
                  <Layers className="h-3 w-3 text-[#65c80d]" />
                  {engineStats.shardBucketsConfigured} Shards · 1M Capacity Architecture
                </span>
              </div>

              <h1 className="font-display text-3xl font-black text-[#141711] sm:text-5xl">
                Pull up a stool. Build live for one electric hour.
              </h1>
              <p className="text-xs leading-relaxed text-neutral-800 sm:text-sm">
                Open daily <strong>{schedule.usWindowFormatted}</strong> (converted automatically to your country: <strong>{schedule.localStartFormatted} – {schedule.localEndFormatted}</strong>). O(1) sharded pairing, instant room chat + emoji bursts, and P2P screen share!
              </p>
            </div>

            {/* YOUR LOCAL CLOCK + INSTANT 1-ON-1 PAIR CTA */}
            <div className="w-full sm:w-80 rounded-2xl border-2 border-[#141711] bg-[#141711] p-4 text-[#f3efe4] space-y-3 vibe-stamp-lime">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#facc15]">
                <span className="inline-flex items-center gap-1 font-bold">
                  <Globe className="h-3.5 w-3.5" /> YOUR LOCAL TIME
                </span>
                <span>{schedule.localZoneName}</span>
              </div>
              <div className="text-2xl font-black text-[#8ce619]">
                {schedule.localStartFormatted} – {schedule.localEndFormatted}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={findShardedMatch}
                  className="vibe-yellow-grad flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#141711] py-2.5 text-xs font-black transition hover:-translate-y-0.5"
                >
                  <Zap className="h-3.5 w-3.5" />
                  Find My Bar Table
                </button>
                <button
                  type="button"
                  onClick={toggleRsvp}
                  className="rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-xs font-bold text-white hover:border-[#8ce619]"
                >
                  {hasRsvped ? `✔ (${net.vibeHour.rsvps.length})` : `RSVP (${net.vibeHour.rsvps.length})`}
                </button>
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] text-[#9da694]">
                <span>Queue waiting: {engineStats.waitingInQueue}</span>
                <span>Pairs today: {engineStats.totalPairsFormed}</span>
              </div>
            </div>
          </div>

          {/* WORLDWIDE COUNTRY TIME CONVERTER STRIP */}
          <div className="rounded-xl border-2 border-[#141711]/20 bg-white/75 p-3">
            <div className="mb-2 font-mono text-[10px] font-black uppercase text-neutral-700">
              DAILY 1:00 PM – 2:00 PM US TIME AROUND THE WORLD
            </div>
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {schedule.worldTimes.map((wt) => (
                <div key={wt.city} className="rounded-lg border border-[#141711]/20 bg-white px-2.5 py-1.5 text-[11px]">
                  <div className="font-bold text-[#141711]">{wt.city}</div>
                  <div className="font-mono text-[10px] text-neutral-700">{wt.window}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 4-PHASE VIBE BAR RUN OF SHOW */}
          <div className="grid gap-3 sm:grid-cols-4">
            {STAGES.map((st) => {
              const active = net.vibeHour.stage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    mutateNetworkState((prev) => ({
                      ...prev,
                      vibeHour: { ...prev.vibeHour, stage: st.id },
                    }))
                  }
                  className={`rounded-xl border-2 border-[#141711] p-3 text-left transition hover:-translate-y-0.5 ${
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

        {/* CHECK-IN SLIP & CHECKED-IN TABLES */}
        <div className="grid gap-8 lg:grid-cols-12">
          <section className="lg:col-span-5 rounded-2xl border-2 border-white/15 bg-[#121610] p-6 space-y-4 vibe-stamp-shadow">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-black text-white">5-Min Bar Check-In</h2>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8ce619]">
                <Clock className="h-3 w-3" /> +40 Karma
              </span>
            </div>
            <p className="text-xs text-[#9da694]">
              Post what you are building so builders in your project shard can hop straight to your table.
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
                      <option key={t} value={t}>{t}</option>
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
                placeholder="Where do you want honest feedback?"
                className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#8ce619] focus:outline-none"
              />

              <button
                type="submit"
                className="vibe-accent-grad w-full rounded-xl border-2 border-[#141711] py-2.5 text-xs font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
              >
                {hasCheckedIn ? 'Update My Bar Card' : 'Check In (+40 Karma)'}
              </button>
            </form>

            <div className="flex items-start gap-2 rounded-xl border border-[#8ce619]/25 bg-[#8ce619]/5 p-3 text-[11px] text-[#c6cebf]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8ce619]" />
              <span>Always tuck away <code>.env</code> secrets before clicking Share Screen.</span>
            </div>
          </section>

          <section className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-black text-white">
                <Users className="h-4 w-4 text-[#facc15]" />
                At The Vibe Bar Right Now ({net.vibeHour.checkins.length})
              </h2>
              <button
                type="button"
                onClick={findShardedMatch}
                className="font-mono text-xs font-bold text-[#8ce619] hover:underline"
              >
                Instant Shard Match →
              </button>
            </div>

            <div className="space-y-3">
              {net.vibeHour.checkins.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-white/15 bg-[#121610] p-8 text-center space-y-3">
                  <div className="font-mono text-xs font-bold text-[#facc15]">THE BAR JUST OPENED FOR YOUR GROUP</div>
                  <p className="text-xs text-[#9da694]">
                    Drop your check-in on the left (+40 Karma), or click &quot;Find My Bar Table&quot; to get paired 1-on-1 immediately!
                  </p>
                </div>
              ) : (
                net.vibeHour.checkins.map((c) => {
                  const isSelf = c.username === myHandle;
                  const handles = [myHandle, c.username].sort().join('-');
                  return (
                    <div
                      key={c.id}
                      className="rounded-xl border-2 border-white/12 bg-[#121610] p-4 flex flex-wrap items-start justify-between gap-4 vibe-stamp-shadow transition hover:border-[#8ce619]/40"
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
                        <p className="text-[11px] text-[#9da694]">Wants feedback on: {c.help_needed}</p>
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
                            onClick={() => enterMatchedTable(`vb-${handles}`, c.username, c.display_name, c.building_summary)}
                            className="vibe-accent-grad inline-flex items-center gap-1 rounded-lg border-2 border-[#141711] px-3 py-1.5 text-[11px] font-black"
                          >
                            <Video className="h-3 w-3" />
                            Join Table
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
