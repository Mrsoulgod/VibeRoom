const MAX_WS_SUBSCRIBERS = 250;
const DEFAULT_POLL_INTERVAL_MS = 10_000;

interface PresenceClient {
  ws: WebSocket;
  userId: string;
  username: string;
  joinedAt: number;
}

/**
 * Sharded per-session presence & comment fan-out Durable Object.
 * Caps live WebSocket subscribers and cleanly signals clients to degrade to
 * HTTP polling under traffic spikes (10k concurrent viewer resilience).
 */
export class SessionPresenceDO implements DurableObject {
  private subscribers = new Map<WebSocket, PresenceClient>();
  private recentEvents: Array<{ id: string; type: string; payload: unknown; ts: number }> = [];

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.endsWith('/poll')) {
      const since = Number(url.searchParams.get('since') ?? '0');
      const events = this.recentEvents.filter((e) => e.ts > since);
      return Response.json({
        mode: this.subscribers.size >= MAX_WS_SUBSCRIBERS ? 'polling' : 'realtime',
        pollIntervalMs: DEFAULT_POLL_INTERVAL_MS,
        onlineCount: this.subscribers.size,
        events,
      });
    }

    if (url.pathname.endsWith('/broadcast') && request.method === 'POST') {
      const body = (await request.json()) as { type: string; payload: unknown };
      const event = {
        id: crypto.randomUUID(),
        type: body.type,
        payload: body.payload,
        ts: Date.now(),
      };
      this.recentEvents.push(event);
      if (this.recentEvents.length > 100) {
        this.recentEvents.shift();
      }
      const frame = JSON.stringify(event);
      for (const ws of this.subscribers.keys()) {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(frame);
        }
      }
      return Response.json({ delivered: this.subscribers.size });
    }

    if (request.headers.get('Upgrade') !== 'websocket') {
      return Response.json({
        mode: this.subscribers.size >= MAX_WS_SUBSCRIBERS ? 'polling' : 'realtime',
        onlineCount: this.subscribers.size,
        maxSubscribers: MAX_WS_SUBSCRIBERS,
      });
    }

    // Backpressure: degrade gracefully instead of overloading memory/DO limits
    if (this.subscribers.size >= MAX_WS_SUBSCRIBERS) {
      return Response.json(
        {
          error: 'channel_at_capacity',
          mode: 'polling',
          pollIntervalMs: DEFAULT_POLL_INTERVAL_MS,
          onlineCount: this.subscribers.size,
        },
        { status: 503 }
      );
    }

    const userId = url.searchParams.get('userId') ?? `guest_${crypto.randomUUID().slice(0, 6)}`;
    const username = url.searchParams.get('username') ?? 'Guest';

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair) as [WebSocket, WebSocket];
    server.accept();

    this.subscribers.set(server, {
      ws: server,
      userId,
      username,
      joinedAt: Date.now(),
    });

    this.broadcastPresence();

    server.addEventListener('close', () => {
      this.subscribers.delete(server);
      this.broadcastPresence();
    });

    return new Response(null, { status: 101, webSocket: client });
  }

  private broadcastPresence(): void {
    const frame = JSON.stringify({
      type: 'presence.sync',
      ts: Date.now(),
      payload: {
        onlineCount: this.subscribers.size,
        participants: Array.from(this.subscribers.values())
          .slice(0, 25)
          .map((c) => ({ userId: c.userId, username: c.username })),
      },
    });
    for (const ws of this.subscribers.keys()) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(frame);
      }
    }
  }
}
