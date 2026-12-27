#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { scrubDomSnapshot, scrubSecrets, validateAndStripImage } from '@viberoom/shared';
import { createChangeState, isMeaningfulChange } from './detector.js';

interface CliArgs {
  command: 'watch' | 'publish-prompt' | 'publish-snapshot' | 'help';
  sessionId: string;
  apiUrl: string;
  token: string;
  dir: string;
  file?: string;
  tool: string;
  note: string;
  autoApprove: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  const cmd = (argv[2] as CliArgs['command']) ?? 'help';
  const map = new Map<string, string>();
  let autoApprove = false;

  for (let i = 3; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === '--yes' || arg === '--auto-approve') {
      autoApprove = true;
    } else if (arg.startsWith('--') && argv[i + 1]) {
      map.set(arg.slice(2), argv[i + 1]!);
      i++;
    }
  }

  return {
    command: ['watch', 'publish-prompt', 'publish-snapshot'].includes(cmd) ? cmd : 'help',
    sessionId: map.get('session') ?? process.env.VIBEROOM_SESSION_ID ?? '',
    apiUrl: (map.get('api') ?? process.env.VIBEROOM_API_URL ?? 'http://localhost:8787').replace(/\/$/, ''),
    token: map.get('token') ?? process.env.VIBEROOM_TOKEN ?? '',
    dir: path.resolve(map.get('dir') ?? '.'),
    file: map.get('file'),
    tool: map.get('tool') ?? 'cursor',
    note: map.get('note') ?? '',
    autoApprove,
  };
}

async function confirmRedactionPreview(
  label: string,
  previewText: string,
  findingsCount: number,
  autoApprove: boolean
): Promise<boolean> {
  console.log(`\n--- VibeRoom Redaction Preview (${label}) ---`);
  console.log(`Secrets redacted: ${findingsCount}`);
  console.log(previewText.slice(0, 600) + (previewText.length > 600 ? '\n...(truncated)' : ''));
  console.log('-------------------------------------------');

  if (autoApprove) return true;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ans = await rl.question('Publish redacted content to VibeRoom? [y/N] ');
  rl.close();
  return ans.trim().toLowerCase() === 'y';
}

async function pushPrompt(args: CliArgs, rawPrompt: string): Promise<void> {
  const scrubbed = scrubSecrets(rawPrompt);
  const ok = await confirmRedactionPreview(
    `prompt (${args.tool})`,
    scrubbed.redactedText,
    scrubbed.findings.length,
    args.autoApprove
  );
  if (!ok) {
    console.log('Skipped publish.');
    return;
  }

  const res = await fetch(`${args.apiUrl}/api/publish/prompt`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-VibeRoom-Token': args.token,
    },
    body: JSON.stringify({
      session_id: args.sessionId,
      tool_name: args.tool,
      prompt_text: scrubbed.redactedText,
      outcome_note: args.note,
      host_reviewed: true,
    }),
  });
  const body = await res.json();
  if (!res.ok) {
    console.error('Publish failed:', body);
    process.exitCode = 1;
    return;
  }
  console.log('Published scrubbed prompt:', body);
}

async function pushSnapshotFile(args: CliArgs, filePath: string): Promise<void> {
  const bytes = fs.readFileSync(filePath);
  if (/\.(png|jpe?g|webp)$/i.test(filePath)) {
    const stripped = validateAndStripImage(new Uint8Array(bytes));
    console.log(
      `[snapshot] ${path.basename(filePath)} (${stripped.mime}, stripped ${stripped.removedMetadataSegments} metadata segments)`
    );
    const form = new FormData();
    form.set('session_id', args.sessionId);
    form.set('note', args.note || `Captured ${path.basename(filePath)}`);
    form.set('image', new Blob([new Uint8Array(stripped.bytes)], { type: stripped.mime }), path.basename(filePath));

    const res = await fetch(`${args.apiUrl}/api/publish/snapshot`, {
      method: 'POST',
      headers: { 'X-VibeRoom-Token': args.token },
      body: form,
    });
    console.log('Snapshot upload response:', res.status, await res.json());
    return;
  }

  if (/\.(html|htm)$/i.test(filePath)) {
    const scrubbed = scrubDomSnapshot(bytes.toString('utf8'));
    const ok = await confirmRedactionPreview(
      `DOM ${path.basename(filePath)}`,
      scrubbed.redactedText,
      scrubbed.findings.length,
      args.autoApprove
    );
    if (!ok) return;

    const res = await fetch(`${args.apiUrl}/api/publish/snapshot`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-VibeRoom-Token': args.token,
      },
      body: JSON.stringify({
        session_id: args.sessionId,
        kind: 'dom',
        dom_html: scrubbed.redactedText,
        note: args.note || `DOM capture ${path.basename(filePath)}`,
      }),
    });
    console.log('DOM snapshot upload response:', res.status, await res.json());
  }
}

async function runWatch(args: CliArgs): Promise<void> {
  const state = createChangeState();
  const debounce = new Map<string, NodeJS.Timeout>();

  console.log(`[viberoom] Watching ${args.dir} for meaningful snapshot & prompt changes...`);
  console.log('Only publishes when content hash & delta thresholds indicate real progress (never timer-based).');

  fs.watch(args.dir, { recursive: true }, (_event, filename) => {
    if (!filename) return;
    if (filename.includes('node_modules') || filename.includes('.git') || filename.includes('dist')) return;
    if (!/\.(png|jpe?g|webp|html|htm|prompt\.md|prompts\.jsonl)$/i.test(filename)) return;

    const fullPath = path.join(args.dir, filename);
    const existing = debounce.get(fullPath);
    if (existing) clearTimeout(existing);

    debounce.set(
      fullPath,
      setTimeout(async () => {
        if (!fs.existsSync(fullPath)) return;
        const bytes = fs.readFileSync(fullPath);
        const check = isMeaningfulChange(state, fullPath, bytes);
        if (!check.changed) return;

        if (/\.(prompt\.md|prompts\.jsonl)$/i.test(fullPath)) {
          await pushPrompt(args, bytes.toString('utf8'));
        } else {
          await pushSnapshotFile(args, fullPath);
        }
      }, 900)
    );
  });
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.command === 'help' || !args.sessionId || !args.token) {
    console.log(`VibeRoom Publisher CLI
Usage:
  viberoom watch --session <uuid> --token <vbr_...> [--dir ./captures] [--yes]
  viberoom publish-snapshot --session <uuid> --token <vbr_...> --file ./screen.png [--note "..."] [--yes]
  viberoom publish-prompt --session <uuid> --token <vbr_...> --file ./prompt.md [--tool cursor] [--yes]`);
    return;
  }

  if (args.command === 'watch') {
    await runWatch(args);
  } else if (args.command === 'publish-snapshot' && args.file) {
    await pushSnapshotFile(args, path.resolve(args.file));
  } else if (args.command === 'publish-prompt' && args.file) {
    await pushPrompt(args, fs.readFileSync(path.resolve(args.file), 'utf8'));
  }
}

void main();
