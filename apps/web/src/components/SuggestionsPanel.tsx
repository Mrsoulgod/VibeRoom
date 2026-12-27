import React, { useState } from 'react';
import { Check, Lightbulb, X } from 'lucide-react';
import type { SuggestionRecord } from '../lib/demoData.js';

interface SuggestionsPanelProps {
  suggestions: SuggestionRecord[];
  isHost: boolean;
  canInteract: boolean;
  onRequireAuth: () => void;
  onPropose: (input: { title: string; suggestedPrompt: string; rationale: string }) => Promise<void>;
  onReview: (id: string, decision: 'accepted' | 'rejected') => Promise<void>;
}

export function SuggestionsPanel({
  suggestions,
  isHost,
  canInteract,
  onRequireAuth,
  onPropose,
  onReview,
}: SuggestionsPanelProps) {
  const [title, setTitle] = useState('');
  const [suggestedPrompt, setSuggestedPrompt] = useState('');
  const [rationale, setRationale] = useState('');
  const [openForm, setOpenForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !suggestedPrompt.trim()) return;
    await onPropose({ title: title.trim(), suggestedPrompt: suggestedPrompt.trim(), rationale: rationale.trim() });
    setTitle('');
    setSuggestedPrompt('');
    setRationale('');
    setOpenForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
          <Lightbulb className="h-4 w-4 text-amber-400" />
          Try-This-Prompt Suggestions
        </h3>
        <button
          type="button"
          onClick={() => (canInteract ? setOpenForm(!openForm) : onRequireAuth())}
          className="rounded-xl bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
        >
          {openForm ? 'Close' : '+ Propose Prompt'}
        </button>
      </div>

      {openForm && (
        <form onSubmit={handleSubmit} className="space-y-2.5 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <input
            required
            minLength={3}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Short title (e.g. 'Use offscreen canvas for iOS EXIF')"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
          />
          <textarea
            required
            minLength={5}
            rows={3}
            value={suggestedPrompt}
            onChange={(e) => setSuggestedPrompt(e.target.value)}
            placeholder="Prompt card for the host to copy into Cursor / Claude Code..."
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-xs text-zinc-100"
          />
          <input
            value={rationale}
            onChange={(e) => setRationale(e.target.value)}
            placeholder="Why this helps (optional)"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-amber-500 px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-amber-400"
            >
              Submit Suggestion
            </button>
          </div>
        </form>
      )}

      {suggestions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-500">
          No prompt suggestions yet. Propose one to help the host ship faster!
        </div>
      ) : (
        <div className="space-y-3">
          {suggestions.map((s) => (
            <div key={s.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-zinc-100">{s.title}</h4>
                  <p className="text-[11px] text-zinc-500">Proposed by @{s.author?.username ?? 'helper'}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                    s.status === 'accepted'
                      ? 'bg-lime-500/15 text-lime-300'
                      : s.status === 'rejected'
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {s.status}
                </span>
              </div>

              <pre className="mt-2.5 whitespace-pre-wrap rounded-xl bg-zinc-950 p-3 text-xs text-zinc-200">
                {s.suggested_prompt}
              </pre>
              {s.rationale && <p className="mt-2 text-xs text-zinc-400">{s.rationale}</p>}

              {isHost && s.status === 'pending' && (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onReview(s.id, 'accepted')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-lime-500"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Accept &amp; Use
                  </button>
                  <button
                    type="button"
                    onClick={() => onReview(s.id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
                  >
                    <X className="h-3.5 w-3.5" />
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
