import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Users, Video } from 'lucide-react';
import { sanitizePlainText, scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { supabase } from '../lib/supabase.js';
import {
  areAcceptedFriends,
  isBlockedBetween,
  loadNetworkState,
  mutateNetworkState,
  pushHumanNotification,
  useNetworkState,
} from '../lib/socialStore.js';
import { PairCallStage, type CallChatMessage } from '../components/PairCallStage.js';
import {
  DEMO_MATCH_PARTNERS,
  VIBE_CHALLENGE_CARDS,
  type MatchPartnerProfile,
} from '../lib/demoData.js';

interface PairMatchPageProps {
  onAwardXp: (xp: number) => void;
}

const VIBE_MODES = [
  { id: 'building', label: 'Building Flow' },
  { id: 'stuck', label: 'Stuck Rescue' },
  { id: 'brainstorm', label: 'Idea Jam' },
  { id: 'roast_ux', label: 'Roast My UX' },
] as const;

const POPULAR_STACKS = ['react', 'typescript', 'tailwind', 'supabase', 'cursor', 'claude-code', 'workers', 'postgres'];

export function PairMatchPage({ onAwardXp }: PairMatchPageProps) {
  const [searchParams] = useSearchParams();
  const invitedRoom = searchParams.get('room');
  const { user, profile } = useAuth();
  const net = useNetworkState();

  const [phase, setPhase] = useState<'lobby' | 'searching' | 'matched'>(invitedRoom ? 'matched' : 'lobby');
  const [vibe, setVibe] = useState<'building' | 'stuck' | 'brainstorm' | 'roast_ux'>('building');
  const [selectedTags, setSelectedTags] = useState<string[]>(['react', 'tailwind', 'supabase']);
  const [topic, setTopic] = useState('');

  const [roomId, setRoomId] = useState<string | null>(invitedRoom);
  const [partner, setPartner] = useState<MatchPartnerProfile | null>(
    invitedRoom ? DEMO_MATCH_PARTNERS[0]! : null
  );
  const [compatScore, setCompatScore] = useState(92);
  const [messages, setMessages] = useState<CallChatMessage[]>([
    {
      id: 'init-1',
      sender: 'partner',
      kind: 'chat',
      authorName: DEMO_MATCH_PARTNERS[0]!.display_name,
      body: 'Hey! Ready to share screens or swap prompts whenever you want.',
      createdAt: new Date().toISOString(),
    },
  ]);

  const [secondsLeft, setSecondsLeft] = useState(900);
  const [checkpoints, setCheckpoints] = useState(0);
  const [challengeIdx, setChallengeIdx] = useState(0);

  useEffect(() => {
    if (phase !== 'matched') return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (!roomId || phase !== 'matched') return;
    const ch = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(`vbr_chat_${roomId}`) : null;
    if (ch) {
      ch.onmessage = (evt) => {
        const incoming = evt.data as CallChatMessage & { senderHandle?: string };
        if (!incoming?.id || incoming.senderHandle === (profile?.username ?? 'me')) return;
        setMessages((prev) =>
          prev.some((m) => m.id === incoming.id)
            ? prev
            : [
                ...prev,
                {
                  ...incoming,
                  sender: 'partner',
                },
              ]
        );
      };
    }
    return () => ch?.close();
  }, [roomId, phase, profile?.username]);

  useEffect(() => {
    if (!supabase || !roomId || !user) return;
    const ch = supabase
      .channel(`match-room:${roomId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'match_messages', filter: `room_id=eq.${roomId}` },
        (payload) => {
          const row = payload.new as {
            id: string;
            sender_id: string;
            kind: CallChatMessage['kind'];
            body: string;
            created_at: string;
          };
          if (row.sender_id === user.id) return;
          setMessages((prev) => [
            ...prev,
            {
              id: row.id,
              sender: 'partner',
              kind: row.kind,
              authorName: partner?.display_name ?? 'Partner',
              body: row.body,
              createdAt: row.created_at,
            },
          ]);
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(ch);
    };
  }, [roomId, user, partner]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : prev.length < 6 ? [...prev, tag] : prev
    );
  };

  const connectWithPartner = (chosen: MatchPartnerProfile, score: number, roomSlug?: string) => {
    setRoomId(roomSlug ?? `pair-${Math.random().toString(36).slice(2, 8)}`);
    setPartner(chosen);
    setCompatScore(score);
    setSecondsLeft(900);
    setCheckpoints(0);
    setMessages([
      {
        id: 'sys-1',
        sender: 'system',
        kind: 'challenge',
        authorName: 'VibeConnect',
        body: `Matched with @${chosen.username} (${score}% stack match). Click "Start Video" or "Share Screen" in the bottom dock.`,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'p-greet',
        sender: 'partner',
        kind: 'chat',
        authorName: chosen.display_name,
        body: `Hey! Currently working on: "${chosen.building_now}". Want to hop on screen share?`,
        createdAt: new Date().toISOString(),
      },
    ]);
    setPhase('matched');
  };

  // Watch cross-tab matchQueue while searching so 2 signed-in tabs pair automatically!
  useEffect(() => {
    if (phase !== 'searching' || !profile) return;
    const myEntry = net.matchQueue.find(
      (q) => q.username === profile.username && q.matchedRoomId && q.matchedPartner
    );
    if (myEntry?.matchedRoomId && myEntry.matchedPartner) {
      const partnerDir = net.users[myEntry.matchedPartner];
      connectWithPartner(
        {
          id: myEntry.matchedPartner,
          username: myEntry.matchedPartner,
          display_name: partnerDir?.display_name ?? myEntry.matchedPartner,
          vibe,
          stack_tags: partnerDir?.stack_skills ?? selectedTags,
          building_now: partnerDir?.bio ?? 'Paired live across VibeRoom',
          reputation_weight: partnerDir?.reputation_weight ?? 1.25,
          streak_days: 1,
        },
        96,
        myEntry.matchedRoomId
      );
      mutateNetworkState((prev) => ({
        ...prev,
        matchQueue: prev.matchQueue.filter((q) => q.username !== profile.username),
      }));
    }
  }, [phase, net.matchQueue, net.users, profile, vibe, selectedTags]);

  const handleFindMatch = async () => {
    setPhase('searching');

    // 1. Check Supabase live RPC if configured
    if (supabase && user) {
      const cleanTopic = scrubSecrets(sanitizePlainText(topic)).redactedText;
      const { data } = await supabase.rpc('join_and_match_player', {
        p_vibe: vibe,
        p_stack_tags: selectedTags,
        p_topic: cleanTopic,
      });
      const match = (data as Array<{
        room_id: string | null;
        partner_id: string | null;
        compatibility_score: number;
        status: string;
      }> | null)?.[0];

      if (match?.status === 'matched' && match.room_id) {
        connectWithPartner(
          {
            id: match.partner_id ?? 'live-partner',
            username: 'paired_builder',
            display_name: 'Matched Builder',
            vibe,
            stack_tags: selectedTags,
            building_now: 'Live matched session — start video or share screen below.',
            reputation_weight: 1.5,
            streak_days: 4,
          },
          match.compatibility_score,
          match.room_id
        );
        return;
      }
    }

    // 2. Check cross-tab waiting queue for another signed-in local user
    if (profile) {
      const current = loadNetworkState();
      const now = Date.now();
      const waitingPeer = current.matchQueue.find(
        (q) =>
          q.username !== profile.username &&
          !q.matchedRoomId &&
          now - q.joinedAt < 120_000
      );

      if (waitingPeer) {
        const sharedRoom = `pair-${[profile.username, waitingPeer.username].sort().join('-')}`;
        mutateNetworkState((prev) => ({
          ...prev,
          matchQueue: prev.matchQueue.map((q) =>
            q.username === waitingPeer.username
              ? { ...q, matchedRoomId: sharedRoom, matchedPartner: profile.username }
              : q
          ),
        }));
        const peerInfo = current.users[waitingPeer.username];
        connectWithPartner(
          {
            id: waitingPeer.username,
            username: waitingPeer.username,
            display_name: waitingPeer.display_name,
            vibe,
            stack_tags: waitingPeer.stack_tags,
            building_now: waitingPeer.topic || peerInfo?.bio || 'Paired live via VibeConnect',
            reputation_weight: peerInfo?.reputation_weight ?? 1.25,
            streak_days: 1,
          },
          96,
          sharedRoom
        );
        return;
      }

      // Enqueue self so a second tab can pair right away
      mutateNetworkState((prev) => ({
        ...prev,
        matchQueue: [
          ...prev.matchQueue.filter((q) => q.username !== profile.username),
          {
            username: profile.username,
            display_name: profile.display_name,
            vibe,
            stack_tags: selectedTags,
            topic: sanitizePlainText(topic),
            joinedAt: now,
          },
        ],
      }));
    }

    // 3. If no second tab joined within 2.5s, fall back to best online demo partner
    window.setTimeout(() => {
      setPhase((curr) => {
        if (curr !== 'searching') return curr;
        const ranked = [...DEMO_MATCH_PARTNERS].sort((a, b) => {
          const overlapA = a.stack_tags.filter((t) => selectedTags.includes(t)).length + (a.vibe === vibe ? 2 : 0);
          const overlapB = b.stack_tags.filter((t) => selectedTags.includes(t)).length + (b.vibe === vibe ? 2 : 0);
          return overlapB - overlapA;
        });
        const chosen = ranked[0]!;
        const overlap = chosen.stack_tags.filter((t) => selectedTags.includes(t)).length;
        const score = Math.min(99, 76 + overlap * 7 + (chosen.vibe === vibe ? 7 : 0));
        connectWithPartner(chosen, score);
        return 'matched';
      });
    }, 2600);
  };

  const handleSendMessage = async (rawBody: string, sendKind: 'chat' | 'prompt_swap') => {
    const scrubbed = scrubSecrets(sanitizePlainText(rawBody));
    const msg: CallChatMessage = {
      id: crypto.randomUUID(),
      sender: 'me',
      kind: sendKind,
      authorName: profile?.display_name ?? 'You',
      body: scrubbed.redactedText,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, msg]);

    if (roomId && typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(`vbr_chat_${roomId}`);
      ch.postMessage({ ...msg, senderHandle: profile?.username ?? 'me' });
      ch.close();
    }

    if (supabase && user && roomId) {
      await supabase.from('match_messages').insert({
        room_id: roomId,
        sender_id: user.id,
        kind: sendKind,
        body: scrubbed.redactedText,
      });
    } else if (partner && !roomId?.startsWith('pair-' + [profile?.username ?? ''].join(''))) {
      // Only echo simulated partner reply when matched with a demo profile, not a live second tab
      const isLiveHuman = Boolean(net.users[partner.username] && !['kai_synth', 'mira_vibes', 'sara_ux', 'devon_db'].includes(partner.username));
      if (!isLiveHuman) {
        window.setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              sender: 'partner',
              kind: 'chat',
              authorName: partner.display_name,
              body:
                sendKind === 'prompt_swap'
                  ? 'Got your prompt! Tightening the boundary constraints first makes the diff way cleaner.'
                  : 'Sounds good — share your screen anytime so we can look at it together.',
              createdAt: new Date().toISOString(),
            },
          ]);
        }, 850);
      }
    }
  };

  const handleDrawChallenge = () => {
    const nextIdx = (challengeIdx + 1) % VIBE_CHALLENGE_CARDS.length;
    setChallengeIdx(nextIdx);
  };

  const handleCheckpoint = () => {
    setCheckpoints((c) => c + 1);
    onAwardXp(15);
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sender: 'system',
        kind: 'checkpoint',
        authorName: 'Sprint Clock',
        body: `${profile?.username ?? 'You'} hit a Ship Checkpoint (+15 XP)!`,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  const handleSkipPartner = () => {
    const nextCandidates = DEMO_MATCH_PARTNERS.filter(
      (p) => p.username !== partner?.username && !isBlockedBetween(net, profile?.username ?? '', p.username)
    );
    const next = nextCandidates[Math.floor(Math.random() * Math.max(1, nextCandidates.length))] ?? DEMO_MATCH_PARTNERS[0]!;
    connectWithPartner(next, 90, next.username);
  };

  const handleBlockPartner = () => {
    if (!profile || !partner) {
      setPhase('lobby');
      return;
    }
    mutateNetworkState((prev) => ({
      ...prev,
      blocks: {
        ...prev.blocks,
        [profile.username]: Array.from(new Set([...(prev.blocks[profile.username] ?? []), partner.username])),
      },
    }));
    setPhase('lobby');
  };

  const handleReportPartner = (reason: string) => {
    if (!profile || !partner) return;
    mutateNetworkState((prev) => ({
      ...prev,
      reports: [
        {
          id: crypto.randomUUID(),
          reporter: profile.username,
          target: partner.username,
          kind: 'live_room',
          reason,
          created_at: new Date().toISOString(),
        },
        ...prev.reports,
      ],
    }));
  };

  const handleAddFriendFromRoom = () => {
    if (!profile || !partner) return;
    mutateNetworkState((prev) => {
      const exists = prev.friendRequests.some(
        (fr) =>
          (fr.from === profile.username && fr.to === partner.username) ||
          (fr.from === partner.username && fr.to === profile.username)
      );
      if (exists) return prev;
      return {
        ...prev,
        friendRequests: [
          {
            id: crypto.randomUUID(),
            from: profile.username,
            to: partner.username,
            status: 'pending',
            created_at: new Date().toISOString(),
          },
          ...prev.friendRequests,
        ],
      };
    });
    pushHumanNotification(
      partner.username,
      profile.username,
      'sent you a Friend Request after your VibeConnect room!',
      '/friends'
    );
  };

  if (phase === 'matched') {
    return (
      <PairCallStage
        roomCode={roomId ?? 'pair-lobby'}
        partnerName={partner?.display_name ?? 'Builder Partner'}
        partnerHandle={partner?.username ?? 'builder'}
        partnerBuilding={partner?.building_now ?? 'Live 1-on-1 co-build'}
        compatScore={compatScore}
        messages={messages}
        activeChallenge={VIBE_CHALLENGE_CARDS[challengeIdx]!}
        secondsLeft={secondsLeft}
        checkpoints={checkpoints}
        onSendMessage={handleSendMessage}
        onDrawChallenge={handleDrawChallenge}
        onCheckpoint={handleCheckpoint}
        onLeaveRoom={() => setPhase('lobby')}
        onSkipPartner={handleSkipPartner}
        onBlockPartner={handleBlockPartner}
        onReportPartner={handleReportPartner}
        onAddFriend={handleAddFriendFromRoom}
        isFriendAlready={Boolean(profile && partner && areAcceptedFriends(net, profile.username, partner.username))}
      />
    );
  }

  if (phase === 'searching') {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-28 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#8ce619]/40 bg-[#8ce619]/10">
          <Users className="h-8 w-8 animate-soft-pulse text-[#8ce619]" />
        </div>
        <h2 className="mt-6 text-2xl font-bold text-white">Finding an online builder...</h2>
        <p className="mt-2 text-sm text-zinc-400">
          Matching stack ({selectedTags.join(', ')}) and vibe preference
        </p>
        <button
          type="button"
          onClick={() => setPhase('lobby')}
          className="mt-6 rounded-full border border-white/15 px-5 py-2 text-xs text-zinc-400 hover:text-white"
        >
          Cancel
        </button>
      </main>
    );
  }

  /* OPEN, BOX-FREE EDITORIAL VIBECONNECT LOBBY */
  return (
    <main className="vibe-grid-bg min-h-[calc(100vh-3rem)] px-4 py-12 sm:px-8">
      <div className="mx-auto grid max-w-6xl items-start gap-14 lg:grid-cols-12">
        {/* Left Open Canvas (Zero outer boxes) */}
        <div className="animate-fade-up space-y-8 lg:col-span-7">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8ce619]">
              <span className="animate-soft-pulse h-2 w-2 rounded-full bg-[#8ce619]" />
              Live 1-on-1 Video &amp; Screen Share
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Jump in a live{' '}
              <span className="bg-gradient-to-r from-[#9df32a] to-[#4ade80] bg-clip-text text-transparent">
                VibeConnect
              </span>{' '}
              room.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Pick your vibe and stack, then drop straight into a 1.5x + 1x vertical video call with screen sharing and on-demand chat.
            </p>
          </div>

          {/* Open Inline Vibe Switcher */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Current Vibe
            </div>
            <div className="flex flex-wrap gap-2">
              {VIBE_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setVibe(m.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    vibe === m.id
                      ? 'vibe-accent-grad text-[#050a03] shadow-md shadow-[#8ce619]/20'
                      : 'bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12] hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Open Stack Tag Pills */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Stack Focus
            </div>
            <div className="flex flex-wrap gap-2">
              {POPULAR_STACKS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      active
                        ? 'border-[#8ce619]/70 bg-[#8ce619]/15 text-[#9df32a]'
                        : 'border-white/10 bg-transparent text-zinc-400 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clean Underline Command Input + Go Live Button */}
          <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center">
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="What are you building or debugging right now?"
              className="flex-1 border-b border-white/20 bg-transparent py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#8ce619] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleFindMatch}
              className="vibe-accent-grad vibe-lime-glow inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-[#050a03] transition hover:opacity-95 active:scale-[0.98]"
            >
              <Video className="h-4 w-4" />
              Find 1-on-1 Match
            </button>
          </div>
        </div>

        {/* Right Open List: Online Builders Ready to Pair (Zero boxes, hairline rows) */}
        <div className="animate-fade-up space-y-4 lg:col-span-5 lg:border-l lg:border-white/[0.08] lg:pl-10">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Online Builders Ready Now
            </h2>
            <span className="font-mono text-[11px] text-[#8ce619]">{DEMO_MATCH_PARTNERS.length} live</span>
          </div>

          <div className="divide-y divide-white/[0.08]">
            {DEMO_MATCH_PARTNERS.map((p) => (
              <div key={p.id} className="flex items-start justify-between gap-3 py-4 first:pt-1">
                <div className="flex items-start gap-3">
                  <Link
                    to={`/u/${p.username}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#63c70f] to-[#9df32a] text-xs font-bold text-[#050a03]"
                  >
                    {p.display_name[0]}
                  </Link>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <Link to={`/u/${p.username}`} className="font-semibold text-white hover:text-[#8ce619]">
                        @{p.username}
                      </Link>
                      <span className="text-[10px] text-[#8ce619]">{p.vibe.replace('_', ' ')}</span>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-400">{p.building_now}</p>
                    <div className="flex flex-wrap gap-1.5 text-[10px] text-zinc-500">
                      {p.stack_tags.map((t) => (
                        <span key={t}>#{t}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => connectWithPartner(p, 93, p.username)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#8ce619]/40 px-3 py-1.5 text-[11px] font-semibold text-[#8ce619] transition hover:bg-[#8ce619] hover:text-[#050a03]"
                >
                  Call <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
