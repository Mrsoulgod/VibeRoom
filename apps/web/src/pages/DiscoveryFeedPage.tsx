import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Flame, Search, Terminal } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';
import { DEMO_SESSIONS, type SessionRecord } from '../lib/demoData.js';
import { SessionCard } from '../components/SessionCard.js';

const STATUS_FILTERS = ['all', 'idea', 'building', 'stuck', 'polishing'] as const;

export function DiscoveryFeedPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [stackFilter, setStackFilter] = useState('');
  const [helpFilter, setHelpFilter] = useState('');
  const [sort, setSort] = useState<'trending' | 'recent' | 'top_rated'>('trending');
  const [cursor, setCursor] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const statusParam = searchParams.get('status') ?? 'all';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === '/' || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      if (!isSupabaseConfigured || !supabase) {
        if (active) {
          setSessions(DEMO_SESSIONS);
          setLoading(false);
        }
        return;
      }

      let q = supabase
        .from('sessions')
        .select(
          'id, slug, host_id, forked_from_id, title, idea_one_liner, stack, status, help_wanted_tags, visibility, preview_url, preview_approved, stuck_note, weighted_rating_avg, rating_count, activity_score, created_at, host:profiles!sessions_host_id_fkey(username, display_name, avatar_url)'
        )
        .eq('visibility', 'public')
        .is('deleted_at', null)
        .limit(20);

      if (statusParam !== 'all') q = q.eq('status', statusParam);
      if (stackFilter.trim()) q = q.contains('stack', [stackFilter.trim().toLowerCase()]);
      if (helpFilter.trim()) q = q.contains('help_wanted_tags', [helpFilter.trim().toLowerCase()]);

      if (sort === 'recent') q = q.order('created_at', { ascending: false });
      else if (sort === 'top_rated') q = q.order('weighted_rating_avg', { ascending: false });
      else q = q.order('activity_score', { ascending: false });

      const { data } = await q;
      if (active) {
        const mapped = ((data ?? []) as unknown as SessionRecord[]).map((row) => ({
          ...row,
          host: Array.isArray(row.host) ? row.host[0] : row.host,
        }));
        setSessions(mapped.length > 0 ? mapped : DEMO_SESSIONS);
        setCursor(mapped.length === 20 ? mapped[mapped.length - 1]?.created_at ?? null : null);
        setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [statusParam, stackFilter, helpFilter, sort]);

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return sessions
      .filter((s) => {
        if (statusParam !== 'all' && s.status !== statusParam) return false;
        if (stackFilter.trim() && !s.stack.some((t) => t.includes(stackFilter.trim().toLowerCase()))) return false;
        if (helpFilter.trim() && !s.help_wanted_tags.some((t) => t.includes(helpFilter.trim().toLowerCase()))) return false;
        if (!qLower) return true;
        return (
          s.title.toLowerCase().includes(qLower) ||
          s.idea_one_liner.toLowerCase().includes(qLower) ||
          s.stack.some((t) => t.includes(qLower))
        );
      })
      .sort((a, b) => {
        if (sort === 'recent') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        if (sort === 'top_rated') return b.weighted_rating_avg - a.weighted_rating_avg;
        return b.activity_score - a.activity_score;
      });
  }, [sessions, statusParam, stackFilter, helpFilter, query, sort]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <section className="vibe-surface-grad mb-8 rounded-3xl border border-white/[0.08] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-500/30 bg-lime-500/10 px-3 py-1 text-xs font-medium text-lime-300">
              <Terminal className="h-3.5 w-3.5" />
              Code in Cursor / Claude Code / Lovable · Collaborate here
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Live Vibe Coding Rooms
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Browse UI snapshots, redacted prompt timelines, collaborative whiteboards, and stuck-mode help requests.
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-[#090b08] px-4 py-3 text-xs text-zinc-400">
            <div className="font-semibold text-white">Guest access open</div>
            <div className="mt-0.5">No login needed to inspect &amp; replay</div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by session status">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                if (st === 'all') searchParams.delete('status');
                else searchParams.set('status', st);
                setSearchParams(searchParams);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium capitalize transition ${
                statusParam === st
                  ? 'vibe-accent-grad text-[#050a03] font-semibold'
                  : 'border border-white/[0.08] bg-[#0e120c] text-zinc-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#7c7970]" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sessions (Press /)"
              className="w-full rounded-xl border border-white/[0.08] bg-[#23221f] py-1.5 pl-8 pr-3 text-xs text-[#f3f1ec] placeholder:text-[#6f6d65] focus:border-[#d97757] focus:outline-none"
            />
          </div>

          <input
            value={stackFilter}
            onChange={(e) => setStackFilter(e.target.value)}
            placeholder="Stack (e.g. react)"
            className="w-32 rounded-xl border border-white/[0.08] bg-[#23221f] px-3 py-1.5 text-xs text-[#f3f1ec] placeholder:text-[#6f6d65]"
          />

          <input
            value={helpFilter}
            onChange={(e) => setHelpFilter(e.target.value)}
            placeholder="Help tag"
            className="w-28 rounded-xl border border-white/[0.08] bg-[#23221f] px-3 py-1.5 text-xs text-[#f3f1ec] placeholder:text-[#6f6d65]"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sort sessions"
            className="rounded-xl border border-white/[0.08] bg-[#23221f] px-3 py-1.5 text-xs text-[#f3f1ec]"
          >
            <option value="trending">Trending</option>
            <option value="recent">Newest</option>
            <option value="top_rated">Top Rated</option>
          </select>
        </div>
      </section>

      {/* Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 p-12 text-center">
          <Flame className="mx-auto h-8 w-8 text-zinc-600" />
          <h2 className="mt-3 text-sm font-semibold text-zinc-200">No matching sessions</h2>
          <p className="mt-1 text-xs text-zinc-500">Clear your filters or host the first session for this stack.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <SessionCard key={s.id} session={s} />
          ))}
        </div>
      )}

      {cursor && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setCursor(null)}
            className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
          >
            Cursor Page Loaded
          </button>
        </div>
      )}
    </main>
  );
}
