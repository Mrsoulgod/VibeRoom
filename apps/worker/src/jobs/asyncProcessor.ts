import { scrubSecrets } from '@viberoom/shared';
import type { Env } from '../types.js';
import { supabaseServiceHeaders } from '../supabase.js';

interface RecapPromptRow {
  tool_name: string;
  redacted_prompt: string;
  outcome_note: string;
  created_at: string;
}

interface RecapSessionRow {
  id: string;
  title: string;
  idea_one_liner: string;
  status: string;
  stack: string[];
  stuck_note: string | null;
}

function buildExtractiveRecap(
  session: RecapSessionRow,
  prompts: RecapPromptRow[],
  snapshotCount: number
): { summary: string; keyPivots: string[]; openBlockers: string[] } {
  const recentPrompts = prompts.slice(-4);
  const keyPivots = recentPrompts.map((p) => {
    const snippet = p.redacted_prompt.replace(/\s+/g, ' ').slice(0, 110);
    return p.outcome_note ? `${p.tool_name}: ${p.outcome_note}` : `${p.tool_name}: "${snippet}..."`;
  });

  const openBlockers: string[] = [];
  if (session.status === 'stuck' && session.stuck_note) {
    openBlockers.push(session.stuck_note);
  }
  for (const p of prompts) {
    if (/fail|error|stuck|bug|broken|issue/i.test(p.outcome_note)) {
      openBlockers.push(p.outcome_note);
    }
  }

  const stackText = session.stack.length ? session.stack.join(', ') : 'unspecified stack';
  const summary =
    `${session.title} (${session.status}) — ${session.idea_one_liner}. ` +
    `Built with ${stackText}. ` +
    `So far: ${prompts.length} redacted prompt${prompts.length === 1 ? '' : 's'} and ` +
    `${snapshotCount} snapshot${snapshotCount === 1 ? '' : 's'} published.` +
    (openBlockers.length > 0 ? ` Current blocker: ${openBlockers[0]}.` : '');

  return {
    summary,
    keyPivots: keyPivots.slice(0, 4),
    openBlockers: Array.from(new Set(openBlockers)).slice(0, 3),
  };
}

/**
 * Generates & caches an AI recap for late joiners (idempotent, async).
 * Uses configured LLM endpoint if present; otherwise falls back to a fast
 * deterministic extractive summary so free-tier deployments always work.
 */
export async function generateSessionRecap(env: Env, sessionId: string): Promise<void> {
  const headers = supabaseServiceHeaders(env);

  const [sessRes, promptRes, snapRes] = await Promise.all([
    fetch(`${env.SUPABASE_URL}/rest/v1/sessions?id=eq.${sessionId}&select=id,title,idea_one_liner,status,stack,stuck_note&limit=1`, { headers }),
    fetch(`${env.SUPABASE_URL}/rest/v1/prompt_entries?session_id=eq.${sessionId}&deleted_at=is.null&order=created_at.asc&limit=30&select=tool_name,redacted_prompt,outcome_note,created_at`, { headers }),
    fetch(`${env.SUPABASE_URL}/rest/v1/snapshots?session_id=eq.${sessionId}&deleted_at=is.null&select=id`, { headers }),
  ]);

  if (!sessRes.ok) return;
  const sessions = (await sessRes.json()) as RecapSessionRow[];
  const session = sessions[0];
  if (!session) return;

  const prompts = promptRes.ok ? ((await promptRes.json()) as RecapPromptRow[]) : [];
  const snapshots = snapRes.ok ? ((await snapRes.json()) as Array<{ id: string }>) : [];

  let result = buildExtractiveRecap(session, prompts, snapshots.length);
  let modelUsed = 'extractive-v1';

  if (env.AI_RECAP_API_KEY) {
    try {
      const safeContext = scrubSecrets(
        JSON.stringify({
          title: session.title,
          idea: session.idea_one_liner,
          status: session.status,
          stack: session.stack,
          stuck_note: session.stuck_note,
          prompts: prompts.slice(-10),
        })
      ).redactedText;

      const aiResp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.AI_RECAP_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: env.AI_RECAP_MODEL ?? 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          max_tokens: 350,
          messages: [
            {
              role: 'system',
              content:
                'Summarize this coding session for late joiners in JSON with keys: summary (<=3 sentences), keyPivots (array of <=4 short strings), openBlockers (array of <=3 short strings).',
            },
            { role: 'user', content: safeContext },
          ],
        }),
      });
      if (aiResp.ok) {
        const aiJson = (await aiResp.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = aiJson.choices?.[0]?.message?.content;
        if (content) {
          const parsed = JSON.parse(content) as {
            summary?: string;
            keyPivots?: string[];
            openBlockers?: string[];
          };
          if (parsed.summary) {
            result = {
              summary: scrubSecrets(parsed.summary).redactedText,
              keyPivots: (parsed.keyPivots ?? []).slice(0, 4),
              openBlockers: (parsed.openBlockers ?? []).slice(0, 3),
            };
            modelUsed = env.AI_RECAP_MODEL ?? 'gpt-4o-mini';
          }
        }
      }
    } catch {
      // Fall back cleanly to deterministic extractive summary
    }
  }

  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  await fetch(`${env.SUPABASE_URL}/rest/v1/session_recaps`, {
    method: 'POST',
    headers: {
      ...headers,
      Prefer: 'resolution=merge-duplicates',
    },
    body: JSON.stringify({
      session_id: sessionId,
      summary: result.summary,
      key_pivots: result.keyPivots,
      open_blockers: result.openBlockers,
      source_event_count: prompts.length + snapshots.length,
      model_used: modelUsed,
      generated_at: new Date().toISOString(),
      expires_at: expiresAt,
    }),
  });
}

/**
 * Processes queued idempotent background jobs with exponential retry backoff.
 */
export async function processPendingJobs(env: Env, batchSize = 10): Promise<number> {
  const headers = supabaseServiceHeaders(env);
  const nowIso = new Date().toISOString();
  const res = await fetch(
    `${env.SUPABASE_URL}/rest/v1/async_jobs?status=in.(queued,failed)&run_after=lte.${encodeURIComponent(nowIso)}&order=created_at.asc&limit=${batchSize}`,
    { headers }
  );
  if (!res.ok) return 0;
  const jobs = (await res.json()) as Array<{
    id: string;
    job_type: string;
    payload: Record<string, unknown>;
    attempts: number;
    max_attempts: number;
  }>;

  let processed = 0;
  for (const job of jobs) {
    await fetch(`${env.SUPABASE_URL}/rest/v1/async_jobs?id=eq.${job.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status: 'processing', locked_at: new Date().toISOString() }),
    });

    try {
      if (job.job_type === 'recap.generate' && typeof job.payload.session_id === 'string') {
        await generateSessionRecap(env, job.payload.session_id);
      }
      await fetch(`${env.SUPABASE_URL}/rest/v1/async_jobs?id=eq.${job.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status: 'completed', completed_at: new Date().toISOString() }),
      });
      processed++;
    } catch (err) {
      const nextAttempt = job.attempts + 1;
      const dead = nextAttempt >= job.max_attempts;
      const backoffSec = Math.pow(2, nextAttempt) * 15;
      await fetch(`${env.SUPABASE_URL}/rest/v1/async_jobs?id=eq.${job.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          status: dead ? 'dead_letter' : 'failed',
          attempts: nextAttempt,
          last_error: err instanceof Error ? err.message : 'Unknown error',
          run_after: new Date(Date.now() + backoffSec * 1000).toISOString(),
        }),
      });
    }
  }
  return processed;
}
