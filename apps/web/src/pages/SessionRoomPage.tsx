import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { GitFork, ImagePlus, Layers, MessageSquare, PenTool, Radio } from 'lucide-react';
import { sanitizePlainText, scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { API_BASE_URL } from '../lib/api.js';
import {
  DEMO_COMMENTS,
  DEMO_PROMPTS,
  DEMO_SESSIONS,
  DEMO_SNAPSHOTS,
  DEMO_SUGGESTIONS,
  type CommentRecord,
  type PromptEntryRecord,
  type RatingRecord,
  type SessionRecord,
  type SnapshotRecord,
  type SuggestionRecord,
} from '../lib/demoData.js';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';
import { SnapshotStage } from '../components/SnapshotStage.js';
import { PromptTimeline } from '../components/PromptTimeline.js';
import { SuggestionsPanel } from '../components/SuggestionsPanel.js';
import { RatingsPanel } from '../components/RatingsPanel.js';
import { WhiteboardTab } from '../components/WhiteboardTab.js';
import { ReplayBar, buildChronologicalTimeline } from '../components/ReplayBar.js';
import {
  RecapAndStuckPanel,
  type MatchedHelper,
  type RecapData,
} from '../components/RecapAndStuckPanel.js';

export function SessionRoomPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, session: authSession, setAuthModalOpen } = useAuth();

  const [session, setSession] = useState<SessionRecord | null>(null);
  const [snapshots, setSnapshots] = useState<SnapshotRecord[]>([]);
  const [prompts, setPrompts] = useState<PromptEntryRecord[]>([]);
  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestionRecord[]>([]);
  const [ratings, setRatings] = useState<RatingRecord[]>([]);
  const [recap, setRecap] = useState<RecapData | null>(null);
  const [helpers, setHelpers] = useState<MatchedHelper[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'stage' | 'whiteboard' | 'suggestions'>('stage');
  const [replayIdx, setReplayIdx] = useState(0);
  const [realtimeMode, setRealtimeMode] = useState<'realtime' | 'polling'>('realtime');
  const [uploadingSnap, setUploadingSnap] = useState(false);

  // Load session + related records
  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      if (!isSupabaseConfigured || !supabase) {
        const demo = DEMO_SESSIONS.find((s) => s.slug === slug) ?? DEMO_SESSIONS[0]!;
        if (active) {
          setSession(demo);
          setSnapshots(DEMO_SNAPSHOTS.filter((x) => x.session_id === demo.id));
          setPrompts(DEMO_PROMPTS.filter((x) => x.session_id === demo.id));
          setComments(DEMO_COMMENTS.filter((x) => x.session_id === demo.id));
          setSuggestions(DEMO_SUGGESTIONS.filter((x) => x.session_id === demo.id));
          setRatings([]);
          setHelpers([
            {
              user_id: 'bbbb2222-2222-4222-8222-222222222222',
              username: 'kai_synth',
              display_name: 'Kai Patel',
              matched_tags: ['react', 'tailwind'],
              reputation_weight: 2.4,
            },
          ]);
          setLoading(false);
        }
        return;
      }

      const { data: sessRows } = await supabase.rpc('get_session_by_slug', { p_slug: slug });
      const sess = (sessRows as SessionRecord[] | null)?.[0] ?? null;
      if (!sess) {
        const demoFallback = DEMO_SESSIONS.find((s) => s.slug === slug);
        if (active) {
          setSession(demoFallback ?? null);
          setLoading(false);
        }
        return;
      }

      const [snRes, prRes, cmRes, sgRes, rtRes, rcRes, hpRes] = await Promise.all([
        supabase
          .from('snapshots')
          .select('*')
          .eq('session_id', sess.id)
          .is('deleted_at', null)
          .order('created_at', { ascending: true }),
        supabase
          .from('prompt_entries')
          .select('*')
          .eq('session_id', sess.id)
          .is('deleted_at', null)
          .order('created_at', { ascending: true }),
        supabase
          .from('comments')
          .select('*, author:profiles(username, display_name)')
          .eq('session_id', sess.id)
          .is('deleted_at', null)
          .order('created_at', { ascending: true }),
        supabase
          .from('suggestions')
          .select('*, author:profiles(username, display_name)')
          .eq('session_id', sess.id)
          .is('deleted_at', null)
          .order('created_at', { ascending: false }),
        supabase.from('ratings').select('*').eq('session_id', sess.id),
        supabase.from('session_recaps').select('*').eq('session_id', sess.id).maybeSingle(),
        supabase.rpc('match_stuck_helpers', { p_session_id: sess.id, p_limit: 5 }),
      ]);

      if (!active) return;
      setSession(sess);
      setSnapshots((snRes.data as SnapshotRecord[]) ?? []);
      setPrompts((prRes.data as PromptEntryRecord[]) ?? []);
      setComments((cmRes.data as CommentRecord[]) ?? []);
      setSuggestions((sgRes.data as SuggestionRecord[]) ?? []);
      setRatings((rtRes.data as RatingRecord[]) ?? []);
      setRecap((rcRes.data as RecapData | null) ?? null);
      setHelpers((hpRes.data as MatchedHelper[]) ?? []);
      setLoading(false);
    };

    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  // Keep replay scrubber pointed at latest event when loaded
  const timeline = useMemo(() => buildChronologicalTimeline(snapshots, prompts), [snapshots, prompts]);
  useEffect(() => {
    if (timeline.length > 0) setReplayIdx(timeline.length - 1);
  }, [timeline.length]);

  // Realtime subscription for comments with automatic polling degradation on error
  useEffect(() => {
    if (!supabase || !session) return;
    const channel = supabase
      .channel(`room-comments:${session.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `session_id=eq.${session.id}`,
        },
        (payload) => {
          const incoming = payload.new as CommentRecord;
          setComments((prev) => (prev.some((c) => c.id === incoming.id) ? prev : [...prev, incoming]));
        }
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setRealtimeMode('polling');
        }
      });

    let pollTimer: number | undefined;
    if (realtimeMode === 'polling') {
      pollTimer = window.setInterval(async () => {
        if (!supabase) return;
        const { data } = await supabase
          .from('comments')
          .select('*, author:profiles(username, display_name)')
          .eq('session_id', session.id)
          .is('deleted_at', null)
          .order('created_at', { ascending: true });
        if (data) setComments(data as CommentRecord[]);
      }, 10_000);
    }

    return () => {
      supabase?.removeChannel(channel);
      if (pollTimer) window.clearInterval(pollTimer);
    };
  }, [session, realtimeMode]);

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="h-28 animate-pulse rounded-2xl bg-zinc-900" />
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="h-96 animate-pulse rounded-2xl bg-zinc-900 lg:col-span-2" />
          <div className="h-96 animate-pulse rounded-2xl bg-zinc-900" />
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-zinc-100">Session not found or private</h1>
        <p className="mt-2 text-sm text-zinc-400">
          This VibeRoom may be private or deleted by its host.
        </p>
      </main>
    );
  }

  const isHost = Boolean(user && user.id === session.host_id);
  const canInteract = Boolean(user);

  // Determine active snapshot from replay scrubber
  const activeEvent = timeline[replayIdx];
  let activeSnapshot: SnapshotRecord | null = snapshots[snapshots.length - 1] ?? null;
  if (activeEvent?.kind === 'snapshot') {
    activeSnapshot = snapshots.find((s) => s.id === activeEvent.snapshotId) ?? activeSnapshot;
  } else if (activeEvent) {
    const cutoff = new Date(activeEvent.createdAt).getTime();
    const prior = snapshots.filter((s) => new Date(s.created_at).getTime() <= cutoff);
    if (prior.length > 0) activeSnapshot = prior[prior.length - 1]!;
  }

  const handleUploadImageSnapshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authSession?.access_token) return;
    setUploadingSnap(true);
    const form = new FormData();
    form.set('session_id', session.id);
    form.set('note', `Manual snapshot: ${file.name}`);
    form.set('image', file);
    const res = await fetch(`${API_BASE_URL}/api/publish/snapshot`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authSession.access_token}` },
      body: form,
    });
    if (res.ok) {
      const json = (await res.json()) as { snapshot?: SnapshotRecord };
      if (json.snapshot) setSnapshots((prev) => [...prev, json.snapshot!]);
    }
    setUploadingSnap(false);
  };

  const handlePublishPrompt = async (input: {
    toolName: string;
    promptText: string;
    outcomeNote: string;
  }) => {
    const scrubbed = scrubSecrets(input.promptText);
    const cleanOutcome = scrubSecrets(sanitizePlainText(input.outcomeNote)).redactedText;
    if (!supabase || !user) {
      setPrompts((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          session_id: session.id,
          tool_name: input.toolName,
          redacted_prompt: scrubbed.redactedText,
          outcome_note: cleanOutcome,
          redaction_count: scrubbed.findings.length,
          created_at: new Date().toISOString(),
        },
      ]);
      return;
    }

    const { data } = await supabase
      .from('prompt_entries')
      .insert({
        session_id: session.id,
        author_id: user.id,
        tool_name: input.toolName,
        redacted_prompt: scrubbed.redactedText,
        outcome_note: cleanOutcome,
        redaction_count: scrubbed.findings.length,
        redaction_findings: scrubbed.findings,
        host_reviewed: true,
      })
      .select('*')
      .single();
    if (data) setPrompts((prev) => [...prev, data as PromptEntryRecord]);
  };

  const handleAddSnapshotComment = async (coords: {
    x: number;
    y: number;
    body: string;
    parentId?: string | null;
  }) => {
    if (!activeSnapshot || !user || !supabase) return;
    const cleanBody = scrubSecrets(sanitizePlainText(coords.body)).redactedText;
    const { data } = await supabase
      .from('comments')
      .insert({
        session_id: session.id,
        author_id: user.id,
        parent_id: coords.parentId ?? null,
        anchor_type: 'snapshot_region',
        snapshot_id: activeSnapshot.id,
        anchor_x: coords.x,
        anchor_y: coords.y,
        body: cleanBody,
      })
      .select('*, author:profiles(username, display_name)')
      .single();
    if (data) setComments((prev) => [...prev, data as CommentRecord]);
  };

  const handleAddPromptComment = async (promptId: string, body: string) => {
    if (!user || !supabase) return;
    const cleanBody = scrubSecrets(sanitizePlainText(body)).redactedText;
    const { data } = await supabase
      .from('comments')
      .insert({
        session_id: session.id,
        author_id: user.id,
        anchor_type: 'prompt_entry',
        prompt_entry_id: promptId,
        body: cleanBody,
      })
      .select('*, author:profiles(username, display_name)')
      .single();
    if (data) setComments((prev) => [...prev, data as CommentRecord]);
  };

  const handleProposeSuggestion = async (input: {
    title: string;
    suggestedPrompt: string;
    rationale: string;
  }) => {
    if (!user || !supabase) return;
    const { data } = await supabase
      .from('suggestions')
      .insert({
        session_id: session.id,
        author_id: user.id,
        title: sanitizePlainText(input.title),
        suggested_prompt: scrubSecrets(input.suggestedPrompt).redactedText,
        rationale: sanitizePlainText(input.rationale),
      })
      .select('*, author:profiles(username, display_name)')
      .single();
    if (data) setSuggestions((prev) => [data as SuggestionRecord, ...prev]);
  };

  const handleReviewSuggestion = async (id: string, decision: 'accepted' | 'rejected') => {
    if (!supabase || !user) return;
    await supabase
      .from('suggestions')
      .update({ status: decision, reviewed_by: user.id, reviewed_at: new Date().toISOString() })
      .eq('id', id);
    setSuggestions((prev) => prev.map((s) => (s.id === id ? { ...s, status: decision } : s)));
  };

  const handleSubmitRating = async (scores: {
    idea: number;
    ux: number;
    feasibility: number;
    polish: number;
    note: string;
  }) => {
    if (!user || !supabase) return;
    const { data } = await supabase
      .from('ratings')
      .upsert(
        {
          session_id: session.id,
          user_id: user.id,
          idea_score: scores.idea,
          ux_score: scores.ux,
          feasibility_score: scores.feasibility,
          polish_score: scores.polish,
          note: sanitizePlainText(scores.note),
        },
        { onConflict: 'session_id,user_id' }
      )
      .select('*')
      .single();
    if (data) {
      setRatings((prev) => {
        const filtered = prev.filter((r) => r.user_id !== user.id);
        return [...filtered, data as RatingRecord];
      });
    }
  };

  const handleFork = async () => {
    if (!user || !supabase) {
      setAuthModalOpen(true);
      return;
    }
    const { data: newSessionId } = await supabase.rpc('fork_session', {
      p_source_session_id: session.id,
    });
    if (newSessionId) {
      const { data: forked } = await supabase
        .from('sessions')
        .select('slug')
        .eq('id', newSessionId)
        .single();
      if (forked?.slug) navigate(`/s/${forked.slug}`);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-5">
      {/* Header Card */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full border border-lime-500/30 bg-lime-500/10 px-2.5 py-0.5 font-medium capitalize text-lime-300">
                {session.status}
              </span>
              <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-zinc-300">
                {session.visibility}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-lime-300">
                <Radio className="h-3 w-3" />
                {realtimeMode === 'realtime' ? 'Realtime' : 'Polling fallback (10s)'}
              </span>
            </div>
            <h1 className="text-xl font-bold text-zinc-50 sm:text-2xl">{session.title}</h1>
            <p className="text-sm text-zinc-400">{session.idea_one_liner}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {session.stack.map((tag) => (
                <span key={tag} className="rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isHost && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-100 hover:bg-zinc-700">
                <ImagePlus className="h-3.5 w-3.5 text-lime-400" />
                {uploadingSnap ? 'Stripping EXIF...' : 'Upload Snapshot'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleUploadImageSnapshot}
                  className="hidden"
                />
              </label>
            )}
            <button
              type="button"
              onClick={handleFork}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
            >
              <GitFork className="h-3.5 w-3.5 text-lime-400" />
              Fork Brief &amp; Prompts
            </button>
          </div>
        </div>
      </section>

      {/* Chronological Replay Bar */}
      <ReplayBar
        snapshots={snapshots}
        prompts={prompts}
        activeIndex={replayIdx}
        onSelectIndex={setReplayIdx}
      />

      {/* Main 2-column Workspace */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {/* Tabs */}
          <div className="flex gap-2 border-b border-zinc-800 pb-2">
            <button
              type="button"
              onClick={() => setActiveTab('stage')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === 'stage' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Snapshots &amp; Prompts
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('whiteboard')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === 'whiteboard' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <PenTool className="h-3.5 w-3.5" />
              Whiteboard (Yjs)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('suggestions')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === 'suggestions' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Suggestions ({suggestions.length})
            </button>
          </div>

          {activeTab === 'stage' && (
            <div className="space-y-5">
              <SnapshotStage
                session={session}
                snapshot={activeSnapshot}
                comments={comments}
                isHost={isHost}
                canInteract={canInteract}
                onRequireAuth={() => setAuthModalOpen(true)}
                onAddSnapshotComment={handleAddSnapshotComment}
                onApprovePreview={async () => {
                  if (!supabase) return;
                  await supabase
                    .from('sessions')
                    .update({ preview_approved: true, preview_approved_at: new Date().toISOString() })
                    .eq('id', session.id);
                  setSession((s) => (s ? { ...s, preview_approved: true } : s));
                }}
              />
              <PromptTimeline
                prompts={prompts}
                comments={comments}
                isHost={isHost}
                canInteract={canInteract}
                onRequireAuth={() => setAuthModalOpen(true)}
                onPublishPrompt={handlePublishPrompt}
                onAddPromptComment={handleAddPromptComment}
              />
            </div>
          )}

          {activeTab === 'whiteboard' && (
            <WhiteboardTab
              sessionId={session.id}
              userId={user?.id ?? null}
              latestSnapshot={snapshots[snapshots.length - 1] ?? null}
              onRequireAuth={() => setAuthModalOpen(true)}
            />
          )}

          {activeTab === 'suggestions' && (
            <SuggestionsPanel
              suggestions={suggestions}
              isHost={isHost}
              canInteract={canInteract}
              onRequireAuth={() => setAuthModalOpen(true)}
              onPropose={handleProposeSuggestion}
              onReview={handleReviewSuggestion}
            />
          )}
        </div>

        {/* Right Sidebar: Ratings + AI Recap + Stuck Mode + CLI Tokens */}
        <aside className="space-y-4">
          <RatingsPanel
            ratings={ratings}
            currentUserId={user?.id ?? null}
            isHost={isHost}
            onRequireAuth={() => setAuthModalOpen(true)}
            onSubmitRating={handleSubmitRating}
          />
          <RecapAndStuckPanel
            session={session}
            recap={recap}
            helpers={helpers}
            isHost={isHost}
            onRefreshRecap={async () => {
              await fetch(`${API_BASE_URL}/api/recap/${session.id}`, { method: 'POST' }).catch(() => undefined);
              const res = await fetch(`${API_BASE_URL}/api/recap/${session.id}`).catch(() => null);
              if (res?.ok) {
                const json = (await res.json()) as { recap?: RecapData | null };
                if (json.recap) setRecap(json.recap);
              }
            }}
            onToggleStuck={async (stuckNote) => {
              const nextStatus = session.status === 'stuck' ? 'building' : 'stuck';
              if (supabase) {
                await supabase
                  .from('sessions')
                  .update({
                    status: nextStatus,
                    stuck_note: nextStatus === 'stuck' ? stuckNote || 'Need a fresh pair of eyes!' : null,
                    stuck_since: nextStatus === 'stuck' ? new Date().toISOString() : null,
                  })
                  .eq('id', session.id);
              }
              setSession((s) =>
                s
                  ? {
                      ...s,
                      status: nextStatus,
                      stuck_note: nextStatus === 'stuck' ? stuckNote || 'Need a fresh pair of eyes!' : null,
                    }
                  : s
              );
            }}
            onReportAbuse={async (reason) => {
              if (!authSession?.access_token) return;
              await fetch(`${API_BASE_URL}/api/reports`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${authSession.access_token}`,
                },
                body: JSON.stringify({
                  target_type: 'session',
                  target_id: session.id,
                  reason,
                }),
              });
            }}
          />
        </aside>
      </div>
    </main>
  );
}
