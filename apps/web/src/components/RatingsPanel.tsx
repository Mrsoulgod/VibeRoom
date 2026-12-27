import React, { useState } from 'react';
import { BarChart3, History } from 'lucide-react';
import { computeWeightedRatings } from '@viberoom/shared';
import type { RatingRecord } from '../lib/demoData.js';

interface RatingsPanelProps {
  ratings: RatingRecord[];
  currentUserId: string | null;
  isHost: boolean;
  onRequireAuth: () => void;
  onSubmitRating: (scores: {
    idea: number;
    ux: number;
    feasibility: number;
    polish: number;
    note: string;
  }) => Promise<void>;
}

const AXES = [
  { key: 'idea', label: 'Idea' },
  { key: 'ux', label: 'UX' },
  { key: 'feasibility', label: 'Feasibility' },
  { key: 'polish', label: 'Polish' },
] as const;

export function RatingsPanel({
  ratings,
  currentUserId,
  isHost,
  onRequireAuth,
  onSubmitRating,
}: RatingsPanelProps) {
  const existing = ratings.find((r) => r.user_id === currentUserId);
  const [scores, setScores] = useState({
    idea: existing?.idea_score ?? 4,
    ux: existing?.ux_score ?? 4,
    feasibility: existing?.feasibility_score ?? 4,
    polish: existing?.polish_score ?? 4,
  });
  const [note, setNote] = useState(existing?.note ?? '');
  const [saving, setSaving] = useState(false);

  const summary = computeWeightedRatings(ratings);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId) {
      onRequireAuth();
      return;
    }
    setSaving(true);
    await onSubmitRating({ ...scores, note });
    setSaving(false);
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#f3f1ec]">
            <BarChart3 className="h-4 w-4 text-[#d97757]" />
            Reputation-Weighted Rating
          </h3>
          <p className="text-[11px] text-zinc-500">
            1 rating per user · edits kept in history
          </p>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold text-amber-300">
            {summary.count > 0 ? summary.overallWeighted.toFixed(2) : '—'}
          </div>
          <div className="text-[11px] text-zinc-500">{summary.count} review(s)</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-zinc-950 p-2.5 flex justify-between">
          <span className="text-zinc-400">Idea</span>
          <span className="font-semibold text-zinc-100">{summary.idea || '—'}</span>
        </div>
        <div className="rounded-xl bg-zinc-950 p-2.5 flex justify-between">
          <span className="text-zinc-400">UX</span>
          <span className="font-semibold text-zinc-100">{summary.ux || '—'}</span>
        </div>
        <div className="rounded-xl bg-zinc-950 p-2.5 flex justify-between">
          <span className="text-zinc-400">Feasibility</span>
          <span className="font-semibold text-zinc-100">{summary.feasibility || '—'}</span>
        </div>
        <div className="rounded-xl bg-zinc-950 p-2.5 flex justify-between">
          <span className="text-zinc-400">Polish</span>
          <span className="font-semibold text-zinc-100">{summary.polish || '—'}</span>
        </div>
      </div>

      {!isHost && (
        <form onSubmit={handleSubmit} className="space-y-3 border-t border-zinc-800 pt-3">
          {AXES.map((axis) => (
            <div key={axis.key} className="flex items-center justify-between text-xs">
              <span className="text-zinc-300">{axis.label}</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setScores((prev) => ({ ...prev, [axis.key]: n }))}
                    className={`h-6 w-6 rounded-md text-[11px] font-semibold transition ${
                      scores[axis.key] >= n
                        ? 'bg-amber-400 text-zinc-950'
                        : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional short critique..."
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100"
          />

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-lime-500 disabled:opacity-50"
          >
            <History className="h-3.5 w-3.5" />
            {existing ? 'Update My Rating (Keeps History)' : 'Submit Rating'}
          </button>
        </form>
      )}
    </div>
  );
}
