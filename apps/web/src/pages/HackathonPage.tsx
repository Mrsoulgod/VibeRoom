import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Plus, ShieldCheck, Trophy } from 'lucide-react';
import { sanitizePlainText, validatePreviewUrl } from '@viberoom/shared';
import { useAuth } from '../contexts/AuthContext.js';
import { awardUserCoins, mutateNetworkState, useNetworkState } from '../lib/socialStore.js';
import type { HackathonEntry } from '../lib/demoData.js';

interface HackathonPageProps {
  onAwardXp: (xp: number) => void;
}

export function HackathonPage({ onAwardXp }: HackathonPageProps) {
  const { profile } = useAuth();
  const net = useNetworkState();

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [builtWith, setBuiltWith] = useState(profile?.primary_tools?.[0] ?? 'Claude Code');
  const [demoUrl, setDemoUrl] = useState('');

  const myHandle = profile?.username ?? 'builder';
  const urlCheck = demoUrl.trim() ? validatePreviewUrl(demoUrl) : { valid: true };

  const submitEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !urlCheck.valid) return;
    const entry: HackathonEntry = {
      id: `hack-${crypto.randomUUID()}`,
      week_label: 'Week 52 · Dec 2026',
      theme: '30-Second Micro-Utilities (Instant Value, Zero Onboarding)',
      builder_username: myHandle,
      builder_display_name: profile?.display_name ?? myHandle,
      title: sanitizePlainText(title),
      summary: sanitizePlainText(summary),
      built_with: sanitizePlainText(builtWith),
      demo_url: urlCheck.normalizedUrl ?? null,
      usefulness: 4.5,
      execution: 4.5,
      originality: 4.5,
      voters: [myHandle],
      created_at: new Date().toISOString(),
    };
    mutateNetworkState((prev) => ({
      ...prev,
      hackathonEntries: [entry, ...prev.hackathonEntries],
    }));
    awardUserCoins(myHandle, 50);
    onAwardXp(30);
    setTitle('');
    setSummary('');
    setDemoUrl('');
  };

  const voteEntry = (id: string) => {
    mutateNetworkState((prev) => ({
      ...prev,
      hackathonEntries: prev.hackathonEntries.map((ent) => {
        if (ent.id !== id || ent.voters.includes(myHandle)) return ent;
        return {
          ...ent,
          usefulness: Math.min(5, Number((ent.usefulness + 0.08).toFixed(2))),
          execution: Math.min(5, Number((ent.execution + 0.06).toFixed(2))),
          originality: Math.min(5, Number((ent.originality + 0.07).toFixed(2))),
          voters: [...ent.voters, myHandle],
        };
      }),
    }));
    awardUserCoins(myHandle, 15);
  };

  return (
    <main className="vibe-grid-bg min-h-[calc(100vh-3rem)] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="vibe-paper-note rounded-2xl p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black">
            <span className="rounded bg-[#141711] px-2 py-0.5 text-[#8ce619]">
              FREE WEEKLY HACKATHON · WEEK 52
            </span>
            <span className="rounded bg-[#facc15] px-2 py-0.5 text-[#141711]">
              BUILDERS KEEP 100% OWNERSHIP
            </span>
          </div>
          <h1 className="font-display text-3xl font-black text-[#141711] sm:text-4xl">
            Theme: 30-Second Micro-Utilities
          </h1>
          <p className="max-w-3xl text-xs leading-relaxed text-neutral-800 sm:text-sm">
            Free to enter. Judged on <strong>Usefulness</strong>, <strong>Execution</strong>, and{' '}
            <strong>Originality</strong>. Early rewards are featuring, spotlight frames, and community recognition — optional investor/buyer intros only if partners exist (never promised or guaranteed).
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-black text-white">
              <Trophy className="h-4 w-4 text-[#facc15]" />
              Entries This Week ({net.hackathonEntries.length})
            </h2>

            {net.hackathonEntries.map((ent) => {
              const avg = ((ent.usefulness + ent.execution + ent.originality) / 3).toFixed(2);
              const voted = ent.voters.includes(myHandle);
              return (
                <div
                  key={ent.id}
                  className="rounded-2xl border-2 border-white/15 bg-[#121610] p-5 space-y-3 vibe-stamp-shadow"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                        <span className="rounded bg-[#8ce619]/15 px-2 py-0.5 font-bold text-[#8ce619]">
                          Built with {ent.built_with}
                        </span>
                        <Link to={`/u/${ent.builder_username}`} className="text-zinc-400 hover:text-white">
                          by @{ent.builder_username}
                        </Link>
                      </div>
                      <h3 className="mt-1.5 text-lg font-black text-white">{ent.title}</h3>
                      <p className="mt-1 text-xs text-[#c6cebf]">{ent.summary}</p>
                    </div>

                    <div className="text-right">
                      <div className="font-mono text-xl font-black text-[#facc15]">{avg}</div>
                      <div className="font-mono text-[10px] text-zinc-400">{ent.voters.length} votes</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 font-mono text-[11px]">
                    <div className="flex flex-wrap gap-3 text-[#9da694]">
                      <span>Usefulness: <strong className="text-white">{ent.usefulness}</strong></span>
                      <span>Execution: <strong className="text-white">{ent.execution}</strong></span>
                      <span>Originality: <strong className="text-white">{ent.originality}</strong></span>
                    </div>

                    <div className="flex items-center gap-2">
                      {ent.demo_url && (
                        <a
                          href={ent.demo_url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-white hover:border-[#8ce619]"
                        >
                          <ExternalLink className="h-3 w-3" /> Try Demo
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={voted}
                        onClick={() => voteEntry(ent.id)}
                        className="vibe-accent-grad rounded-lg border border-[#141711] px-3 py-1 font-black disabled:opacity-55"
                      >
                        {voted ? '✔ Scored' : 'Score Entry (+15 Coins)'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={submitEntry}
            className="lg:col-span-4 rounded-2xl border-2 border-[#facc15]/40 bg-[#121610] p-5 space-y-3 vibe-stamp-shadow"
          >
            <h3 className="flex items-center gap-2 font-display text-lg font-black text-white">
              <Plus className="h-4 w-4 text-[#facc15]" />
              Submit Free Entry
            </h3>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="App title"
              className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white"
            />
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="How does a visitor get value in 30 seconds?"
              className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white"
            />
            <input
              value={builtWith}
              onChange={(e) => setBuiltWith(e.target.value)}
              placeholder="Built with (Claude Code, Antigravity...)"
              className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white"
            />
            <input
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="Optional HTTPS demo link"
              className="w-full rounded-xl border border-white/15 bg-[#0b0d0a] px-3 py-2 text-xs text-white"
            />
            {!urlCheck.valid && <p className="text-xs text-rose-400">{urlCheck.reason}</p>}
            <button type="submit" className="vibe-yellow-grad w-full rounded-xl border-2 border-[#141711] py-2.5 text-xs font-black">
              Submit &amp; Earn +50 Coins
            </button>
            <p className="flex items-center gap-1.5 font-mono text-[10px] text-[#9da694]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#8ce619]" />
              You keep full ownership of your code &amp; IP.
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
