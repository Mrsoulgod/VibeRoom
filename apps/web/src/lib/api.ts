export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8787';

export const WHITEBOARD_WS_URL =
  (import.meta.env.VITE_WHITEBOARD_WS_URL as string | undefined) ?? 'ws://localhost:8787/ws/whiteboard';

let cachedCsrfToken: string | null = null;

export async function getCsrfToken(): Promise<string | null> {
  if (cachedCsrfToken) return cachedCsrfToken;
  try {
    const res = await fetch(`${API_BASE_URL}/api/csrf`, { credentials: 'include' });
    if (!res.ok) return null;
    const data = (await res.json()) as { csrfToken?: string };
    cachedCsrfToken = data.csrfToken ?? null;
    return cachedCsrfToken;
  } catch {
    return null;
  }
}

export function getSnapshotImageUrl(storageKey: string | null): string | null {
  if (!storageKey) return null;
  if (storageKey.startsWith('data:') || storageKey.startsWith('https://')) return storageKey;
  return `${API_BASE_URL}/api/snapshots/image/${encodeURIComponent(storageKey)}`;
}
