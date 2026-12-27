import { useState } from 'react';
import { AlertTriangle, FileText, Flag, KeyRound, RefreshCw, Trash2, Users } from 'lucide-react';
import { API_BASE_URL, getCsrfToken } from '../lib/api.js';
import type { SessionRecord } from '../lib/demoData.js';
import { useAuth } from '../contexts/AuthContext.js';

export interface RecapData {
  summary: string;
  key_pivots: string[];
  open_blockers: string[];
  model_used: string;
  generated_at: string;
}

export interface MatchedHelper {
  user_id: string;
  username: string;
  display_name: string;
  matched_tags: string[];
  reputation_weight: number;
}

interface RecapAndStuckPanelProps {
  session: SessionRecord;
  recap: RecapData | null;
  helpers: MatchedHelper[];
  isHost: boolean;
  onRefreshRecap: () => Promise<void>;
  onToggleStuck: (stuckNote?: string) => Promise<void>;
  onReportAbuse: (reason: string) => Promise<void>;
}

export function RecapAndStuckPanel({
  session,
  recap,
  helpers,
  isHost,
  onRefreshRecap,
  onToggleStuck,
  onReportAbuse,
}: RecapAndStuckPanelProps) {
  const { session: authSession, user, setAuthModalOpen } = useAuth();
  const [stuckDraft, setStuckDraft] = useState(session.stuck_note ?? '');
  const [tokenName, setTokenName] = useState('cursor-watcher');
  const [createdToken, setCreatedToken] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [refreshingRecap, setRefreshingRecap] = useState(false);

  const handleCreateToken = async () => {
    setTokenError(null);
    if (!authSession?.access_token) {
      setTokenError('Sign in with live Supabase Auth to mint publisher tokens.');
      return;
    }
    const csrf = await getCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/tokens`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authSession.access_token}`,
        ...(csrf ? { 'X-CSRF-Token': csrf } : {}),
      },
      body: JSON.stringify({
        session_id: session.id,
        name: tokenName.trim() || 'cli-token',
        scopes: ['snapshot:write', 'prompt:write'],
        ttl_days: 14,
      }),
    });
    const data = (await res.json()) as { token?: string; error?: string };
    if (!res.ok || !data.token) {
      setTokenError(data.error ?? 'Failed to mint token');
      return;
    }
    setCreatedToken(data.token);
  };

  return (
    <div className="space-y-4">
      {/* AI Recap Card */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-zinc-100">
            <FileText className="h-4 w-4 text-[#d97757]" />
            Late-Joiner AI Recap
          </h3>
          <button
            type="button"
            onClick={async () => {
              setRefreshingRecap(true);
              await onRefreshRecap();
              setRefreshingRecap(false);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-2 py-1 text-[11px] text-zinc-300 hover:bg-zinc-700"
          >
            <RefreshCw className={`h-3 w-3 ${refreshingRecap ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {recap ? (
          <div className="space-y-2 text-xs text-zinc-300">
            <p className="leading-relaxed">{recap.summary}</p>
            {recap.key_pivots.length > 0 && (
              <div>
                <p className="font-semibold text-zinc-400">Recent Pivots</p>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-zinc-300">
                  {recap.key_pivots.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-[10px] text-zinc-500">
              Cached recap · model: {recap.model_used}
            </p>
          </div>
        ) : (
          <p className="text-xs text-zinc-400">
            {session.idea_one_liner} (Click Refresh to generate async summary.)
          </p>
        )}
      </div>

      {/* Stuck Mode & Stack-Matched Helpers */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-zinc-100">
            <AlertTriangle
              className={`h-4 w-4 ${session.status === 'stuck' ? 'text-rose-400' : 'text-zinc-400'}`}
            />
            Stuck Mode
          </h3>
          {isHost && (
            <button
              type="button"
              onClick={() => onToggleStuck(stuckDraft)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                session.status === 'stuck'
                  ? 'bg-emerald-600 text-white hover:bg-lime-500'
                  : 'bg-rose-600 text-white hover:bg-rose-500'
              }`}
            >
              {session.status === 'stuck' ? 'Mark Unstuck' : 'Broadcast Help'}
            </button>
          )}
        </div>

        {isHost && session.status !== 'stuck' && (
          <input
            value={stuckDraft}
            onChange={(e) => setStuckDraft(e.target.value)}
            placeholder="Describe where you are stuck..."
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100"
          />
        )}

        {session.status === 'stuck' && session.stuck_note && (
          <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-200">
            {session.stuck_note}
          </p>
        )}

        <div>
          <p className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-zinc-400">
            <Users className="h-3 w-3" />
            Helpers matched by stack tags
          </p>
          {helpers.length === 0 ? (
            <p className="text-[11px] text-zinc-500">No stack-matched helpers online yet.</p>
          ) : (
            <div className="space-y-1.5">
              {helpers.map((h) => (
                <div
                  key={h.user_id}
                  className="flex items-center justify-between rounded-lg bg-zinc-950 px-2.5 py-1.5 text-xs"
                >
                  <span className="text-zinc-200">@{h.username}</span>
                  <span className="text-[10px] text-lime-300">
                    {h.matched_tags.join(', ')} · {h.reputation_weight.toFixed(1)}x
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Host Scoped Publisher API Token */}
      {isHost && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2.5">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-zinc-100">
            <KeyRound className="h-4 w-4 text-lime-400" />
            Publisher CLI Token
          </h3>
          <p className="text-[11px] text-zinc-400">
            Scoped to this session only (`snapshot:write`, `prompt:write`), SHA-256 hashed at rest.
          </p>
          <div className="flex gap-2">
            <input
              value={tokenName}
              onChange={(e) => setTokenName(e.target.value)}
              className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100"
            />
            <button
              type="button"
              onClick={handleCreateToken}
              className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
            >
              Mint Token
            </button>
          </div>
          {createdToken && (
            <div className="rounded-xl border border-lime-500/30 bg-lime-500/10 p-2.5 text-[11px] text-emerald-200">
              <p className="font-semibold">Copy now (shown once):</p>
              <code className="mt-1 block break-all text-emerald-100">{createdToken}</code>
              <p className="mt-1 text-zinc-300">
                Run: <code>npx viberoom watch --session {session.id}</code>
              </p>
            </div>
          )}
          {tokenError && <p className="text-[11px] text-rose-400">{tokenError}</p>}
        </div>
      )}

      {/* Abuse Report */}
      <div className="flex items-center justify-between px-1 text-xs text-zinc-500">
        <button
          type="button"
          onClick={() => (user ? setReportOpen(!reportOpen) : setAuthModalOpen(true))}
          className="inline-flex items-center gap-1 hover:text-rose-400"
        >
          <Flag className="h-3.5 w-3.5" />
          Report session
        </button>
        {isHost && (
          <span className="inline-flex items-center gap-1 text-zinc-500">
            <Trash2 className="h-3 w-3" />
            Soft-delete via settings
          </span>
        )}
      </div>

      {reportOpen && (
        <div className="space-y-2 rounded-xl border border-rose-500/30 bg-zinc-900 p-3">
          <textarea
            rows={2}
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Reason (e.g. unredacted secret, spam, abuse)..."
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-xs text-zinc-100"
          />
          <button
            type="button"
            onClick={async () => {
              if (reportReason.trim().length < 5) return;
              await onReportAbuse(reportReason.trim());
              setReportReason('');
              setReportOpen(false);
            }}
            className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
          >
            Submit Report
          </button>
        </div>
      )}
    </div>
  );
}
