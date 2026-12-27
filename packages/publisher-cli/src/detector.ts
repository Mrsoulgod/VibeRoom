import crypto from 'node:crypto';

export interface MeaningfulChangeState {
  lastHashes: Map<string, string>;
  lastSizes: Map<string, number>;
}

export function createChangeState(): MeaningfulChangeState {
  return {
    lastHashes: new Map(),
    lastSizes: new Map(),
  };
}

/**
 * Determines whether a file change is meaningful (not a duplicate save or
 * trivial whitespace edit). Never publishes on a blind timer.
 */
export function isMeaningfulChange(
  state: MeaningfulChangeState,
  filePath: string,
  bytes: Uint8Array,
  minByteDelta = 24
): { changed: boolean; hash: string; byteDelta: number } {
  const hash = crypto.createHash('sha256').update(bytes).digest('hex');
  const prevHash = state.lastHashes.get(filePath);
  if (prevHash === hash) {
    return { changed: false, hash, byteDelta: 0 };
  }

  const prevSize = state.lastSizes.get(filePath);
  const byteDelta = prevSize === undefined ? bytes.byteLength : Math.abs(bytes.byteLength - prevSize);

  // If it's a text/prompt/dom file and only changed by < minByteDelta bytes without a new line, still allow
  // if it's the first capture or image binary changed hash.
  const isImage = /\.(png|jpe?g|webp)$/i.test(filePath);
  if (!isImage && prevSize !== undefined && byteDelta < minByteDelta) {
    return { changed: false, hash, byteDelta };
  }

  state.lastHashes.set(filePath, hash);
  state.lastSizes.set(filePath, bytes.byteLength);
  return { changed: true, hash, byteDelta };
}
