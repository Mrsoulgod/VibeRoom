import http from 'node:http';
import crypto from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';
import * as Y from 'yjs';
import * as syncProtocol from 'y-protocols/sync';
import * as awarenessProtocol from 'y-protocols/awareness';
import * as encoding from 'lib0/encoding';
import * as decoding from 'lib0/decoding';
import { getDbStats, insertRoomMessage, listRoomMessagesSince, readDbSnapshot, writeDbSnapshot } from './db.js';
import {
  attachQueueSocket,
  clearActiveMatch,
  enqueueOrMatchBuilder,
  getMatchStatusForUser,
  getVibeBarEngineStats,
  leaveQueue,
} from './vibeBarEngine.js';

const PORT = Number(process.env.SYNC_SERVER_PORT ?? 4001);
const MAX_EDITORS_PER_ROOM = 50;
const MSG_SYNC = 0;
const MSG_AWARENESS = 1;

interface RoomState {
  doc: Y.Doc;
  awareness: awarenessProtocol.Awareness;
  clients: Map<WebSocket, { readOnly: boolean; userId: string }>;
  lastActive: number;
}

const rooms = new Map<string, RoomState>();
const signalRooms = new Map<string, Map<WebSocket, { peerId: string }>>();
const stateClients = new Set<WebSocket>();

function broadcastStateUpdate(version: number, updatedAt: string): void {
  const msg = JSON.stringify({ type: 'state-updated', version, updatedAt });
  for (const ws of stateClients) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(msg);
    }
  }
}

function broadcastToRoom(roomId: string, text: string, excludeWs?: WebSocket): void {
  const currentPeers = signalRooms.get(roomId);
  if (!currentPeers) return;
  for (const [otherWs] of currentPeers) {
    if (otherWs !== excludeWs && otherWs.readyState === WebSocket.OPEN) {
      otherWs.send(text);
    }
  }
}

function handleSignalConnection(ws: WebSocket, roomId: string, peerId: string): void {
  let peers = signalRooms.get(roomId);
  if (!peers) {
    peers = new Map();
    signalRooms.set(roomId, peers);
  }
  if (peers.size >= 8) {
    ws.close(4003, 'Call room full');
    return;
  }
  peers.set(ws, { peerId });

  for (const [otherWs] of peers) {
    if (otherWs !== ws && otherWs.readyState === WebSocket.OPEN) {
      otherWs.send(JSON.stringify({ type: 'peer-joined', peerId }));
    }
  }
  ws.send(JSON.stringify({ type: 'room-ready', peerCount: peers.size }));

  ws.on('message', (raw: Buffer) => {
    const text = raw.toString('utf8');
    // Persist room-chat messages cleanly into indexed SQLite room_messages table
    try {
      const parsed = JSON.parse(text) as {
        type?: string;
        message?: {
          id?: string;
          senderHandle?: string;
          authorName?: string;
          kind?: string;
          body?: string;
          createdAt?: string;
        };
      };
      if (parsed.type === 'room-chat' && parsed.message?.body) {
        insertRoomMessage({
          id: parsed.message.id || crypto.randomUUID(),
          room_id: roomId,
          sender_username: parsed.message.senderHandle || peerId,
          author_name: parsed.message.authorName || peerId,
          kind: parsed.message.kind || 'chat',
          body: parsed.message.body,
          created_at: parsed.message.createdAt || new Date().toISOString(),
        });
      }
    } catch {
      // Relay WebRTC SDP / ICE payloads as raw text cleanly
    }
    broadcastToRoom(roomId, text, ws);
  });

  ws.on('close', () => {
    const currentPeers = signalRooms.get(roomId);
    if (!currentPeers) return;
    currentPeers.delete(ws);
    for (const [otherWs] of currentPeers) {
      if (otherWs.readyState === WebSocket.OPEN) {
        otherWs.send(JSON.stringify({ type: 'peer-left', peerId }));
      }
    }
    if (currentPeers.size === 0) signalRooms.delete(roomId);
  });
}

function getOrCreateRoom(roomId: string): RoomState {
  let room = rooms.get(roomId);
  if (room) return room;

  const doc = new Y.Doc();
  const awareness = new awarenessProtocol.Awareness(doc);
  const clients = new Map<WebSocket, { readOnly: boolean; userId: string }>();

  doc.on('update', (update: Uint8Array, origin: unknown) => {
    const enc = encoding.createEncoder();
    encoding.writeVarUint(enc, MSG_SYNC);
    syncProtocol.writeUpdate(enc, update);
    const msg = encoding.toUint8Array(enc);
    for (const [ws] of clients) {
      if (ws !== origin && ws.readyState === WebSocket.OPEN) {
        ws.send(msg);
      }
    }
  });

  awareness.on(
    'update',
    ({ added, updated, removed }: { added: number[]; updated: number[]; removed: number[] }, origin: unknown) => {
      const changed = added.concat(updated, removed);
      const enc = encoding.createEncoder();
      encoding.writeVarUint(enc, MSG_AWARENESS);
      encoding.writeVarUint8Array(
        enc,
        awarenessProtocol.encodeAwarenessUpdate(awareness, changed)
      );
      const msg = encoding.toUint8Array(enc);
      for (const [ws] of clients) {
        if (ws !== origin && ws.readyState === WebSocket.OPEN) {
          ws.send(msg);
        }
      }
    }
  );

  room = { doc, awareness, clients, lastActive: Date.now() };
  rooms.set(roomId, room);
  return room;
}

function sendJson(res: http.ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(body));
}

function readJsonBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk: Buffer) => {
      raw += chunk.toString('utf8');
      if (raw.length > 8_000_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const parsedUrl = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  const reqPath = parsedUrl.pathname;

  if (reqPath === '/health' || reqPath === '/api/health') {
    sendJson(res, 200, {
      ok: true,
      rooms: rooms.size,
      totalConnections: Array.from(rooms.values()).reduce((a, r) => a + r.clients.size, 0),
      vibeBar: getVibeBarEngineStats(),
      db: getDbStats(),
    });
    return;
  }

  // O(1) Sharded Vibe Bar Matchmaking Endpoints
  if (reqPath === '/api/vibe-bar/stats' && req.method === 'GET') {
    sendJson(res, 200, getVibeBarEngineStats());
    return;
  }

  if (reqPath === '/api/vibe-bar/match' && req.method === 'POST') {
    try {
      const payload = await readJsonBody(req);
      const username = String(payload.username ?? '').trim();
      if (!username) {
        sendJson(res, 400, { error: 'username required' });
        return;
      }
      const resMatch = enqueueOrMatchBuilder({
        username,
        display_name: String(payload.display_name ?? username),
        project_type: String(payload.project_type ?? 'SaaS'),
        built_with: String(payload.built_with ?? 'Claude Code'),
        topic: String(payload.topic ?? ''),
      });
      sendJson(res, 200, resMatch);
    } catch (err) {
      sendJson(res, 400, { error: err instanceof Error ? err.message : 'Bad request' });
    }
    return;
  }

  if (reqPath.startsWith('/api/vibe-bar/match/')) {
    const username = decodeURIComponent(reqPath.replace('/api/vibe-bar/match/', ''));
    if (req.method === 'GET') {
      sendJson(res, 200, getMatchStatusForUser(username) ?? { status: 'idle' });
      return;
    }
    if (req.method === 'DELETE') {
      clearActiveMatch(username);
      leaveQueue(username);
      sendJson(res, 200, { ok: true });
      return;
    }
  }

  // Room-scoped cursor-paginated persistent messaging (isolated per 2-player table)
  const roomMsgMatch = reqPath.match(/^\/api\/rooms\/([^/]+)\/messages$/);
  if (roomMsgMatch) {
    const roomId = decodeURIComponent(roomMsgMatch[1]!);
    if (req.method === 'GET') {
      const after = parsedUrl.searchParams.get('after');
      const messages = listRoomMessagesSince(roomId, after);
      sendJson(res, 200, { roomId, messages });
      return;
    }
    if (req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        const msg = {
          id: String(body.id || crypto.randomUUID()),
          room_id: roomId,
          sender_username: String(body.senderHandle || 'builder'),
          author_name: String(body.authorName || 'Builder'),
          kind: String(body.kind || 'chat'),
          body: String(body.body || '').slice(0, 2000),
          created_at: String(body.createdAt || new Date().toISOString()),
        };
        if (!msg.body) {
          sendJson(res, 400, { error: 'Message body required' });
          return;
        }
        insertRoomMessage(msg);
        broadcastToRoom(
          roomId,
          JSON.stringify({
            type: 'room-chat',
            message: {
              id: msg.id,
              senderHandle: msg.sender_username,
              authorName: msg.author_name,
              kind: msg.kind,
              body: msg.body,
              createdAt: msg.created_at,
            },
          })
        );
        sendJson(res, 200, { ok: true, message: msg });
      } catch (err) {
        sendJson(res, 400, { error: err instanceof Error ? err.message : 'Bad request' });
      }
      return;
    }
  }

  if (reqPath === '/api/state' && req.method === 'GET') {
    const snap = readDbSnapshot();
    if (!snap) {
      sendJson(res, 200, { initialized: false, version: 0, state: null, db: getDbStats() });
      return;
    }
    sendJson(res, 200, {
      initialized: true,
      version: snap.version,
      updatedAt: snap.updated_at,
      state: JSON.parse(snap.state_json) as unknown,
      db: getDbStats(),
    });
    return;
  }

  if ((reqPath === '/api/state' || reqPath === '/api/state/sync') && (req.method === 'POST' || req.method === 'PUT')) {
    try {
      const payload = await readJsonBody(req);
      const nextState = (payload.state ?? payload) as Record<string, unknown>;
      if (!nextState || typeof nextState !== 'object' || !('posts' in nextState)) {
        sendJson(res, 400, { error: 'Invalid state payload' });
        return;
      }
      const saved = writeDbSnapshot(nextState);
      broadcastStateUpdate(saved.version, saved.updated_at);
      sendJson(res, 200, {
        ok: true,
        version: saved.version,
        updatedAt: saved.updated_at,
        db: getDbStats(),
      });
    } catch (err) {
      sendJson(res, 400, { error: err instanceof Error ? err.message : 'Bad request' });
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws, req) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  if (url.pathname === '/state-sync') {
    stateClients.add(ws);
    ws.on('close', () => {
      stateClients.delete(ws);
    });
    return;
  }

  if (url.pathname.startsWith('/bar-queue/')) {
    const username = decodeURIComponent(url.pathname.replace(/^\/bar-queue\//, ''));
    if (username) attachQueueSocket(username, ws);
    return;
  }

  if (url.pathname.startsWith('/signal/')) {
    const roomId = decodeURIComponent(url.pathname.replace(/^\/signal\//, '')) || 'default';
    const peerId = url.searchParams.get('peerId') ?? `peer_${Math.random().toString(36).slice(2, 8)}`;
    handleSignalConnection(ws, roomId, peerId);
    return;
  }

  const roomId = url.pathname.replace(/^\/+/, '') || 'default';
  const userId = url.searchParams.get('userId') ?? 'guest';
  const requestedReadOnly = url.searchParams.get('readonly') === '1' || userId === 'guest';

  const room = getOrCreateRoom(roomId);
  const editorsCount = Array.from(room.clients.values()).filter((c) => !c.readOnly).length;
  const readOnly = requestedReadOnly || editorsCount >= MAX_EDITORS_PER_ROOM;

  room.clients.set(ws, { readOnly, userId });
  room.lastActive = Date.now();

  const enc = encoding.createEncoder();
  encoding.writeVarUint(enc, MSG_SYNC);
  syncProtocol.writeSyncStep1(enc, room.doc);
  ws.send(encoding.toUint8Array(enc));

  const awarenessStates = room.awareness.getStates();
  if (awarenessStates.size > 0) {
    const aEnc = encoding.createEncoder();
    encoding.writeVarUint(aEnc, MSG_AWARENESS);
    encoding.writeVarUint8Array(
      aEnc,
      awarenessProtocol.encodeAwarenessUpdate(room.awareness, Array.from(awarenessStates.keys()))
    );
    ws.send(encoding.toUint8Array(aEnc));
  }

  ws.on('message', (raw: Buffer) => {
    room.lastActive = Date.now();
    const data = new Uint8Array(raw);
    const dec = decoding.createDecoder(data);
    const msgType = decoding.readVarUint(dec);

    if (msgType === MSG_SYNC) {
      if (readOnly) {
        const peek = decoding.createDecoder(data);
        decoding.readVarUint(peek);
        const sub = decoding.readVarUint(peek);
        if (sub === syncProtocol.messageYjsUpdate || sub === syncProtocol.messageYjsSyncStep2) {
          return;
        }
      }
      const reply = encoding.createEncoder();
      encoding.writeVarUint(reply, MSG_SYNC);
      syncProtocol.readSyncMessage(dec, reply, room.doc, ws);
      if (encoding.length(reply) > 1) {
        ws.send(encoding.toUint8Array(reply));
      }
    } else if (msgType === MSG_AWARENESS) {
      const update = decoding.readVarUint8Array(dec);
      awarenessProtocol.applyAwarenessUpdate(room.awareness, update, ws);
    }
  });

  ws.on('close', () => {
    room.clients.delete(ws);
    if (room.clients.size === 0) {
      setTimeout(() => {
        const current = rooms.get(roomId);
        if (current && current.clients.size === 0 && Date.now() - current.lastActive > 60_000) {
          current.doc.destroy();
          rooms.delete(roomId);
        }
      }, 65_000);
    }
  });
});

server.listen(PORT, () => {
  console.log(`[viberoom-sync-server] Sharded VibeBar + SQLite + WebRTC WS listening on :${PORT}`);
});
