import { describe, expect, it } from 'vitest';
import {
  createChangeState,
  isMeaningfulChange,
} from '../../packages/publisher-cli/src/detector.js';

describe('Publisher Meaningful-Change Detector', () => {
  it('ignores duplicate hashes and tiny whitespace-only text deltas', () => {
    const state = createChangeState();
    const enc = new TextEncoder();

    const first = isMeaningfulChange(state, 'app.html', enc.encode('<div>Hello VibeRoom</div>'));
    expect(first.changed).toBe(true);

    // Identical bytes -> ignored
    const dup = isMeaningfulChange(state, 'app.html', enc.encode('<div>Hello VibeRoom</div>'));
    expect(dup.changed).toBe(false);

    // Tiny <24 byte edit -> ignored
    const tiny = isMeaningfulChange(state, 'app.html', enc.encode('<div>Hello VibeRoom!</div>'));
    expect(tiny.changed).toBe(false);

    // Meaningful change >= 24 bytes -> published
    const big = isMeaningfulChange(
      state,
      'app.html',
      enc.encode('<div>Hello VibeRoom! Added checkout summary card and responsive grid</div>')
    );
    expect(big.changed).toBe(true);
  });
});
