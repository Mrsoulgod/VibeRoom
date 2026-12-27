import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, X } from 'lucide-react';
import {
  CreateSessionSchema,
  sanitizePlainText,
  scrubSecrets,
  validatePreviewUrl,
  type SessionStatus,
  type SessionVisibility,
} from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { supabase } from '../lib/supabase.js';

interface NewSessionModalProps {
  open: boolean;
  onClose: () => void;
}

export function NewSessionModal({ open, onClose }: NewSessionModalProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [idea, setIdea] = useState('');
  const [stackInput, setStackInput] = useState('react, tailwind, supabase');
  const [helpTagsInput, setHelpTagsInput] = useState('');
  const [status, setStatus] = useState<SessionStatus>('building');
  const [visibility, setVisibility] = useState<SessionVisibility>('public');
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const previewCheck = previewUrl.trim() ? validatePreviewUrl(previewUrl) : { valid: true };
  const briefScrub = scrubSecrets(`${title}\n${idea}`);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user || !supabase) {
      setError('Sign in with Supabase configured to publish a live session.');
      return;
    }

    if (!previewCheck.valid) {
      setError(previewCheck.reason ?? 'Invalid preview URL');
      return;
    }

    const parsed = CreateSessionSchema.safeParse({
      title: sanitizePlainText(scrubSecrets(title).redactedText),
      idea_one_liner: sanitizePlainText(scrubSecrets(idea).redactedText),
      stack: stackInput
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
      help_wanted_tags: helpTagsInput
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
      status,
      visibility,
      preview_url: previewCheck.normalizedUrl ?? null,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid session inputs');
      return;
    }

    setSaving(true);
    const slugBase = parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const slug = `${slugBase || 'vibe'}-${crypto.randomUUID().slice(0, 6)}`;

    const { data, error: dbErr } = await supabase
      .from('sessions')
      .insert({
        slug,
        host_id: user.id,
        title: parsed.data.title,
        idea_one_liner: parsed.data.idea_one_liner,
        stack: parsed.data.stack,
        help_wanted_tags: parsed.data.help_wanted_tags,
        status: parsed.data.status,
        visibility: parsed.data.visibility,
        preview_url: parsed.data.preview_url,
        preview_approved: false,
      })
      .select('slug')
      .single();

    setSaving(false);
    if (dbErr || !data) {
      setError(dbErr?.message ?? 'Failed to create session');
      return;
    }
    onClose();
    navigate(`/s/${data.slug}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-session-title"
    >
      <div className="vibe-surface-grad relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/[0.1] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 id="new-session-title" className="text-xl font-bold text-white">
          Host a VibeRoom Session
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          Keep coding in Cursor, Claude Code, or Lovable. Publish snapshots &amp; redacted prompts here for feedback.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <label className="block text-xs font-medium text-zinc-300">
            Session Title
            <input
              required
              minLength={3}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. ReceiptRadar — Split Group Dinners"
              className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-lime-500 focus:outline-none"
            />
          </label>

          <label className="block text-xs font-medium text-zinc-300">
            Idea One-Liner
            <textarea
              required
              minLength={5}
              maxLength={280}
              rows={2}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="What are you building and what feedback do you want?"
              className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-lime-500 focus:outline-none"
            />
          </label>

          {briefScrub.hasSecrets && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <strong>Secret detected &amp; auto-redacted:</strong>{' '}
                {briefScrub.findings.map((f) => f.rule).join(', ')}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-zinc-300">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SessionStatus)}
                className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
              >
                <option value="idea">Idea</option>
                <option value="building">Building</option>
                <option value="stuck">Stuck</option>
                <option value="polishing">Polishing</option>
              </select>
            </label>

            <label className="block text-xs font-medium text-zinc-300">
              Visibility
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as SessionVisibility)}
                className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
              >
                <option value="public">Public (Discovery Feed)</option>
                <option value="unlisted">Unlisted (Link Only)</option>
                <option value="private">Private (Host Only)</option>
              </select>
            </label>
          </div>

          <label className="block text-xs font-medium text-zinc-300">
            Stack Tags (comma-separated)
            <input
              value={stackInput}
              onChange={(e) => setStackInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
            />
          </label>

          <label className="block text-xs font-medium text-zinc-300">
            Help-Wanted Tags (optional)
            <input
              value={helpTagsInput}
              onChange={(e) => setHelpTagsInput(e.target.value)}
              placeholder="e.g. mobile-ux, postgres-rls"
              className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
            />
          </label>

          <label className="block text-xs font-medium text-zinc-300">
            Sandboxed Live Preview URL (optional HTTPS tunnel)
            <input
              value={previewUrl}
              onChange={(e) => setPreviewUrl(e.target.value)}
              placeholder="https://my-app.trycloudflare.com"
              className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
            />
            {!previewCheck.valid && (
              <span className="mt-1 block text-[11px] text-rose-400">{previewCheck.reason}</span>
            )}
          </label>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !previewCheck.valid}
              className="vibe-accent-grad rounded-xl px-4 py-2 text-xs font-semibold text-[#050a03] hover:opacity-95 disabled:opacity-50"
            >
              {saving ? 'Creating...' : 'Create Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
