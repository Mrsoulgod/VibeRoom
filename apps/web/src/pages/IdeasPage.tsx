import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUp,
  Award,
  CheckCircle2,
  GitBranch,
  Layers,
  Lightbulb,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { sanitizePlainText, scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { awardCommunityKarma, mutateNetworkState, useNetworkState } from '../lib/socialStore.js';
import type {
  IdeaProposalCategory,
  IdeaProposalStatus,
  IdeaRefinement,
  VibeRoomIdeaProposal,
} from '../lib/demoData.js';

interface IdeasPageProps {
  onAwardXp: (xp: number) => void;
}

const CATEGORIES: IdeaProposalCategory[] = [
  'Core Platform',
  'Vibe Bar',
  'App Showcase',
  'Live Rooms & Video',
  'Security & Privacy',
  'UX & Design',
];

const ANGLES: IdeaRefinement['angle_tag'][] = [
  'UX Twist',
  'Architecture',
  'Growth Loop',
  'Edge Case',
];

const STATUS_META: Record<IdeaProposalStatus, { label: string; badgeClass: string }> = {
  proposed: { label: 'Proposed', badgeClass: 'border-white/20 bg-white/5 text-zinc-300' },
  nominated: { label: 'Nominated', badgeClass: 'border-[#facc15] bg-[#facc15] text-[#141711]' },
  under_consideration: { label: 'Under Consideration', badgeClass: 'border-[#8ce619] bg-[#8ce619]/15 text-[#8ce619]' },
  building: { label: 'In Active Build', badgeClass: 'border-sky-400 bg-sky-400/15 text-sky-300' },
  shipped: { label: 'Shipped', badgeClass: 'border-emerald-400 bg-emerald-500/20 text-emerald-300' },
};

export function IdeasPage({ onAwardXp }: IdeasPageProps) {
  const { profile } = useAuth();
  const net = useNetworkState();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IdeaProposalCategory>('Core Platform');
  const [problemStatement, setProblemStatement] = useState('');
  const [proposedSolution, setProposedSolution] = useState('');
  const [expectedImpact, setExpectedImpact] = useState('');

  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'nominations' | 'upvotes' | 'newest'>('nominations');

  const [openRefineId, setOpenRefineId] = useState<string | null>(null);
  const [refineAngle, setRefineAngle] = useState<IdeaRefinement['angle_tag']>('UX Twist');
  const [refineDraft, setRefineDraft] = useState('');

  const myHandle = profile?.username ?? 'builder';
  const myDisplay = profile?.display_name ?? 'Builder';

  const handleProposeIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !problemStatement.trim() || !proposedSolution.trim()) return;

    const cleanTitle = sanitizePlainText(scrubSecrets(title).redactedText);
    const cleanProblem = sanitizePlainText(scrubSecrets(problemStatement).redactedText);
    const cleanSolution = sanitizePlainText(scrubSecrets(proposedSolution).redactedText);
    const cleanImpact = expectedImpact.trim()
      ? sanitizePlainText(scrubSecrets(expectedImpact).redactedText)
      : '';

    const proposal: VibeRoomIdeaProposal = {
      id: `idea-${crypto.randomUUID()}`,
      title: cleanTitle,
      category,
      problem_statement: cleanProblem,
      proposed_solution: cleanSolution,
      expected_impact: cleanImpact,
      author_username: myHandle,
      author_display_name: myDisplay,
      status: 'proposed',
      upvotes_by: [myHandle],
      nominated_by: [],
      refinements: [],
      created_at: new Date().toISOString(),
    };

    mutateNetworkState((prev) => ({
      ...prev,
      ideaProposals: [proposal, ...prev.ideaProposals],
    }));

    awardCommunityKarma(myHandle, 25, undefined, 15);
    onAwardXp(25);
    setTitle('');
    setProblemStatement('');
    setProposedSolution('');
    setExpectedImpact('');
  };

  const toggleUpvote = (proposalId: string) => {
    mutateNetworkState((prev) => ({
      ...prev,
      ideaProposals: prev.ideaProposals.map((item) => {
        if (item.id !== proposalId) return item;
        const exists = item.upvotes_by.includes(myHandle);
        return {
          ...item,
          upvotes_by: exists
            ? item.upvotes_by.filter((u) => u !== myHandle)
            : [...item.upvotes_by, myHandle],
        };
      }),
    }));
  };

  const toggleNominate = (proposalId: string) => {
    let added = false;
    mutateNetworkState((prev) => ({
      ...prev,
      ideaProposals: prev.ideaProposals.map((item) => {
        if (item.id !== proposalId) return item;
        const exists = item.nominated_by.includes(myHandle);
        added = !exists;
        const nextNominations = exists
          ? item.nominated_by.filter((u) => u !== myHandle)
          : [...item.nominated_by, myHandle];
        const nextStatus: IdeaProposalStatus =
          item.status === 'proposed' && nextNominations.length >= 2
            ? 'nominated'
            : item.status === 'nominated' && nextNominations.length < 2
              ? 'proposed'
              : item.status;
        return {
          ...item,
          nominated_by: nextNominations,
          status: nextStatus,
        };
      }),
    }));
    if (added) {
      awardCommunityKarma(myHandle, 10, 'reactions_given', 10);
      onAwardXp(10);
    }
  };

  const advanceStatus = (proposalId: string, nextStatus: IdeaProposalStatus) => {
    mutateNetworkState((prev) => ({
      ...prev,
      ideaProposals: prev.ideaProposals.map((item) =>
        item.id === proposalId ? { ...item, status: nextStatus } : item
      ),
    }));
  };

  const submitRefinement = (proposalId: string) => {
    const cleanNote = sanitizePlainText(scrubSecrets(refineDraft).redactedText).trim();
    if (!cleanNote) return;

    const refinement: IdeaRefinement = {
      id: crypto.randomUUID(),
      author_username: myHandle,
      author_display_name: myDisplay,
      angle_tag: refineAngle,
      note: cleanNote,
      created_at: new Date().toISOString(),
    };

    mutateNetworkState((prev) => ({
      ...prev,
      ideaProposals: prev.ideaProposals.map((item) =>
        item.id === proposalId
          ? { ...item, refinements: [...item.refinements, refinement] }
          : item
      ),
    }));

    awardCommunityKarma(myHandle, 15, 'reviews_given_count', 10);
    onAwardXp(15);
    setRefineDraft('');
    setOpenRefineId(null);
  };

  const filteredProposals = useMemo(() => {
    const list = net.ideaProposals.filter((p) => {
      if (filterStatus !== 'ALL' && p.status !== filterStatus) return false;
      if (filterCategory !== 'ALL' && p.category !== filterCategory) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'nominations') {
        const diff = b.nominated_by.length - a.nominated_by.length;
        if (diff !== 0) return diff;
        return b.upvotes_by.length - a.upvotes_by.length;
      }
      if (sortBy === 'upvotes') {
        return b.upvotes_by.length - a.upvotes_by.length;
      }
      return b.created_at.localeCompare(a.created_at);
    });
  }, [net.ideaProposals, filterStatus, filterCategory, sortBy]);

  const nominatedCount = net.ideaProposals.filter(
    (p) => p.status === 'nominated' || p.status === 'under_consideration' || p.nominated_by.length >= 1
  ).length;

  return (
    <main className="vibe-kraft-board min-h-[calc(100vh-3rem)] px-4 py-7 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        {/* TOP HEADER */}
        <section className="vibe-paper-note vibe-tape-strip vibe-tilt-card tilt-n05 vibe-zine-cut p-6 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded bg-[#141711] px-2.5 py-1 font-mono text-[10px] font-black text-[#8ce619]">
                <Lightbulb className="h-3.5 w-3.5" />
                IDEATE &amp; NOMINATE · SHAPE VIBEROOM&apos;S ROADMAP
              </div>
              <h1 className="font-display text-3xl font-black text-[#141711] sm:text-4xl">
                Propose ideas, refine concepts, and nominate what ships next.
              </h1>
              <p className="text-xs leading-relaxed text-neutral-800 sm:text-sm">
                Builders co-design VibeRoom together. Pitch a platform capability, add technical or UX refinements onto other proposals, and nominate top ideas to enter active consideration.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 rounded-2xl border-2 border-[#141711] bg-[#141711] p-4 text-center text-white">
              <div>
                <div className="font-mono text-lg font-black text-[#8ce619]">{net.ideaProposals.length}</div>
                <div className="font-mono text-[9px] text-zinc-400">PROPOSED</div>
              </div>
              <div>
                <div className="font-mono text-lg font-black text-[#facc15]">{nominatedCount}</div>
                <div className="font-mono text-[9px] text-zinc-400">NOMINATED</div>
              </div>
              <div>
                <div className="font-mono text-lg font-black text-sky-400">
                  {net.ideaProposals.reduce((acc, p) => acc + p.refinements.length, 0)}
                </div>
                <div className="font-mono text-[9px] text-zinc-400">REFINEMENTS</div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* LEFT: PROPOSE AN IDEA FOR VIBEROOM */}
          <section className="lg:col-span-5 rounded-2xl border border-white/15 bg-[#121610] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-black text-white">Propose an Idea for VibeRoom</h2>
              <span className="font-mono text-[10px] font-bold text-[#8ce619]">+25 Karma</span>
            </div>
            <p className="text-xs text-[#9da694]">
              Frame the builder problem clearly, describe your proposed solution, and let the community ideate and nominate it.
            </p>

            <form onSubmit={handleProposeIdea} className="space-y-3">
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Idea title (e.g. Live GitHub PR diff preview inside Vibe Bar)"
                className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#8ce619] focus:outline-none"
              />

              <label className="block font-mono text-[10px] uppercase text-[#9da694]">
                Platform Area
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as IdeaProposalCategory)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <textarea
                required
                rows={2}
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
                placeholder="Problem: What friction or gap do builders hit right now?"
                className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#8ce619] focus:outline-none"
              />

              <textarea
                required
                rows={3}
                value={proposedSolution}
                onChange={(e) => setProposedSolution(e.target.value)}
                placeholder="Proposed Solution: How should VibeRoom design & build it?"
                className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#8ce619] focus:outline-none"
              />

              <input
                value={expectedImpact}
                onChange={(e) => setExpectedImpact(e.target.value)}
                placeholder="Expected Impact (optional: e.g. faster 1v1 reviews, higher activation)"
                className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#8ce619] focus:outline-none"
              />

              <button
                type="submit"
                className="vibe-accent-grad w-full rounded-xl border-2 border-[#141711] py-2.5 text-xs font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
              >
                Submit Idea Proposal (+25 Karma)
              </button>
            </form>

            <div className="flex items-start gap-2 rounded-xl border border-[#8ce619]/25 bg-[#8ce619]/5 p-3 text-[11px] text-[#c6cebf]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8ce619]" />
              <span>Proposals with 2+ community nominations automatically move to Nominated status for build review.</span>
            </div>
          </section>

          {/* RIGHT: NOMINATION QUEUE & COLLABORATIVE IDEATION */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-black text-white">
                <TrendingUp className="h-4 w-4 text-[#facc15]" />
                Community Nominations &amp; Proposals ({filteredProposals.length})
              </h2>

              <div className="flex items-center gap-2 font-mono text-[10px]">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="rounded-lg border border-white/15 bg-[#121610] px-2.5 py-1 text-white"
                >
                  <option value="nominations">Sort: Most Nominated</option>
                  <option value="upvotes">Sort: Top Upvoted</option>
                  <option value="newest">Sort: Newest</option>
                </select>
              </div>
            </div>

            {/* Filters */}
            <div className="space-y-2 rounded-xl border border-white/10 bg-[#121610] p-3">
              <div className="flex flex-wrap gap-1.5">
                {['ALL', 'nominated', 'under_consideration', 'proposed', 'building', 'shipped'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilterStatus(st)}
                    className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                      filterStatus === st
                        ? 'bg-[#8ce619] text-[#141711]'
                        : 'border border-white/10 bg-[#0b0d0a] text-zinc-300 hover:border-[#8ce619]/50'
                    }`}
                  >
                    {st === 'ALL' ? 'All Statuses' : STATUS_META[st as IdeaProposalStatus].label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilterCategory('ALL')}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                    filterCategory === 'ALL'
                      ? 'bg-[#facc15] text-[#141711]'
                      : 'border border-white/10 bg-[#0b0d0a] text-zinc-400 hover:text-white'
                  }`}
                >
                  All Areas
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCategory(cat)}
                    className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                      filterCategory === cat
                        ? 'bg-[#facc15] text-[#141711]'
                        : 'border border-white/10 bg-[#0b0d0a] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredProposals.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-white/15 bg-[#121610] p-10 text-center space-y-2">
                <Layers className="mx-auto h-7 w-7 text-[#facc15]" />
                <div className="font-mono text-xs font-bold text-[#facc15]">
                  NO PROPOSALS IN THIS VIEW YET
                </div>
                <p className="text-xs text-[#9da694]">
                  Propose the first platform improvement on the left — other builders can upvote, refine, and nominate it for the next build sprint.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProposals.map((item) => {
                  const hasUpvoted = item.upvotes_by.includes(myHandle);
                  const hasNominated = item.nominated_by.includes(myHandle);
                  const statusMeta = STATUS_META[item.status];
                  const isRefining = openRefineId === item.id;

                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-white/15 bg-[#121610] p-5 space-y-3.5 transition hover:border-[#8ce619]/45"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                            <span className={`rounded border px-2 py-0.5 font-black ${statusMeta.badgeClass}`}>
                              {statusMeta.label.toUpperCase()}
                            </span>
                            <span className="rounded bg-white/10 px-2 py-0.5 font-bold text-[#8ce619]">
                              {item.category}
                            </span>
                            <Link to={`/u/${item.author_username}`} className="text-[#9da694] hover:text-[#8ce619]">
                              by {item.author_display_name} (@{item.author_username})
                            </Link>
                          </div>
                          <h3 className="font-display text-lg font-black text-white">{item.title}</h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleUpvote(item.id)}
                            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold transition ${
                              hasUpvoted
                                ? 'border-[#8ce619] bg-[#8ce619]/15 text-[#8ce619]'
                                : 'border-white/15 bg-[#0b0d0a] text-zinc-300 hover:border-[#8ce619]'
                            }`}
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                            {item.upvotes_by.length}
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleNominate(item.id)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 font-mono text-xs font-black transition ${
                              hasNominated
                                ? 'border-[#141711] bg-[#facc15] text-[#141711]'
                                : 'border-[#facc15]/50 bg-[#facc15]/10 text-[#facc15] hover:bg-[#facc15] hover:text-[#141711]'
                            }`}
                          >
                            <Award className="h-3.5 w-3.5" />
                            {hasNominated ? `Nominated (${item.nominated_by.length})` : `Nominate (${item.nominated_by.length})`}
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
                        <div className="rounded-xl border border-white/10 bg-[#0b0d0a] p-3">
                          <div className="font-mono text-[9px] font-bold uppercase text-[#ff6242]">Problem</div>
                          <p className="mt-1 text-[#d5dcd0]">{item.problem_statement}</p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-[#0b0d0a] p-3">
                          <div className="font-mono text-[9px] font-bold uppercase text-[#8ce619]">Proposed Solution</div>
                          <p className="mt-1 text-[#d5dcd0]">{item.proposed_solution}</p>
                        </div>
                      </div>

                      {item.expected_impact && (
                        <div className="rounded-lg border border-[#facc15]/20 bg-[#facc15]/5 px-3 py-1.5 text-[11px] text-[#fde68a]">
                          <strong className="font-mono text-[10px] uppercase text-[#facc15]">Impact: </strong>
                          {item.expected_impact}
                        </div>
                      )}

                      {/* Refinements / Ideation Thread */}
                      {item.refinements.length > 0 && (
                        <div className="space-y-2 border-l-2 border-[#8ce619]/40 pl-3">
                          <div className="font-mono text-[10px] font-bold text-[#9da694]">
                            CO-IDEATION REFINEMENTS ({item.refinements.length})
                          </div>
                          {item.refinements.map((ref) => (
                            <div key={ref.id} className="rounded-lg bg-[#0b0d0a] px-3 py-2 text-xs">
                              <div className="flex items-center gap-2 font-mono text-[10px]">
                                <span className="rounded bg-[#8ce619]/15 px-1.5 py-0.5 font-bold text-[#8ce619]">
                                  {ref.angle_tag}
                                </span>
                                <span className="text-zinc-400">@{ref.author_username}</span>
                              </div>
                              <p className="mt-1 text-[#e8ece3]">{ref.note}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Footer Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                        <button
                          type="button"
                          onClick={() => setOpenRefineId(isRefining ? null : item.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b0d0a] px-3 py-1.5 text-[11px] font-semibold text-[#f3efe4] hover:border-[#8ce619]"
                        >
                          <GitBranch className="h-3.5 w-3.5 text-[#8ce619]" />
                          Ideate / Refine (+15 Karma)
                        </button>

                        {item.nominated_by.length >= 1 && item.status !== 'under_consideration' && item.status !== 'building' && item.status !== 'shipped' && (
                          <button
                            type="button"
                            onClick={() => advanceStatus(item.id, 'under_consideration')}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#8ce619]/40 bg-[#8ce619]/10 px-2.5 py-1 font-mono text-[10px] font-bold text-[#8ce619] hover:bg-[#8ce619] hover:text-[#141711]"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Mark Under Consideration
                          </button>
                        )}
                      </div>

                      {isRefining && (
                        <div className="animate-fade-up rounded-xl border border-[#8ce619]/35 bg-[#0b0d0a] p-3 space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#9da694]">
                              <MessageSquarePlus className="h-3 w-3 text-[#8ce619]" />
                              Angle:
                            </span>
                            {ANGLES.map((ang) => (
                              <button
                                key={ang}
                                type="button"
                                onClick={() => setRefineAngle(ang)}
                                className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                                  refineAngle === ang
                                    ? 'bg-[#facc15] text-[#141711]'
                                    : 'border border-white/10 text-zinc-400 hover:text-white'
                                }`}
                              >
                                {ang}
                              </button>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <input
                              value={refineDraft}
                              onChange={(e) => setRefineDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  submitRefinement(item.id);
                                }
                              }}
                              placeholder="Add a technical improvement, UX twist, or edge-case fix..."
                              className="flex-1 rounded-lg border border-white/15 bg-[#121610] px-3 py-1.5 text-xs text-white focus:border-[#8ce619] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => submitRefinement(item.id)}
                              className="vibe-accent-grad inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-black"
                            >
                              <Send className="h-3 w-3" />
                              Add
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
