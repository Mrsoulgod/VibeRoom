import React, { useState } from 'react';
import { Eye, Lock, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import { PREVIEW_IFRAME_SANDBOX, sanitizeHtmlStrict, validatePreviewUrl } from '@viberoom/shared';
import type { CommentRecord, SessionRecord, SnapshotRecord } from '../lib/demoData.js';
import { getSnapshotImageUrl } from '../lib/api.js';

interface SnapshotStageProps {
  session: SessionRecord;
  snapshot: SnapshotRecord | null;
  comments: CommentRecord[];
  isHost: boolean;
  canInteract: boolean;
  onRequireAuth: () => void;
  onAddSnapshotComment: (coords: { x: number; y: number; body: string; parentId?: string | null }) => Promise<void>;
  onApprovePreview?: () => Promise<void>;
}

export function SnapshotStage({
  session,
  snapshot,
  comments,
  isHost,
  canInteract,
  onRequireAuth,
  onAddSnapshotComment,
  onApprovePreview,
}: SnapshotStageProps) {
  const [mode, setMode] = useState<'snapshot' | 'preview'>('snapshot');
  const [draftPin, setDraftPin] = useState<{ x: number; y: number } | null>(null);
  const [pinBody, setPinBody] = useState('');
  const [selectedCommentId, setSelectedCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const snapshotComments = comments.filter(
    (c) => c.anchor_type === 'snapshot_region' && c.snapshot_id === snapshot?.id
  );
  const rootComments = snapshotComments.filter((c) => !c.parent_id);

  const previewCheck = session.preview_url ? validatePreviewUrl(session.preview_url) : null;

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!snapshot) return;
    if (!canInteract) {
      onRequireAuth();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(2));
    const y = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(2));
    setDraftPin({ x: Math.max(2, Math.min(98, x)), y: Math.max(2, Math.min(98, y)) });
    setSelectedCommentId(null);
  };

  const submitPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftPin || !pinBody.trim()) return;
    setSubmitting(true);
    await onAddSnapshotComment({ x: draftPin.x, y: draftPin.y, body: pinBody.trim() });
    setSubmitting(false);
    setPinBody('');
    setDraftPin(null);
  };

  const submitReply = async (parent: CommentRecord) => {
    if (!replyText.trim()) return;
    setSubmitting(true);
    await onAddSnapshotComment({
      x: parent.anchor_x ?? 50,
      y: parent.anchor_y ?? 50,
      body: replyText.trim(),
      parentId: parent.id,
    });
    setSubmitting(false);
    setReplyText('');
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('snapshot')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === 'snapshot' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            Snapshot View
          </button>
          {session.preview_url && (
            <button
              type="button"
              onClick={() => setMode('preview')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                mode === 'preview' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Live Preview
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          {snapshot?.exif_stripped && (
            <span className="inline-flex items-center gap-1 rounded-md border border-lime-500/20 bg-lime-500/5 px-2 py-0.5 text-[11px] text-lime-300">
              <ShieldCheck className="h-3 w-3" />
              EXIF &amp; Scripts Stripped
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
            <MessageSquarePlus className="h-3.5 w-3.5 text-lime-400" />
            Click snapshot to anchor comment
          </span>
        </div>
      </div>

      {mode === 'preview' && session.preview_url ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
          {!session.preview_approved ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <Lock className="h-7 w-7 text-amber-400" />
              <p className="max-w-md text-sm text-zinc-300">
                Live preview iframe is awaiting explicit host approval before embedding.
              </p>
              <code className="rounded bg-zinc-900 px-2 py-1 text-xs text-zinc-400">{session.preview_url}</code>
              {isHost && onApprovePreview && (
                <button
                  type="button"
                  onClick={onApprovePreview}
                  className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400"
                >
                  Approve Sandboxed Preview
                </button>
              )}
            </div>
          ) : !previewCheck?.valid ? (
            <div className="py-12 text-center text-xs text-rose-400">
              Preview URL blocked by security policy: {previewCheck?.reason}
            </div>
          ) : (
            <div>
              <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-500">
                <span>Sandboxed Preview (no same-origin, no top-nav)</span>
                <span className="truncate max-w-xs">{previewCheck.normalizedUrl}</span>
              </div>
              <iframe
                title={`Live preview for ${session.title}`}
                src={previewCheck.normalizedUrl}
                sandbox={PREVIEW_IFRAME_SANDBOX}
                referrerPolicy="no-referrer"
                className="h-[420px] w-full rounded-lg border border-zinc-800 bg-white"
              />
            </div>
          )}
        </div>
      ) : !snapshot ? (
        <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 text-center">
          <p className="text-sm font-medium text-zinc-300">No snapshots published yet</p>
          <p className="mt-1 text-xs text-zinc-500">
            Run <code>viberoom watch</code> or upload a snapshot to start visual collaboration.
          </p>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
          <div
            onClick={handleStageClick}
            className="relative cursor-crosshair select-none"
            role="region"
            aria-label="Interactive snapshot canvas"
          >
            {snapshot.kind === 'image' && snapshot.storage_key ? (
              <img
                src={getSnapshotImageUrl(snapshot.storage_key) ?? ''}
                alt={snapshot.note || 'Session snapshot'}
                className="max-h-[480px] w-full object-contain"
              />
            ) : (
              <div className="p-4">
                {snapshot.dom_payload?.url && (
                  <div className="mb-2 rounded-md bg-zinc-900 px-3 py-1 text-[11px] text-zinc-400">
                    DOM Capture: {snapshot.dom_payload.url}
                  </div>
                )}
                <iframe
                  title="Sanitized DOM Snapshot"
                  sandbox=""
                  srcDoc={`<!doctype html><html><body style="margin:0;background:#09090b;color:#f4f4f5;">${sanitizeHtmlStrict(
                    snapshot.dom_payload?.html ?? ''
                  )}</body></html>`}
                  className="pointer-events-none h-72 w-full rounded-lg border border-zinc-800"
                />
              </div>
            )}

            {/* Existing anchored pins */}
            {rootComments.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={(ev) => {
                  ev.stopPropagation();
                  setSelectedCommentId(c.id === selectedCommentId ? null : c.id);
                  setDraftPin(null);
                }}
                style={{ left: `${c.anchor_x ?? 50}%`, top: `${c.anchor_y ?? 50}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold shadow-lg transition ${
                  selectedCommentId === c.id
                    ? 'scale-110 border-white bg-lime-500 text-white'
                    : 'border-zinc-950 bg-amber-400 text-zinc-950 hover:scale-110'
                }`}
                title={c.body}
              >
                {idx + 1}
              </button>
            ))}

            {/* Draft pin */}
            {draftPin && (
              <div
                style={{ left: `${draftPin.x}%`, top: `${draftPin.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-emerald-600 text-xs font-bold text-white shadow-xl"
              >
                +
              </div>
            )}
          </div>

          {snapshot.note && (
            <div className="border-t border-zinc-800 bg-zinc-900/90 px-3.5 py-2 text-xs text-zinc-300">
              <span className="font-medium text-zinc-400">Snapshot note: </span>
              {snapshot.note}
            </div>
          )}
        </div>
      )}

      {/* New anchored pin form */}
      {draftPin && (
        <form onSubmit={submitPin} className="mt-3 rounded-xl border border-lime-500/40 bg-zinc-950 p-3">
          <div className="mb-1.5 flex items-center justify-between text-xs text-lime-300">
            <span>
              Comment anchored at ({draftPin.x}%, {draftPin.y}%)
            </span>
            <button type="button" onClick={() => setDraftPin(null)} className="text-zinc-500 hover:text-zinc-200">
              Cancel
            </button>
          </div>
          <div className="flex gap-2">
            <input
              autoFocus
              required
              value={pinBody}
              onChange={(e) => setPinBody(e.target.value)}
              placeholder="Write your feedback on this region..."
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-100 focus:border-lime-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-lime-500 disabled:opacity-50"
            >
              Post
            </button>
          </div>
        </form>
      )}

      {/* Selected pin thread */}
      {selectedCommentId && (
        <div className="mt-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
          {(() => {
            const root = rootComments.find((c) => c.id === selectedCommentId);
            if (!root) return null;
            const replies = snapshotComments.filter((c) => c.parent_id === root.id);
            return (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-300">
                    @{root.author?.username ?? 'reviewer'}
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    {new Date(root.created_at).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-sm text-zinc-200">{root.body}</p>

                {replies.map((r) => (
                  <div key={r.id} className="ml-4 border-l-2 border-zinc-800 pl-3 text-xs">
                    <span className="font-semibold text-zinc-300">@{r.author?.username ?? 'user'}: </span>
                    <span className="text-zinc-300">{r.body}</span>
                  </div>
                ))}

                {canInteract && (
                  <div className="flex gap-2 pt-1">
                    <input
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Reply to thread..."
                      className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-100"
                    />
                    <button
                      type="button"
                      onClick={() => submitReply(root)}
                      disabled={submitting}
                      className="rounded-lg bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
