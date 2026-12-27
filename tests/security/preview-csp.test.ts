import { describe, expect, it } from 'vitest';
import {
  PREVIEW_IFRAME_SANDBOX,
  STRICT_CSP_HEADER,
  sanitizePlainText,
  validatePreviewUrl,
} from '../../packages/shared/src/security.js';

describe('Preview Iframe Sandbox, CSP & XSS Sanitization', () => {
  it('blocks raw localhost, private IPs, HTTP, and javascript: preview URLs', () => {
    expect(validatePreviewUrl('http://localhost:3000').valid).toBe(false);
    expect(validatePreviewUrl('https://localhost:3000').valid).toBe(false);
    expect(validatePreviewUrl('https://127.0.0.1:5173').valid).toBe(false);
    expect(validatePreviewUrl('https://192.168.1.42/app').valid).toBe(false);
    expect(validatePreviewUrl('https://10.0.0.5:8080').valid).toBe(false);
    expect(validatePreviewUrl('javascript:alert(1)').valid).toBe(false);
    expect(validatePreviewUrl('https://user:pass@app.example.com').valid).toBe(false);
  });

  it('allows authenticated HTTPS tunnel or deployed preview URLs', () => {
    const res = validatePreviewUrl('https://demo-app.trycloudflare.com/preview');
    expect(res.valid).toBe(true);
    expect(res.normalizedUrl).toBe('https://demo-app.trycloudflare.com/preview');
  });

  it('never grants allow-same-origin or allow-top-navigation in iframe sandbox', () => {
    expect(PREVIEW_IFRAME_SANDBOX).not.toContain('allow-same-origin');
    expect(PREVIEW_IFRAME_SANDBOX).not.toContain('allow-top-navigation');
    expect(STRICT_CSP_HEADER).toContain("object-src 'none'");
    expect(STRICT_CSP_HEADER).toContain("frame-ancestors 'none'");
  });

  it('strips HTML tags and script vectors from plain text inputs', () => {
    expect(sanitizePlainText('<img src=x onerror=alert(1)>Hello')).toBe('Hello');
    expect(sanitizePlainText('javascript:alert(1) test')).toBe('alert(1) test');
  });
});
