import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowBigUp,
  Bookmark,
  Check,
  Copy,
  Flame,
  Plus,
  Search,
  Sliders,
  Terminal,
  X,
} from 'lucide-react';
import { sanitizePlainText, scrubSecrets } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { mutateNetworkState, useNetworkState } from '../lib/socialStore.js';
import type { CuratedPromptTemplate, PromptCategory } from '../lib/demoData.js';

interface CraftLabPageProps {
  vibeXp: number;
  onAwardXp: (xp: number) => void;
}

const PROMPT_CATEGORIES: Array<PromptCategory | 'Saved'> = [
  'All',
  'Architecture & Specs',
  'Bug Root-Cause',
  'Database & RLS',
  'UI & Motion',
  'Testing & Security',
  'Performance',
  'Saved',
];

const EXTRA_PROMPT_ARCHIVES: Omit<CuratedPromptTemplate, 'id'>[] = [
  {
    category: 'Bug Root-Cause',
    tool: 'Claude Code',
    title: 'WebRTC ICE & Track Replacement Debugger',
    description: 'Diagnoses stalled remote streams when toggling camera -> screen share tracks in RTCPeerConnection.',
    variables: ['target_file'],
    template: `Inspect {{target_file}} for WebRTC track replacement issues:
1. Verify RTCRtpSender.replaceTrack() preserves transceiver direction.
2. Ensure screenTrack.onended restores the previous video track cleanly.
3. Log ICE connection state transitions without leaking SDP tokens.`,
    upvotes: 68,
    author: 'kai_synth',
  },
  {
    category: 'Database & RLS',
    tool: 'Supabase SQL',
    title: 'Atomic SKIP LOCKED Matchmaking Queue RPC',
    description: 'Prevents race conditions where two concurrent requests match the same waiting user.',
    variables: ['table_name'],
    template: `Write a SECURITY DEFINER Postgres RPC over public.{{table_name}}:
1. Use SELECT ... FOR UPDATE SKIP LOCKED to claim one waiting row atomically.
2. Set search_path = public explicitly.
3. Return the matched room UUID or insert caller into waiting state.`,
    upvotes: 91,
    author: 'devon_db',
  },
  {
    category: 'UI & Motion',
    tool: 'Cursor / Tailwind',
    title: '60fps Scroll-Linked Sticky Narrative Component',
    description: 'Builds lag-free sticky scrollytelling sections without triggering React state churn on raw scroll events.',
    variables: ['feature'],
    template: `Implement {{feature}} with smooth 60fps scroll progress:
1. Batch getBoundingClientRect() reads inside requestAnimationFrame with passive scroll listeners.
2. Drive transforms and opacity via GPU-composited CSS properties only.
3. Keep the sticky stage inside a tall parent track and clean up listeners on unmount.`,
    upvotes: 77,
    author: 'sara_ux',
  },
];

function analyzePromptQuality(raw: string): {
  score: number;
  checks: { label: string; passed: boolean; fix: string }[];
  upgraded: string;
} {
  const lower = raw.toLowerCase();
  const hasValidation = /zod|schema|validate|constraint|type|typescript/.test(lower);
  const hasEdgeCases = /error|empty|loading|fallback|edge|timeout|rate limit/.test(lower);
  const hasSecurity = /auth|rls|sanitize|scrub|csrf|permission|owner/.test(lower);
  const hasTests = /test|vitest|assert|verify|check/.test(lower);

  const checks = [
    {
      label: 'Explicit Types & Schema Boundary',
      passed: hasValidation,
      fix: 'Specify exact TypeScript types or Zod schemas for inputs/outputs.',
    },
    {
      label: 'Error, Loading & Fallback States',
      passed: hasEdgeCases,
      fix: 'Require explicit handling for empty, loading, timeout, and error states.',
    },
    {
      label: 'Security & Auth Boundaries',
      passed: hasSecurity,
      fix: 'State auth, ownership, and input sanitization requirements upfront.',
    },
    {
      label: 'Verification / Test Criteria',
      passed: hasTests,
      fix: 'Ask for concrete unit tests or acceptance assertions before finishing.',
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.min(100, 20 + passedCount * 20);

  const missingAdditions = checks.filter((c) => !c.passed).map((c) => `- ${c.fix}`);
  const scrubbed = scrubSecrets(raw).redactedText.trim();
  const upgraded = missingAdditions.length
    ? `${scrubbed || 'Build [feature] cleanly.'}\n\nConstraints & Guardrails:\n${missingAdditions.join('\n')}`
    : scrubbed;

  return { score, checks, upgraded };
}

export function CraftLabPage({ vibeXp, onAwardXp }: CraftLabPageProps) {
  const { profile } = useAuth();
  const net = useNetworkState();

  const [mode, setMode] = useState<'workbench' | 'linter'>('workbench');
  const [category, setCategory] = useState<PromptCategory | 'Saved'>('All');
  const [search, setSearch] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(['pw-1']);
  const [upvotedIds, setUpvotedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [extraPages, setExtraPages] = useState(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Live variable hydration values
  const [vars, setVars] = useState<Record<string, string>>({
    feature: 'real-time comment threads',
    stack: 'React + TypeScript + Supabase RLS',
    symptom: 'stale WebSocket closure after reconnect',
    target_file: 'apps/web/src/components/PairCallStage.tsx',
    table_name: 'match_queue',
  });

  // Linter state
  const [linterDraft, setLinterDraft] = useState(
    'Build a user profile page with followers, posts, and video uploads in React.'
  );

  // Submit Prompt Slide-Over Window
  const [submitOpen, setSubmitOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<PromptCategory, 'All'>>('Architecture & Specs');
  const [newTool, setNewTool] = useState('Cursor / Claude Code');
  const [newDesc, setNewDesc] = useState('');
  const [newTemplate, setNewTemplate] = useState('');

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || mode !== 'workbench') return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setExtraPages((p) => (p < 10 ? p + 1 : p));
        }
      },
      { rootMargin: '300px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [mode]);

  const allPrompts = useMemo(() => {
    const generated: CuratedPromptTemplate[] = [];
    for (let page = 0; page < extraPages; page++) {
      EXTRA_PROMPT_ARCHIVES.forEach((tpl, idx) => {
        generated.push({
          ...tpl,
          id: `prompt-ext-${page}-${idx}`,
          title: `${tpl.title} · Rev ${page + 2}`,
        });
      });
    }
    return [...net.prompts, ...generated];
  }, [net.prompts, extraPages]);

  const filteredPrompts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPrompts.filter((p) => {
      if (category === 'Saved' && !savedIds.includes(p.id)) return false;
      if (category !== 'All' && category !== 'Saved' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.template.toLowerCase().includes(q)
      );
    });
  }, [allPrompts, category, search, savedIds]);

  const hydrateTemplate = (tpl: string) => {
    return tpl.replace(/\{\{([a-z_]+)\}\}/g, (_, key: string) => vars[key] || `{{${key}}}`);
  };

  const copyPrompt = async (id: string, text: string) => {
    await navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleUpvote = (id: string) => {
    const adding = !upvotedIds.includes(id);
    setUpvotedIds((prev) => (adding ? [...prev, id] : prev.filter((x) => x !== id)));
    mutateNetworkState((prev) => ({
      ...prev,
      prompts: prev.prompts.map((p) =>
        p.id === id ? { ...p, upvotes: p.upvotes + (adding ? 1 : -1) } : p
      ),
    }));
  };

  const handlePublishPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newTemplate.trim()) return;
    const scrubbedTemplate = scrubSecrets(newTemplate).redactedText;
    const detectedVars = Array.from(
      new Set(Array.from(scrubbedTemplate.matchAll(/\{\{([a-z_]+)\}\}/g), (m) => m[1]!))
    );

    const created: CuratedPromptTemplate = {
      id: `user-pw-${crypto.randomUUID()}`,
      category: newCategory,
      tool: sanitizePlainText(newTool) || 'Cursor',
      title: sanitizePlainText(newTitle),
      description: sanitizePlainText(newDesc) || 'Community submitted workflow prompt.',
      variables: detectedVars,
      template: scrubbedTemplate,
      upvotes: 1,
      author: profile?.username ?? 'builder',
    };

    mutateNetworkState((prev) => ({
      ...prev,
      prompts: [created, ...prev.prompts],
    }));

    onAwardXp(20);
    setNewTitle('');
    setNewDesc('');
    setNewTemplate('');
    setSubmitOpen(false);
  };

  const lintResult = useMemo(() => analyzePromptQuality(linterDraft), [linterDraft]);

  return (
    <main className="vibe-kraft-board min-h-[calc(100vh-3rem)] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
      {/* Header */}
      <header className="vibe-paper-note flex flex-wrap items-end justify-between gap-4 rounded-2xl p-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded bg-[#141711] px-2 py-0.5 font-mono text-[10px] font-black uppercase text-[#8ce619]">
            <Terminal className="h-3.5 w-3.5" />
            VibeCraft · Prompt Engineering Workbench
          </span>
          <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-[#141711]">
            Production Prompts &amp; Spec Linter
          </h1>
          <p className="mt-1 text-xs font-medium text-neutral-800 sm:text-sm">
            Hydrate tested prompt templates with your own file names &amp; stack, or lint a rough prompt before running it.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-lg border-2 border-[#141711] bg-[#141711] px-3 py-1.5 text-xs">
            <Flame className="h-4 w-4 text-[#8ce619]" />
            <span className="font-mono font-bold text-[#8ce619]">{vibeXp} XP</span>
          </div>

          <button
            type="button"
            onClick={() => setSubmitOpen(true)}
            className="vibe-yellow-grad inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" />
            Publish Prompt
          </button>
        </div>
      </header>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-6 border-b border-white/[0.08] text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode('workbench')}
            className={`relative pb-2.5 transition ${
              mode === 'workbench' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Endless Prompt Library
            {mode === 'workbench' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#8ce619]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMode('linter')}
            className={`relative pb-2.5 transition ${
              mode === 'linter' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Prompt Linter &amp; Enhancer
            {mode === 'linter' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-yellow-400" />
            )}
          </button>
        </div>

        {mode === 'workbench' && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search prompts..."
              className="w-full rounded-full border border-white/10 bg-[#080b07] py-1.5 pl-8 pr-4 text-xs text-white placeholder:text-zinc-600 focus:border-[#8ce619] focus:outline-none"
            />
          </div>
        )}
      </div>

      {mode === 'workbench' ? (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Sticky Categories + Live Variable Inspector */}
          <aside className="space-y-7 lg:col-span-4">
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Categories
              </div>
              <div className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
                {PROMPT_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg px-3 py-1.5 text-left text-xs font-medium transition ${
                      category === cat
                        ? 'bg-[#8ce619]/15 font-bold text-[#9df32a]'
                        : 'text-zinc-400 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Variable Hydrator */}
            <div className="space-y-3 border-t border-white/[0.08] pt-5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-yellow-300">
                <Sliders className="h-3.5 w-3.5" />
                Live Template Variables
              </div>
              {Object.entries(vars).map(([k, val]) => (
                <label key={k} className="block text-[11px] text-zinc-400">
                  <span className="font-mono text-[#8ce619]">{`{{${k}}}`}</span>
                  <input
                    value={val}
                    onChange={(e) => setVars((prev) => ({ ...prev, [k]: e.target.value }))}
                    className="mt-1 w-full border-b border-white/15 bg-transparent py-1 text-xs text-white focus:border-[#8ce619] focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </aside>

          {/* Right Endless Categorized Prompt Stream (Hairline separated, zero heavy boxes) */}
          <div className="divide-y divide-white/[0.08] lg:col-span-8">
            {filteredPrompts.map((item) => {
              const hydrated = hydrateTemplate(item.template);
              const isSaved = savedIds.includes(item.id);
              const isUpvoted = upvotedIds.includes(item.id);

              return (
                <article key={item.id} className="py-6 first:pt-1 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#8ce619]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#8ce619]">
                        {item.category}
                      </span>
                      <span className="text-zinc-500">{item.tool}</span>
                      <span className="text-zinc-600">•</span>
                      <span className="text-zinc-400">@{item.author}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleUpvote(item.id)}
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          isUpvoted ? 'text-[#8ce619]' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        <ArrowBigUp className="h-4 w-4" />
                        {item.upvotes}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSave(item.id)}
                        aria-label="Save prompt"
                        className={isSaved ? 'text-yellow-400' : 'text-zinc-500 hover:text-white'}
                      >
                        <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-yellow-400' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-white">{item.title}</h2>
                    <p className="mt-1 text-xs text-zinc-400">{item.description}</p>
                  </div>

                  <pre className="whitespace-pre-wrap border-l-2 border-[#8ce619]/60 bg-[#080c07] p-4 font-mono text-xs leading-relaxed text-zinc-200">
                    {hydrated}
                  </pre>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => copyPrompt(item.id, hydrated)}
                      className="vibe-accent-grad inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied for Cursor / Claude Code
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Hydrated Prompt
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}

            <div ref={sentinelRef} className="py-8 text-center text-xs text-zinc-600">
              Loading more prompts...
            </div>
          </div>
        </div>
      ) : (
        /* PROMPT LINTER & ENHANCER */
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">Paste your draft prompt</span>
              <span className="font-mono text-yellow-300">
                Clarity Score: {lintResult.score}/100
              </span>
            </div>
            <textarea
              rows={8}
              value={linterDraft}
              onChange={(e) => setLinterDraft(e.target.value)}
              placeholder="Paste any rough prompt you plan to give Cursor or Claude Code..."
              className="w-full border-b border-white/15 bg-[#080c07] p-4 font-mono text-xs leading-relaxed text-white focus:border-[#8ce619] focus:outline-none"
            />

            <div className="divide-y divide-white/[0.06]">
              {lintResult.checks.map((chk) => (
                <div key={chk.label} className="flex items-start justify-between gap-3 py-2.5 text-xs">
                  <div>
                    <div className={chk.passed ? 'font-semibold text-[#8ce619]' : 'font-semibold text-yellow-300'}>
                      {chk.label}
                    </div>
                    {!chk.passed && <div className="text-[11px] text-zinc-400">{chk.fix}</div>}
                  </div>
                  <span className="font-mono text-[10px] uppercase">
                    {chk.passed ? 'PASS' : 'ADD'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6 lg:border-l lg:border-white/[0.08] lg:pl-8">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#8ce619]">Hardened Production Prompt</span>
              <button
                type="button"
                onClick={() => copyPrompt('linter-out', lintResult.upgraded)}
                className="vibe-yellow-grad inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-[11px] font-bold"
              >
                {copiedId === 'linter-out' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedId === 'linter-out' ? 'Copied' : 'Copy Enhanced'}
              </button>
            </div>
            <pre className="min-h-[260px] whitespace-pre-wrap border-l-2 border-yellow-400 bg-[#080c07] p-4 font-mono text-xs leading-relaxed text-zinc-100">
              {lintResult.upgraded}
            </pre>
          </div>
        </div>
      )}

      {/* SLIDE-OVER PUBLISH PROMPT WINDOW */}
      {submitOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handlePublishPrompt}
            className="animate-fade-up flex h-full w-full max-w-lg flex-col justify-between border-l border-[#8ce619]/25 bg-[#070a06] p-6 shadow-2xl"
          >
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <h2 className="text-lg font-bold text-white">Publish Prompt Template</h2>
                <button
                  type="button"
                  onClick={() => setSubmitOpen(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <label className="block text-xs text-zinc-300">
                Title
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Optimistic Mutation Hook Generator"
                  className="mt-1 w-full border-b border-white/15 bg-transparent py-2 text-sm text-white focus:border-[#8ce619] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block text-xs text-zinc-300">
                  Category
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as Exclude<PromptCategory, 'All'>)
                    }
                    className="mt-1 w-full border-b border-white/15 bg-[#070a06] py-2 text-xs text-white"
                  >
                    <option value="Architecture & Specs">Architecture &amp; Specs</option>
                    <option value="Bug Root-Cause">Bug Root-Cause</option>
                    <option value="Database & RLS">Database &amp; RLS</option>
                    <option value="UI & Motion">UI &amp; Motion</option>
                    <option value="Testing & Security">Testing &amp; Security</option>
                    <option value="Performance">Performance</option>
                  </select>
                </label>

                <label className="block text-xs text-zinc-300">
                  Target Tool
                  <input
                    value={newTool}
                    onChange={(e) => setNewTool(e.target.value)}
                    className="mt-1 w-full border-b border-white/15 bg-transparent py-2 text-xs text-white"
                  />
                </label>
              </div>

              <label className="block text-xs text-zinc-300">
                Why it works
                <input
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Short description..."
                  className="mt-1 w-full border-b border-white/15 bg-transparent py-2 text-xs text-white"
                />
              </label>

              <label className="block text-xs text-zinc-300">
                Prompt Template (supports &#123;&#123;feature&#125;&#125;, &#123;&#123;stack&#125;&#125;, &#123;&#123;target_file&#125;&#125;)
                <textarea
                  required
                  rows={6}
                  value={newTemplate}
                  onChange={(e) => setNewTemplate(e.target.value)}
                  placeholder="Write your prompt template... secrets are auto-scrubbed."
                  className="mt-2 w-full border-l-2 border-[#8ce619]/50 bg-[#0b1009] p-3 font-mono text-xs text-white focus:outline-none"
                />
              </label>
            </div>

            <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
              <button
                type="button"
                onClick={() => setSubmitOpen(false)}
                className="px-4 py-2 text-xs text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button type="submit" className="vibe-yellow-grad rounded-full px-6 py-2 text-xs font-bold">
                Publish (+20 XP)
              </button>
            </div>
          </form>
        </div>
      )}
      </div>
    </main>
  );
}
