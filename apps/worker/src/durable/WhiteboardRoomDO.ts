import * as Y from 'yjs';
import * as syncProtocol from 'y-protocols/sync';
import * as awarenessProtocol from 'y-protocols/awareness';
import * as encoding from 'lib0/encoding';
import * as decoding from 'lib0/decoding';
import type { Env } from '../types.js';

const MSG_SYNC = 0;
const MSG_AWARENESS = 1;
const MAX_EDITORS = 50;

interface ClientMeta {
  userId: string;
  readOnly: boolean;
  awarenessClientIds: Set<number>;
}

export class WhiteboardRoomDO implements DurableObject {
  private doc = new Y.Doc();
  private awareness = new awarenessProtocol.Awareness(this.doc);
  private clients = new Map<WebSocket, ClientMeta>();
  private initialized = false;
  private dirty = false;
  private sessionId = '';

  constructor(private state: DurableObjectState, private env: Env) {
    this.doc.on('update', (update: Uint8Array, origin: unknown) => {
      this.dirty = true;
      const encoder = encoding.createEncoder();
      encoding.writeVarUint(encoder, MSG_SYNC);
      syncProtocol.writeUpdate(encoder, update);
      const msg = encoding.toUint8Array(encoder);
      for (const [ws] of this.clients) {
        if (ws !== origin && ws.readyState === WebSocket.OPEN) {
          ws.send(msg);
        }
      }
    });

    this.awareness.on(
      'update',
      ({ added, updated, removed }: { added: number[]; updated: number[]; removed: number[] }, origin: unknown) => {
        const changed = added.concat(updated, removed);
        const encoder = encoding.createEncoder();
        encoding.writeVarUint(encoder, MSG_AWARENESS);
        encoding.writeVarUint8Array(
          encoder,
          awarenessProtocol.encodeAwarenessUpdate(this.awareness, changed)
        );
        const msg = encoding.toUint8Array(encoder);
        for (const [ws] of this.clients) {
          if (ws !== origin && ws.readyState === WebSocket.OPEN) {
            ws.send(msg);
          }
        }
      }
    );
  }

  private async ensureLoaded(sessionId: string): Promise<void> {
    if (this.initialized) return;
    this.sessionId = sessionId;
    const saved = await this.state.storage.get<Uint8Array>('yjs_state');
    if (saved && saved.byteLength > 0) {
      Y.applyUpdate(this.doc, new Uint8Array(saved));
    }
    this.initialized = true;
  }

  private activeEditorsCount(): number {
    let count = 0;
    for (const meta of this.clients.values()) {
      if (!meta.readOnly) count++;
    }
    return count;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const sessionId = url.searchParams.get('sessionId') ?? 'unknown';
    await this.ensureLoaded(sessionId);

    if (url.pathname.endsWith('/stats')) {
      return Response.json({
        sessionId: this.sessionId,
        connections: this.clients.size,
        activeEditors: this.activeEditorsCount(),
        maxEditors: MAX_EDITORS,
      });
    }

    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket upgrade', { status: 426 });
    }

    const userId = url.searchParams.get('userId') ?? 'guest';
    const requestedReadOnly = url.searchParams.get('readonly') === '1' || userId === 'guest';
    const atEditorCap = this.activeEditorsCount() >= MAX_EDITORS;
    const readOnly = requestedReadOnly || atEditorCap;

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair) as [WebSocket, WebSocket];
    server.accept();

    const meta: ClientMeta = {
      userId,
      readOnly,
      awarenessClientIds: new Set(),
    };
    this.clients.set(server, meta);

    // Send SyncStep1 immediately
    const enc = encoding.createEncoder();
    encoding.writeVarUint(enc, MSG_SYNC);
    syncProtocol.writeSyncStep1(enc, this.doc);
    server.send(encoding.toUint8Array(enc));

    // Send current awareness states
    const awarenessStates = this.awareness.getStates();
    if (awarenessStates.size > 0) {
      const aEnc = encoding.createEncoder();
      encoding.writeVarUint(aEnc, MSG_AWARENESS);
      encoding.writeVarUint8Array(
        aEnc,
        awarenessProtocol.encodeAwarenessUpdate(this.awareness, Array.from(awarenessStates.keys()))
      );
      server.send(encoding.toUint8Array(aEnc));
    }

    server.addEventListener('message', (evt) => {
      if (!(evt.data instanceof ArrayBuffer)) return;
      const data = new Uint8Array(evt.data);
      const decoder = decoding.createDecoder(data);
      const messageType = decoding.readVarUint(decoder);

      if (messageType === MSG_SYNC) {
        if (meta.readOnly) {
          // Read-only / editor-cap clients can still request SyncStep1, but writes are ignored
          const peek = decoding.createDecoder(data);
          decoding.readVarUint(peek);
          const syncSubtype = decoding.readVarUint(peek);
          if (syncSubtype === syncProtocol.messageYjsUpdate || syncSubtype === syncProtocol.messageYjsSyncStep2) {
            return;
          }
        }
        const replyEnc = encoding.createEncoder();
        encoding.writeVarUint(replyEnc, MSG_SYNC);
        syncProtocol.readSyncMessage(decoder, replyEnc, this.doc, server);
        if (encoding.length(replyEnc) > 1) {
          server.send(encoding.toUint8Array(replyEnc));
        }
      } else if (messageType === MSG_AWARENESS) {
        const update = decoding.readVarUint8Array(decoder);
        awarenessProtocol.applyAwarenessUpdate(this.awareness, update, server);
      }
    });

    server.addEventListener('close', () => {
      const removedIds = Array.from(meta.awarenessClientIds);
      if (removedIds.length > 0) {
        awarenessProtocol.removeAwarenessStates(this.awareness, removedIds, null);
      }
      this.clients.delete(server);
      void this.persistIfDirty();
    });

    // Schedule alarm to persist Yjs snapshot
    void this.state.storage.setAlarm(Date.now() + 15_000);

    return new Response(null, { status: 101, webSocket: client });
  }

  async alarm(): Promise<void> {
    await this.persistIfDirty();
    if (this.clients.size > 0) {
      await this.state.storage.setAlarm(Date.now() + 15_000);
    }
  }

  private async persistIfDirty(): Promise<void> {
    if (!this.dirty) return;
    const encoded = Y.encodeStateAsUpdate(this.doc);
    await this.state.storage.put('yjs_state', encoded);
    this.dirty = false;

    // Best-effort snapshot sync to Supabase REST if configured
    if (this.env.SUPABASE_URL && this.env.SUPABASE_SERVICE_ROLE_KEY && this.sessionId) {
      const hex = '\\x' + Array.from(encoded, (b) => b.toString(16).padStart(2, '0')).join('');
      await fetch(`${this.env.SUPABASE_URL}/rest/v1/whiteboard_docs`, {
        method: 'POST',
        headers: {
          apikey: this.env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${this.env.SUPABASE_SERVICE_ROLE_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          session_id: this.sessionId,
          yjs_state: hex,
          updated_at: new Date().toISOString(),
        }),
      }).catch(() => undefined);
    }
  }
}
