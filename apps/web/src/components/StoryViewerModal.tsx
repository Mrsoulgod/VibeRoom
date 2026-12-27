import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Send, Video, X } from 'lucide-react';
import type { BuilderStory } from '../lib/demoData.js';

interface StoryViewerModalProps {
  stories: BuilderStory[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (idx: number) => void;
  onReplyStory: (story: BuilderStory, replyText: string) => void;
}

export function StoryViewerModal({
  stories,
  activeIndex,
  onClose,
  onSelectIndex,
  onReplyStory,
}: StoryViewerModalProps) {
  const [progress, setProgress] = useState(0);
  const [reply, setReply] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  useEffect(() => {
    if (activeIndex === null) return;
    setProgress(0);
    const start = Date.now();
    const duration = 6000;

    const timer = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / duration) * 100);
      setProgress(pct);
      if (pct >= 100) {
        if (activeIndex + 1 < stories.length) {
          onSelectIndex(activeIndex + 1);
        } else {
          onClose();
        }
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [activeIndex, stories.length, onSelectIndex, onClose]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && activeIndex + 1 < stories.length) onSelectIndex(activeIndex + 1);
      if (e.key === 'ArrowLeft' && activeIndex > 0) onSelectIndex(activeIndex - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, stories.length, onSelectIndex, onClose]);

  if (activeIndex === null || !stories[activeIndex]) return null;
  const story = stories[activeIndex]!;

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    onReplyStory(story, reply.trim());
    setReply('');
    setSentNotice(true);
    window.setTimeout(() => setSentNotice(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close story"
        className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
      >
        <X className="h-5 w-5" />
      </button>

      {activeIndex > 0 && (
        <button
          type="button"
          onClick={() => onSelectIndex(activeIndex - 1)}
          aria-label="Previous story"
          className="mr-3 hidden rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 sm:block"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}

      <div
        className={`animate-fade-up relative flex h-[620px] w-full max-w-[380px] flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b ${story.accent_bg} p-5 shadow-2xl`}
      >
        {/* Top Segmented Progress Bars */}
        <div className="space-y-3">
          <div className="flex gap-1.5">
            {stories.map((s, idx) => (
              <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full bg-[#8ce619] transition-all duration-75"
                  style={{
                    width: idx < activeIndex ? '100%' : idx === activeIndex ? `${progress}%` : '0%',
                  }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <Link
              to={`/u/${story.username}`}
              onClick={onClose}
              className="flex items-center gap-2.5"
            >
              <span className="vibe-accent-grad flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-[#050a03]">
                {story.display_name[0]?.toUpperCase()}
              </span>
              <div>
                <div className="text-xs font-semibold text-white">@{story.username}</div>
                <div className="text-[10px] text-[#9df32a]">
                  {story.vibe_tag} · {story.posted_ago}
                </div>
              </div>
            </Link>

            <Link
              to={`/match?room=${encodeURIComponent(story.username)}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#8ce619] hover:text-[#050a03]"
            >
              <Video className="h-3 w-3" />
              Call
            </Link>
          </div>
        </div>

        {/* Story Body */}
        <div className="my-auto space-y-4 py-6">
          <h3 className="text-2xl font-bold leading-snug text-white">{story.headline}</h3>
          {story.snippet && (
            <pre className="overflow-x-auto rounded-2xl border border-[#8ce619]/25 bg-black/55 p-3.5 font-mono text-xs leading-relaxed text-[#9df32a]">
              {story.snippet}
            </pre>
          )}
          {story.media_url && (
            <img
              src={story.media_url}
              alt={story.headline}
              className="max-h-56 w-full rounded-2xl object-cover"
            />
          )}
        </div>

        {/* Bottom Reply Bar */}
        <form onSubmit={handleReply} className="space-y-2">
          {sentNotice && (
            <div className="text-center text-[11px] font-semibold text-[#8ce619]">
              Reply sent to @{story.username}
            </div>
          )}
          <div className="flex items-center gap-2">
            <input
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={`Reply to @${story.username}...`}
              className="flex-1 rounded-full border border-white/20 bg-black/45 px-4 py-2 text-xs text-white placeholder:text-zinc-400 focus:border-[#8ce619] focus:outline-none"
            />
            <button
              type="submit"
              className="vibe-accent-grad flex h-9 w-9 items-center justify-center rounded-full text-[#050a03]"
              aria-label="Send story reply"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </div>

      {activeIndex + 1 < stories.length && (
        <button
          type="button"
          onClick={() => onSelectIndex(activeIndex + 1)}
          aria-label="Next story"
          className="ml-3 hidden rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 sm:block"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
