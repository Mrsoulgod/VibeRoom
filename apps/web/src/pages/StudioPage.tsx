import { useState } from 'react';
import { Check, CheckSquare, Copy, Layers, PenTool, ShieldCheck, Square } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { WhiteboardTab } from '../components/WhiteboardTab.js';
import {
  CURATED_STUDIO_PATTERNS,
  DEMO_SNAPSHOTS,
  WHITE_CODE_CHECKLIST,
} from '../lib/demoData.js';

interface StudioPageProps {
  onAwardXp: (xp: number) => void;
}

export function StudioPage({ onAwardXp }: StudioPageProps) {
  const { user, setAuthModalOpen } = useAuth();
  const [rightTab, setRightTab] = useState<'blueprints' | 'checklist'>('blueprints');
  const [checkedIds, setCheckedIds] = useState<string[]>(['wc-1', 'wc-2']);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => {
      const adding = !prev.includes(id);
      if (adding) onAwardXp(10);
      return adding ? [...prev, id] : prev.filter((x) => x !== id);
    });
  };

  const copyPrompt = async (id: string, text: string) => {
    await navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const readinessPct = Math.round((checkedIds.length / WHITE_CODE_CHECKLIST.length) * 100);

  return (
    <main className="vibe-grid-bg mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header */}
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8ce619]">
            <PenTool className="h-3.5 w-3.5" />
            VibeStudio · Blueprints &amp; Quality Gates
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
            Architect systems cleanly before prompting code.
          </h1>
        </div>

        <div className="text-right">
          <div className="text-[11px] uppercase tracking-wider text-zinc-400">Readiness Score</div>
          <div className="mt-0.5 font-mono text-2xl font-bold text-[#8ce619]">{readinessPct}%</div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Yjs + tldraw Collaborative Canvas */}
        <section className="lg:col-span-2">
          <WhiteboardTab
            sessionId="11111111-1111-4111-8111-111111111111"
            userId={user?.id ?? 'studio-guest-preview'}
            latestSnapshot={DEMO_SNAPSHOTS[1] ?? null}
            onRequireAuth={() => setAuthModalOpen(true)}
          />
        </section>

        {/* Curated Blueprints & Clean-Code Gate Rail */}
        <aside className="space-y-4">
          <div className="flex gap-2 rounded-2xl border border-white/[0.08] bg-[#090b08] p-1.5">
            <button
              type="button"
              onClick={() => setRightTab('blueprints')}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                rightTab === 'blueprints'
                  ? 'bg-white/[0.09] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-lime-400" />
              Blueprints
            </button>
            <button
              type="button"
              onClick={() => setRightTab('checklist')}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                rightTab === 'checklist'
                  ? 'bg-white/[0.09] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-lime-400" />
              Quality Gate ({checkedIds.length}/{WHITE_CODE_CHECKLIST.length})
            </button>
          </div>

          {rightTab === 'blueprints' ? (
            <div className="divide-y divide-white/[0.08]">
              {CURATED_STUDIO_PATTERNS.map((pat) => (
                <div key={pat.id} className="py-4 first:pt-1 space-y-2.5">
                  <div>
                    <div className="text-[11px] font-medium text-[#8ce619]">{pat.subtitle}</div>
                    <h2 className="text-sm font-semibold text-white">{pat.title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">{pat.summary}</p>
                  </div>

                  <div className="space-y-1 border-l-2 border-[#8ce619]/40 pl-3 font-mono text-[11px] text-zinc-300">
                    {pat.blocks.map((b, idx) => (
                      <div key={idx}>{b}</div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => copyPrompt(pat.id, pat.promptTemplate)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8ce619] hover:underline"
                  >
                    {copiedId === pat.id ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied Prompt for Cursor / Claude Code
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Architecture Prompt
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {WHITE_CODE_CHECKLIST.map((item) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="vibe-surface-grad rounded-2xl border border-white/[0.08] p-3.5 space-y-2"
                  >
                    <button
                      type="button"
                      onClick={() => toggleCheck(item.id)}
                      className="flex w-full items-start gap-2.5 text-left"
                    >
                      {checked ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                      )}
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-lime-400">
                          {item.category}
                        </span>
                        <div
                          className={`text-xs font-medium ${
                            checked ? 'text-zinc-500 line-through' : 'text-white'
                          }`}
                        >
                          {item.title}
                        </div>
                      </div>
                    </button>

                    {!checked && (
                      <button
                        type="button"
                        onClick={() => copyPrompt(item.id, item.fixPrompt)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#090b08] px-2.5 py-1 text-[11px] text-lime-300 hover:bg-white/[0.06]"
                      >
                        <Copy className="h-3 w-3" />
                        {copiedId === item.id ? 'Fix prompt copied!' : 'Copy Fix Prompt'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
