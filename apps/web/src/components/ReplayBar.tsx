import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { PromptEntryRecord, SnapshotRecord } from '../lib/demoData.js';

export interface TimelineEvent {
  id: string;
  kind: 'snapshot' | 'prompt';
  createdAt: string;
  label: string;
  snapshotId?: string;
}

interface ReplayBarProps {
  snapshots: SnapshotRecord[];
  prompts: PromptEntryRecord[];
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
}

export function buildChronologicalTimeline(
  snapshots: SnapshotRecord[],
  prompts: PromptEntryRecord[]
): TimelineEvent[] {
  const events: TimelineEvent[] = [
    ...snapshots.map((s, i) => ({
      id: `snap-${s.id}`,
      kind: 'snapshot' as const,
      createdAt: s.created_at,
      label: `Snapshot #${i + 1}: ${s.note || s.kind}`,
      snapshotId: s.id,
    })),
    ...prompts.map((p, i) => ({
      id: `prompt-${p.id}`,
      kind: 'prompt' as const,
      createdAt: p.created_at,
      label: `Prompt #${i + 1} (${p.tool_name})`,
    })),
  ];

  events.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  return events;
}

export function ReplayBar({ snapshots, prompts, activeIndex, onSelectIndex }: ReplayBarProps) {
  const events = buildChronologicalTimeline(snapshots, prompts);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing || events.length <= 1) return;
    const timer = window.setInterval(() => {
      onSelectIndex(activeIndex + 1 >= events.length ? 0 : activeIndex + 1);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [playing, activeIndex, events.length, onSelectIndex]);

  if (events.length === 0) return null;

  const clampedIdx = Math.max(0, Math.min(events.length - 1, activeIndex));
  const current = events[clampedIdx]!;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying(!playing)}
            aria-label={playing ? 'Pause replay' : 'Play replay'}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-lime-500"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onSelectIndex(Math.max(0, clampedIdx - 1))}
            disabled={clampedIdx === 0}
            aria-label="Previous step"
            className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onSelectIndex(Math.min(events.length - 1, clampedIdx + 1))}
            disabled={clampedIdx === events.length - 1}
            aria-label="Next step"
            className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 disabled:opacity-40"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              onSelectIndex(events.length - 1);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2 py-1 text-[11px] text-zinc-300 hover:bg-zinc-800"
          >
            <RotateCcw className="h-3 w-3" />
            Live
          </button>
        </div>

        <div className="text-zinc-300">
          <span className="font-semibold text-lime-300">
            Step {clampedIdx + 1}/{events.length}:
          </span>{' '}
          {current.label}
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={Math.max(0, events.length - 1)}
        value={clampedIdx}
        onChange={(e) => {
          setPlaying(false);
          onSelectIndex(Number(e.target.value));
        }}
        aria-label="Session chronological replay scrubber"
        className="mt-2.5 h-1.5 w-full cursor-pointer accent-lime-500"
      />
    </div>
  );
}
