import { describe, expect, it } from 'vitest';
import { scrubDomSnapshot, scrubSecrets } from '../../packages/shared/src/scrub.js';

describe('Secret Scrubbing Pipeline', () => {
  it('redacts OpenAI, Anthropic, GitHub, AWS, Stripe, JWT, and Postgres URIs', () => {
    const fakeOpenAi = ['sk', 'proj', 'abc1234567890XYZ9876543210'].join('-');
    const fakeAnthropic = ['sk', 'ant', 'api03', 'abcdefghijklmnopqrstuvwxyz123456'].join('-');
    const fakeGh = ['ghp', '1234567890abcdefghijklmnopqrstuvwxyz'].join('_');
    const fakeAws = ['AKIA', 'IOSFODNN7EXAMPLE'].join('');
    const fakeStripe = ['sk', 'live', '51NxYzAbCdEfGhIjKlMnOpQr'].join('_');

    const raw = [
      `OPENAI_API_KEY=${fakeOpenAi}`,
      `ANTHROPIC=${fakeAnthropic}`,
      `GH=${fakeGh}`,
      `AWS=${fakeAws}`,
      `STRIPE=${fakeStripe}`,
      'JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U',
      'DB=postgres://admin:SuperSecretPass99@db.example.com:5432/prod',
    ].join('\n');

    const res = scrubSecrets(raw);
    expect(res.hasSecrets).toBe(true);
    expect(res.findings.length).toBeGreaterThanOrEqual(6);
    expect(res.redactedText).not.toContain('SuperSecretPass99');
    expect(res.redactedText).not.toContain(fakeAws);
    expect(res.redactedText).not.toContain(fakeGh.slice(0, 14));
    expect(res.redactedText).not.toContain(fakeAnthropic.slice(0, 12));
    expect(res.redactedText).toContain('[REDACTED:');
  });

  it('redacts high-entropy custom secrets while ignoring normal URLs and UUIDs', () => {
    const safeUrl = 'https://viberoom.dev/s/receipt-radar-ai';
    const safeUuid = '11111111-1111-4111-8111-111111111111';
    const highEntropy = 'x9K2mP8qR4vZ7wB1nL5cT0yH6jF3dG8sA';
    const input = `Visit ${safeUrl} id=${safeUuid} customSecret=${highEntropy}`;

    const res = scrubSecrets(input);
    expect(res.redactedText).toContain(safeUrl);
    expect(res.redactedText).toContain(safeUuid);
    expect(res.redactedText).not.toContain(highEntropy);
    expect(res.findings.some((f) => f.rule === 'high_entropy_token')).toBe(true);
  });

  it('strips scripts, inline handlers, password values, and secrets from DOM snapshots', () => {
    const fakeGh = ['ghp', '1234567890abcdefghijklmnopqrstuvwxyz'].join('_');
    const html = `
      <div onclick="stealCookies()">
        <script>alert('xss')</script>
        <input type="password" value="hunter2secret" />
        <p>Token: ${fakeGh}</p>
      </div>
    `;
    const res = scrubDomSnapshot(html);
    expect(res.redactedText).not.toContain('<script>');
    expect(res.redactedText).not.toContain('onclick=');
    expect(res.redactedText).not.toContain('hunter2secret');
    expect(res.redactedText).not.toContain(fakeGh.slice(0, 14));
    expect(res.redactedText).toContain('[REDACTED:password_input]');
  });
});
