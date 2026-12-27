import React, { useState } from 'react';
import { MessageSquare, ShieldAlert, ShieldCheck, Terminal } from 'lucide-react';
import { scrubSecrets } from '@viberoom/shared';
import type { CommentRecord, PromptEntryRecord } from '../lib/demoData.js';

interface PromptTimelineProps {
  prompts: PromptEntryRecord[];
  comments: CommentRecord[];
  isHost: boolean;
  canInteract: boolean;
  onRequireAuth: () => void;
  onPublishPrompt: (input: { toolName: string; promptText: string; outcomeNote: string }) => Promise<void>;
  onAddPromptComment: (promptId: string, body: string) => Promise<void>;
}

export function PromptTimeline({
  prompts,
  comments,
  isHost,
  canInteract,
  onRequireAuth,
  onPublishPrompt,
  onAddPromptComment,
}: PromptTimelineProps) {
  const [toolName, setToolName] = useState('cursor');
  const [promptText, setPromptText] = useState('');
  const [outcomeNote, setOutcomeNote] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [commentTarget, setCommentTarget] = useState<string | null>(null);
  const [commentBody, setCommentBody] = useState('');

  const scrubPreview = scrubSecrets(promptText);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptText.trim()) return;
    await onPublishPrompt({ toolName, promptText, outcomeNote });
    setPromptText('');
    setOutcomeNote('');
    setShowPreview(false);
  };

  return (
    <div className="space-y-4">
      {isHost && (
        <form onSubmit={handlePublish} className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
              <Terminal className="h-3.5 w-3.5 text-lime-400" />
              Log Prompt Entry (Auto-Scrubbed)
            </h3>
            <select
              value={toolName}
              onChange={(e) => setToolName(e.target.value)}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-200"
            >
              <option value="cursor">Cursor</option>
              <option value="claude-code">Claude Code</option>
              <option value="lovable">Lovable</option>
              <option value="windsurf">Windsurf</option>
              <option value="v0">v0</option>
            </select>
          </div>

          <textarea
            rows={3}
            required
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Paste the prompt you ran in your coding tool. API keys & .env secrets are redacted before publish..."
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-lime-500 focus:outline-none"
          />

          <input
            value={outcomeNote}
            onChange={(e) => setOutcomeNote(e.target.value)}
            placeholder="Outcome note (e.g. 'Fixed grid layout, auth still failing')"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-lime-500 focus:outline-none"
          />

          {promptText.trim() && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium text-zinc-300">
                  {scrubPreview.hasSecrets ? (
                    <>
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                      {scrubPreview.findings.length} secret(s) detected &amp; will be redacted
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5 text-lime-400" />
                      Redaction preview clean
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="text-lime-400 hover:underline"
                >
                  {showPreview ? 'Hide preview' : 'Review redaction preview'}
                </button>
              </div>
              {showPreview && (
                <pre className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap rounded-lg bg-zinc-900 p-2.5 text-[11px] text-zinc-300">
                  {scrubPreview.redactedText}
                </pre>
              )}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-lime-500"
            >
              Review &amp; Publish Prompt
            </button>
          </div>
        </form>
      )}

      {prompts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-500">
          No prompt history published yet.
        </div>
      ) : (
        <div className="space-y-3">
          {prompts.map((entry, idx) => {
            const entryComments = comments.filter(
              (c) => c.anchor_type === 'prompt_entry' && c.prompt_entry_id === entry.id
            );
            return (
              <article key={entry.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-zinc-800 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                      #{idx + 1} · {entry.tool_name}
                    </span>
                    {entry.redaction_count > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-300">
                        {entry.redaction_count} secret(s) scrubbed
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    {new Date(entry.created_at).toLocaleTimeString()}
                  </span>
                </div>

                <pre className="mt-2.5 whitespace-pre-wrap rounded-xl bg-zinc-950 p-3 text-xs leading-relaxed text-zinc-200">
                  {entry.redacted_prompt}
                </pre>

                {entry.outcome_note && (
                  <p className="mt-2 text-xs text-zinc-400">
                    <strong className="text-zinc-300">Outcome:</strong> {entry.outcome_note}
                  </p>
                )}

                <div className="mt-3 flex items-center justify-between border-t border-zinc-800/80 pt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (!canInteract) {
                        onRequireAuth();
                        return;
                      }
                      setCommentTarget(commentTarget === entry.id ? null : entry.id);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-lime-300"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    {entryComments.length} comment{entryComments.length === 1 ? '' : 's'}
                  </button>
                </div>

                {entryComments.length > 0 && (
                  <div className="mt-2.5 space-y-1.5 border-l-2 border-zinc-800 pl-3">
                    {entryComments.map((c) => (
                      <div key={c.id} className="text-xs text-zinc-300">
                        <span className="font-semibold text-lime-300">
                          @{c.author?.username ?? 'reviewer'}:{' '}
                        </span>
                        {c.body}
                      </div>
                    ))}
                  </div>
                )}

                {commentTarget === entry.id && (
                  <div className="mt-2.5 flex gap-2">
                    <input
                      value={commentBody}
                      onChange={(e) => setCommentBody(e.target.value)}
                      placeholder="Comment on this prompt step..."
                      className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!commentBody.trim()) return;
                        await onAddPromptComment(entry.id, commentBody.trim());
                        setCommentBody('');
                        setCommentTarget(null);
                      }}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-lime-500"
                    >
                      Send
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
