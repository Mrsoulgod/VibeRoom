import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban,
  Check,
  Flag,
  Handshake,
  MessageSquare,
  Send,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { sanitizePlainText, scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import {
  areAcceptedFriends,
  isBlockedBetween,
  mutateNetworkState,
  pushHumanNotification,
  useNetworkState,
} from '../lib/socialStore.js';

export function FriendsPage() {
  const { profile } = useAuth();
  const net = useNetworkState();

  const myHandle = profile?.username ?? Object.keys(net.users)[0] ?? 'builder';
  const [selectedFriend, setSelectedFriend] = useState<string | null>(
    (net.friends[myHandle] ?? [])[0] ?? null
  );
  const [dmDraft, setDmDraft] = useState('');
  const [partnerOnly, setPartnerOnly] = useState(false);

  const myFriends = (net.friends[myHandle] ?? []).filter(
    (u) => !isBlockedBetween(net, myHandle, u)
  );
  const incomingRequests = net.friendRequests.filter(
    (r) => r.to === myHandle && r.status === 'pending' && !isBlockedBetween(net, myHandle, r.from)
  );

  const allBuilders = Object.values(net.users).filter(
    (u) => u.username !== myHandle && !isBlockedBetween(net, myHandle, u.username)
  );
  const filteredBuilders = partnerOnly
    ? allBuilders.filter((u) => u.looking_for_partner)
    : allBuilders;

  const acceptRequest = (reqId: string, fromUser: string) => {
    mutateNetworkState((prev) => ({
      ...prev,
      friendRequests: prev.friendRequests.map((r) =>
        r.id === reqId ? { ...r, status: 'accepted' } : r
      ),
      friends: {
        ...prev.friends,
        [myHandle]: Array.from(new Set([...(prev.friends[myHandle] ?? []), fromUser])),
        [fromUser]: Array.from(new Set([...(prev.friends[fromUser] ?? []), myHandle])),
      },
    }));
    pushHumanNotification(fromUser, myHandle, 'accepted your Friend Request — DM unlocked!', '/friends');
    setSelectedFriend(fromUser);
  };

  const declineRequest = (reqId: string) => {
    mutateNetworkState((prev) => ({
      ...prev,
      friendRequests: prev.friendRequests.map((r) =>
        r.id === reqId ? { ...r, status: 'declined' } : r
      ),
    }));
  };

  const sendFriendRequest = (target: string) => {
    mutateNetworkState((prev) => {
      if (
        prev.friendRequests.some(
          (r) =>
            r.status === 'pending' &&
            ((r.from === myHandle && r.to === target) || (r.from === target && r.to === myHandle))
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
    pushHumanNotification(target, myHandle, 'sent you a Friend Request!', '/friends');
  };

  const blockUser = (target: string) => {
    mutateNetworkState((prev) => ({
      ...prev,
      blocks: {
        ...prev.blocks,
        [myHandle]: Array.from(new Set([...(prev.blocks[myHandle] ?? []), target])),
      },
      friends: {
        ...prev.friends,
        [myHandle]: (prev.friends[myHandle] ?? []).filter((u) => u !== target),
      },
    }));
    if (selectedFriend === target) setSelectedFriend(null);
  };

  const reportUser = (target: string) => {
    mutateNetworkState((prev) => ({
      ...prev,
      reports: [
        {
          id: crypto.randomUUID(),
          reporter: myHandle,
          target,
          kind: 'dm',
          reason: 'Reported from Friends & Partner DM view',
          created_at: new Date().toISOString(),
        },
        ...prev.reports,
      ],
    }));
  };

  const sendDm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFriend || !dmDraft.trim()) return;
    if (!areAcceptedFriends(net, myHandle, selectedFriend)) return;
    const clean = sanitizePlainText(scrubSecrets(dmDraft).redactedText);
    mutateNetworkState((prev) => ({
      ...prev,
      directMessages: [
        ...prev.directMessages,
        {
          id: crypto.randomUUID(),
          from: myHandle,
          to: selectedFriend,
          body: clean,
          created_at: new Date().toISOString(),
        },
      ],
    }));
    pushHumanNotification(selectedFriend, myHandle, 'sent you a direct message.', '/friends');
    setDmDraft('');
  };

  const threadMessages = selectedFriend
    ? net.directMessages.filter(
        (m) =>
          (m.from === myHandle && m.to === selectedFriend) ||
          (m.from === selectedFriend && m.to === myHandle)
      )
    : [];

  return (
    <main className="vibe-cork-surface min-h-[calc(100vh-3rem)] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <span className="rounded bg-[#8ce619] px-2 py-0.5 font-mono text-[10px] font-black text-[#141711]">
              ACCEPTED FRIENDS ONLY DM · BLOCK &amp; REPORT ENABLED
            </span>
            <h1 className="mt-2 font-display text-3xl font-black text-white">
              Friends &amp; Project Partners
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setPartnerOnly((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-black transition ${
              partnerOnly
                ? 'border-[#141711] bg-[#facc15] text-[#141711] vibe-stamp-shadow'
                : 'border-white/15 bg-[#121610] text-white'
            }`}
          >
            <Handshake className="h-4 w-4" />
            {partnerOnly ? 'Showing Partner-Seekers Only' : 'Filter: Looking for a Partner'}
          </button>
        </header>

        {/* Incoming Friend Requests */}
        {incomingRequests.length > 0 && (
          <section className="vibe-paper-note rounded-2xl p-4 space-y-3">
            <div className="font-mono text-[10px] font-black uppercase text-neutral-700">
              PENDING FRIEND REQUESTS ({incomingRequests.length})
            </div>
            <div className="flex flex-wrap gap-3">
              {incomingRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center gap-3 rounded-xl border-2 border-[#141711] bg-white px-3 py-2 text-xs text-[#141711]"
                >
                  <span className="font-bold">@{req.from}</span>
                  <button
                    type="button"
                    onClick={() => acceptRequest(req.id, req.from)}
                    className="inline-flex items-center gap-1 rounded bg-[#8ce619] px-2 py-1 text-[11px] font-black"
                  >
                    <Check className="h-3 w-3" /> Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => declineRequest(req.id)}
                    className="inline-flex items-center gap-1 rounded bg-neutral-200 px-2 py-1 text-[11px] font-bold"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left: Accepted Friends + Private Chat */}
          <section className="lg:col-span-6 rounded-2xl border-2 border-white/15 bg-[#121610] p-5 space-y-4 vibe-stamp-shadow">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-black text-white">
                <MessageSquare className="h-4 w-4 text-[#8ce619]" />
                Accepted Friends Chat ({myFriends.length})
              </h2>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#9da694]">
                <ShieldCheck className="h-3 w-3 text-[#8ce619]" />
                Zero cold DMs
              </span>
            </div>

            {myFriends.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-[#0b0d0a] p-4 text-xs text-[#9da694]">
                No accepted friends yet. Meet someone in Vibe Hour or send a Friend Request on the right!
              </p>
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  {myFriends.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSelectedFriend(f)}
                      className={`rounded-full px-3 py-1 font-mono text-xs font-bold transition ${
                        selectedFriend === f
                          ? 'bg-[#8ce619] text-[#141711]'
                          : 'border border-white/15 bg-[#0b0d0a] text-zinc-300'
                      }`}
                    >
                      @{f}
                    </button>
                  ))}
                </div>

                {selectedFriend && (
                  <div className="space-y-3 rounded-xl border border-white/10 bg-[#0b0d0a] p-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2 text-xs">
                      <Link to={`/u/${selectedFriend}`} className="font-bold text-white hover:text-[#8ce619]">
                        @{selectedFriend}
                      </Link>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => reportUser(selectedFriend)}
                          className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:underline"
                        >
                          <Flag className="h-3 w-3" /> Report
                        </button>
                        <button
                          type="button"
                          onClick={() => blockUser(selectedFriend)}
                          className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:underline"
                        >
                          <Ban className="h-3 w-3" /> Block
                        </button>
                      </div>
                    </div>

                    <div className="max-h-56 overflow-y-auto space-y-2 text-xs">
                      {threadMessages.map((m) => (
                        <div
                          key={m.id}
                          className={`max-w-[82%] rounded-xl px-3 py-2 ${
                            m.from === myHandle
                              ? 'ml-auto bg-[#8ce619] text-[#141711] font-semibold'
                              : 'bg-[#171b15] text-[#f3efe4]'
                          }`}
                        >
                          {m.body}
                        </div>
                      ))}
                      {threadMessages.length === 0 && (
                        <p className="text-zinc-500">Say hi or drop your app link for honest feedback!</p>
                      )}
                    </div>

                    <form onSubmit={sendDm} className="flex gap-2">
                      <input
                        value={dmDraft}
                        onChange={(e) => setDmDraft(e.target.value)}
                        placeholder={`Message accepted friend @${selectedFriend}...`}
                        className="flex-1 rounded-xl border border-white/15 bg-[#121610] px-3 py-2 text-xs text-white focus:border-[#8ce619] focus:outline-none"
                      />
                      <button type="submit" className="vibe-accent-grad rounded-xl px-3 py-2 text-xs font-black">
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Right: Builder & Project Partner Directory */}
          <section className="lg:col-span-6 space-y-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-black text-white">
              <Users className="h-4 w-4 text-[#facc15]" />
              Project Partner &amp; Friend Directory ({filteredBuilders.length})
            </h2>

            <div className="space-y-3">
              {filteredBuilders.map((b) => {
                const isFriend = myFriends.includes(b.username);
                const pending = net.friendRequests.some(
                  (r) =>
                    r.status === 'pending' &&
                    ((r.from === myHandle && r.to === b.username) ||
                      (r.from === b.username && r.to === myHandle))
                );
                return (
                  <div
                    key={b.username}
                    className="rounded-xl border-2 border-white/12 bg-[#121610] p-4 flex flex-wrap items-start justify-between gap-3 vibe-stamp-shadow"
                  >
                    <div className="space-y-1.5 max-w-sm">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Link to={`/u/${b.username}`} className="font-black text-white hover:text-[#8ce619]">
                          {b.display_name} (@{b.username})
                        </Link>
                        {b.looking_for_partner && (
                          <span className="rounded bg-[#facc15] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#141711]">
                            PARTNER · {b.partner_time_commitment || 'Flexible'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#9da694]">{b.bio}</p>
                      {b.looking_for_partner && (b.partner_skills_needed?.length ?? 0) > 0 && (
                        <div className="font-mono text-[10px] text-[#8ce619]">
                          Needs: {b.partner_skills_needed!.join(', ')}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isFriend ? (
                        <button
                          type="button"
                          onClick={() => setSelectedFriend(b.username)}
                          className="rounded-lg border border-[#8ce619]/40 bg-[#8ce619]/10 px-3 py-1.5 text-[11px] font-bold text-[#8ce619]"
                        >
                          Message
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => sendFriendRequest(b.username)}
                          className="vibe-yellow-grad inline-flex items-center gap-1 rounded-lg border border-[#141711] px-3 py-1.5 text-[11px] font-black disabled:opacity-60"
                        >
                          <UserPlus className="h-3 w-3" />
                          {pending ? 'Requested' : 'Add Friend'}
                        </button>
                      )}
                    </div>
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
