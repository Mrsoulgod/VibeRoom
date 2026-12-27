import React, { useState } from 'react';
import { Clapperboard, Image as ImageIcon, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { sanitizePlainText, scrubSecrets, validatePreviewUrl } from '@viberoom/shared';
import {
  MediaUploadEditor,
  aspectClass,
  buildMediaFilterCss,
  type AdjustedMediaAttachment,
} from './MediaUploadEditor.js';
import type { CommunityPost, PostCategory } from '../lib/demoData.js';

interface CreatePostReelModalProps {
  open: boolean;
  onClose: () => void;
  authorUsername: string;
  authorDisplayName: string;
  authorWeight: number;
  onPublish: (post: CommunityPost) => void;
}

export function CreatePostReelModal({
  open,
  onClose,
  authorUsername,
  authorDisplayName,
  authorWeight,
  onPublish,
}: CreatePostReelModalProps) {
  const [format, setFormat] = useState<'post' | 'reel'>('post');
  const [kind, setKind] = useState<CommunityPost['kind']>('update');
  const [category, setCategory] = useState<PostCategory>('SaaS');
  const [builtWith, setBuiltWith] = useState('Claude Code');
  const [roastRequested, setRoastRequested] = useState(false);
  const [stuckTool, setStuckTool] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [tryAppUrl, setTryAppUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [tagsInput, setTagsInput] = useState('react, typescript');
  const [media, setMedia] = useState<AdjustedMediaAttachment | null>(null);
  const [editingMedia, setEditingMedia] = useState(false);

  if (!open) return null;

  const scrubCheck = scrubSecrets(`${title}\n${body}`);
  const urlCheck = externalUrl.trim() ? validatePreviewUrl(externalUrl) : { valid: true };
  const tryUrlCheck = tryAppUrl.trim() ? validatePreviewUrl(tryAppUrl) : { valid: true };
  const ghUrlCheck = githubUrl.trim() ? validatePreviewUrl(githubUrl) : { valid: true };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim() || !urlCheck.valid || !tryUrlCheck.valid || !ghUrlCheck.valid) return;

    const cleanTitle = sanitizePlainText(scrubSecrets(title).redactedText);
    const cleanBody = sanitizePlainText(scrubSecrets(body).redactedText);
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 8);

    const newPost: CommunityPost = {
      id: crypto.randomUUID(),
      kind,
      category,
      built_with: builtWith,
      roast_requested: roastRequested,
      stuck_tool: stuckTool.trim() || null,
      youtube_url: youtubeUrl.trim() || null,
      try_app_url: tryUrlCheck.normalizedUrl ?? null,
      github_url: ghUrlCheck.normalizedUrl ?? null,
      is_reel: format === 'reel' || media?.kind === 'video',
      reel_demo_theme: format === 'reel' && !media && !youtubeUrl.trim() ? 'waveform' : undefined,
      title: cleanTitle,
      body: cleanBody,
      external_url: urlCheck.normalizedUrl ?? tryUrlCheck.normalizedUrl ?? null,
      media,
      tags,
      author_username: authorUsername,
      author_display_name: authorDisplayName,
      author_weight: authorWeight,
      upvotes: 1,
      liked_by: [authorUsername],
      reactions: {},
      created_at: new Date().toISOString(),
      comments: [],
      proposals: [],
    };

    onPublish(newPost);
    setTitle('');
    setBody('');
    setExternalUrl('');
    setYoutubeUrl('');
    setTryAppUrl('');
    setGithubUrl('');
    setRoastRequested(false);
    setStuckTool('');
    setMedia(null);
    setEditingMedia(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#050705] text-[#f5f8f2]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-post-reel-title"
    >
      {/* Full-Screen Desktop Window Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#080b07] px-5">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white"
        >
          <X className="h-4 w-4" />
          Cancel
        </button>

        <div className="flex items-center gap-3">
          <h2 id="create-post-reel-title" className="text-sm font-bold text-white">
            VibeRoom Upload Studio
          </h2>
          <div className="flex rounded-full border border-white/10 bg-[#050705] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setFormat('reel')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition ${
                format === 'reel' ? 'vibe-yellow-grad' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Clapperboard className="h-3 w-3" />
              Reel
            </button>
            <button
              type="button"
              onClick={() => setFormat('post')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition ${
                format === 'post' ? 'vibe-accent-grad' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ImageIcon className="h-3 w-3" />
              Post
            </button>
          </div>
        </div>

        <button
          type="submit"
          form="creator-window-form"
          disabled={!urlCheck.valid}
          className="vibe-yellow-grad rounded-full px-5 py-1.5 text-xs font-bold transition hover:opacity-95 disabled:opacity-50"
        >
          Share {format === 'reel' ? 'Reel' : 'Post'}
        </button>
      </header>

      {/* Full-Screen Split Pane: Left Open Media Stage + Right Borderless Inspector */}
      <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-12">
        {/* Left Media / Crop / Trim Canvas */}
        <div className="vibe-grid-bg flex items-center justify-center p-6 lg:col-span-7 lg:border-r lg:border-white/[0.08]">
          <div className="w-full max-w-xl">
            {editingMedia ? (
              <MediaUploadEditor
                onAttach={(attached) => {
                  setMedia(attached);
                  if (attached.kind === 'video') setFormat('reel');
                  setEditingMedia(false);
                }}
                onCancel={() => setEditingMedia(false)}
              />
            ) : media ? (
              <div className="space-y-3 text-center">
                <div
                  className={`relative mx-auto w-full overflow-hidden rounded-xl bg-black ${aspectClass(
                    media.adjustments.aspect
                  )}`}
                >
                  {media.kind === 'image' ? (
                    <img
                      src={media.url}
                      alt="Adjusted preview"
                      style={{
                        filter: buildMediaFilterCss(media.adjustments),
                        objectPosition: `${media.adjustments.panX}% ${media.adjustments.panY}%`,
                        transform: `scale(${media.adjustments.zoom})`,
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <video
                      src={media.url}
                      poster={media.adjustments.coverDataUrl}
                      controls
                      autoPlay
                      loop
                      muted={media.adjustments.muted}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setEditingMedia(true)}
                  className="text-xs font-semibold text-yellow-300 hover:underline"
                >
                  Re-adjust Frame / Trim / Filter
                </button>
              </div>
            ) : (
              <div className="py-16 text-center space-y-3">
                <p className="text-sm text-zinc-400">No media attached yet.</p>
                <button
                  type="button"
                  onClick={() => setEditingMedia(true)}
                  className="vibe-yellow-grad rounded-full px-5 py-2 text-xs font-bold"
                >
                  Open Image / Video Editor
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Clean Inspector Rail */}
        <form
          id="creator-window-form"
          onSubmit={handleSubmit}
          className="flex flex-col justify-between bg-[#080b07] p-6 lg:col-span-5"
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
              <span className="vibe-story-ring flex h-10 w-10 items-center justify-center rounded-full p-[2px]">
                <span className="flex h-full w-full items-center justify-center rounded-full bg-[#050705] text-xs font-bold text-white">
                  {authorDisplayName[0]?.toUpperCase()}
                </span>
              </span>
              <div className="text-xs">
                <div className="font-bold text-white">@{authorUsername}</div>
                <div className="text-zinc-500">Publishing to Homepage</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Category
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['SaaS', 'AI Agents', 'UI / Design', 'DevTools', 'Bugs & Rescue', 'Roast My App', 'Games'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        category === cat
                          ? 'bg-[#8ce619] text-[#050a03] font-bold'
                          : 'bg-white/[0.06] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Post Type
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['update', 'idea', 'problem', 'link'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKind(k)}
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                      kind === k
                        ? 'bg-yellow-400 text-[#090702] font-bold'
                        : 'bg-white/[0.06] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Headline — what did you ship or discover?"
              className="w-full border-b border-white/15 bg-transparent py-2 text-sm font-semibold text-white placeholder:text-zinc-600 focus:border-[#8ce619] focus:outline-none"
            />

            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your caption, technical notes, or what feedback you want..."
              className="w-full resize-none border-b border-white/15 bg-transparent py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-[#8ce619] focus:outline-none"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Built With
                <select
                  value={builtWith}
                  onChange={(e) => setBuiltWith(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#0b0d0a] px-2.5 py-1.5 text-xs font-medium text-white"
                >
                  {['Claude Code', 'Antigravity', 'Cursor', 'Lovable', 'Bolt.new', 'Windsurf', 'v0'].map((tool) => (
                    <option key={tool} value={tool}>
                      {tool}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Stuck? Call Tool Helpers
                <select
                  value={stuckTool}
                  onChange={(e) => setStuckTool(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#0b0d0a] px-2.5 py-1.5 text-xs font-medium text-white"
                >
                  <option value="">Not stuck</option>
                  <option value="Claude Code">Stuck in Claude Code</option>
                  <option value="Antigravity">Stuck in Antigravity</option>
                  <option value="Cursor">Stuck in Cursor</option>
                  <option value="Supabase">Stuck in Supabase / RLS</option>
                </select>
              </label>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-yellow-400/30 bg-yellow-400/10 px-3 py-2 text-xs font-semibold text-yellow-200">
              <input
                type="checkbox"
                checked={roastRequested}
                onChange={(e) => setRoastRequested(e.target.checked)}
                className="accent-[#facc15]"
              />
              Roast My App (invite blunt, honest UX feedback)
            </label>

            <input
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="Optional YouTube demo link (https://youtube.com/watch?v=...)"
              className="w-full border-b border-white/15 bg-transparent py-2 text-xs text-white placeholder:text-zinc-600 focus:border-[#8ce619] focus:outline-none"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={tryAppUrl}
                onChange={(e) => setTryAppUrl(e.target.value)}
                placeholder="30-sec Live App Try URL (https://...)"
                className="w-full border-b border-white/15 bg-transparent py-2 text-xs text-white placeholder:text-zinc-600 focus:border-[#8ce619] focus:outline-none"
              />
              <input
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="GitHub Repo URL (https://github.com/...)"
                className="w-full border-b border-white/15 bg-transparent py-2 text-xs text-white placeholder:text-zinc-600 focus:border-[#8ce619] focus:outline-none"
              />
            </div>
            {(!urlCheck.valid || !tryUrlCheck.valid || !ghUrlCheck.valid) && (
              <p className="text-xs text-rose-400">URLs must start with https:// (or http://localhost).</p>
            )}

            <input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Tags (react, cursor, supabase)"
              className="w-full border-b border-white/15 bg-transparent py-2 text-xs text-white placeholder:text-zinc-600 focus:border-[#8ce619] focus:outline-none"
            />

            {scrubCheck.hasSecrets && (
              <div className="flex items-center gap-2 text-xs text-yellow-300">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{scrubCheck.findings.length} secret(s) detected and auto-redacted.</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.08] pt-4 text-[11px] text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#8ce619]" />
              EXIF &amp; secrets scrubbed before publish
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
