import { Link } from 'react-router-dom';
import { AlertTriangle, BarChart3, Lightbulb, SlidersHorizontal, Wrench } from 'lucide-react';
import type { SessionRecord } from '../lib/demoData.js';

const STATUS_META: Record<
  SessionRecord['status'],
  { label: string; className: string; icon: typeof Lightbulb }
> = {
  idea: {
    label: 'Idea',
    className: 'border-green-500/30 bg-green-500/10 text-green-300',
    icon: Lightbulb,
  },
  building: {
    label: 'Building',
    className: 'border-lime-500/30 bg-lime-500/10 text-lime-300',
    icon: Wrench,
  },
  stuck: {
    label: 'Stuck — Help!',
    className: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    icon: AlertTriangle,
  },
  polishing: {
    label: 'Polishing',
    className: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    icon: SlidersHorizontal,
  },
};

export function SessionCard({ session }: { session: SessionRecord }) {
  const meta = STATUS_META[session.status];
  const StatusIcon = meta.icon;

  return (
    <Link
      to={`/s/${session.slug}`}
      className="vibe-surface-grad group flex flex-col justify-between rounded-2xl border border-white/[0.08] p-5 transition hover:border-lime-500/50 focus:outline-none focus:ring-2 focus:ring-lime-500"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.className}`}
          >
            <StatusIcon className="h-3 w-3" />
            {meta.label}
          </span>

          <div className="flex items-center gap-1.5 text-xs text-[#d6d3ca]">
            <BarChart3 className="h-3.5 w-3.5 text-[#d97757]" />
            <span className="font-semibold">
              {session.rating_count > 0 ? session.weighted_rating_avg.toFixed(1) : 'New'}
            </span>
            <span className="text-[#7c7970]">({session.rating_count})</span>
          </div>
        </div>

        <h3 className="mt-3 text-base font-semibold tracking-tight text-white group-hover:text-lime-300">
          {session.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-zinc-400">{session.idea_one_liner}</p>

        {session.status === 'stuck' && session.stuck_note && (
          <div className="mt-3 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            <span className="font-medium text-rose-300">Blocker: </span>
            {session.stuck_note}
          </div>
        )}
      </div>

      <div className="mt-4 space-y-2.5 border-t border-white/[0.06] pt-3">
        <div className="flex flex-wrap gap-1.5">
          {session.stack.slice(0, 5).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-[#1b1b19] px-2 py-0.5 text-[11px] font-medium text-[#d6d3ca]"
            >
              {tag}
            </span>
          ))}
          {session.help_wanted_tags.slice(0, 3).map((tag) => (
            <span
              key={`hw-${tag}`}
              className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-300"
            >
              ? {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-[#7c7970]">
          <span>@{session.host?.username ?? 'host'}</span>
          <span>{new Date(session.created_at).toLocaleDateString()}</span>
        </div>
      </div>
    </Link>
  );
}
