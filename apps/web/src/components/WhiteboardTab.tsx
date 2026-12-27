import { useEffect, useMemo, useRef, useState } from 'react';
import { Tldraw, createTLStore, defaultShapeUtils, type Editor, type TLRecord } from 'tldraw';
import 'tldraw/tldraw.css';
import * as Y from 'yjs';
import * as syncProtocol from 'y-protocols/sync';
import * as encoding from 'lib0/encoding';
import * as decoding from 'lib0/decoding';
import { Wifi, WifiOff } from 'lucide-react';
import { WHITEBOARD_WS_URL, getSnapshotImageUrl } from '../lib/api.js';
import type { SnapshotRecord } from '../lib/demoData.js';

const MSG_SYNC = 0;

interface WhiteboardTabProps {
  sessionId: string;
  userId: string | null;
  latestSnapshot: SnapshotRecord | null;
  onRequireAuth: () => void;
}

export function WhiteboardTab({
  sessionId,
  userId,
  latestSnapshot,
  onRequireAuth,
}: WhiteboardTabProps) {
  const isReadOnly = !userId;
  const [status, setStatus] = useState<'connecting' | 'connected' | 'offline'>('connecting');
  const store = useMemo(() => createTLStore({ shapeUtils: defaultShapeUtils }), []);
  const editorRef = useRef<Editor | null>(null);

  useEffect(() => {
    const doc = new Y.Doc();
    const yRecords = doc.getMap<TLRecord>('tl_records');
    let applyingRemote = false;

    const wsUrl = `${WHITEBOARD_WS_URL}/${sessionId}?userId=${encodeURIComponent(
      userId ?? 'guest'
    )}&readonly=${isReadOnly ? '1' : '0'}`;

    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(wsUrl);
      ws.binaryType = 'arraybuffer';
    } catch {
      setStatus('offline');
    }

    const sendSyncStep1 = () => {
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      const enc = encoding.createEncoder();
      encoding.writeVarUint(enc, MSG_SYNC);
      syncProtocol.writeSyncStep1(enc, doc);
      ws.send(encoding.toUint8Array(enc));
    };

    if (ws) {
      ws.onopen = () => {
        setStatus('connected');
        sendSyncStep1();
      };
      ws.onerror = () => setStatus('offline');
      ws.onclose = () => setStatus('offline');
      ws.onmessage = (evt) => {
        if (!(evt.data instanceof ArrayBuffer)) return;
        const dec = decoding.createDecoder(new Uint8Array(evt.data));
        const msgType = decoding.readVarUint(dec);
        if (msgType === MSG_SYNC) {
          const reply = encoding.createEncoder();
          encoding.writeVarUint(reply, MSG_SYNC);
          syncProtocol.readSyncMessage(dec, reply, doc, 'remote');
          if (encoding.length(reply) > 1 && ws?.readyState === WebSocket.OPEN) {
            ws.send(encoding.toUint8Array(reply));
          }
        }
      };
    }

    const onDocUpdate = (update: Uint8Array, origin: unknown) => {
      if (origin === 'remote' || !ws || ws.readyState !== WebSocket.OPEN) return;
      const enc = encoding.createEncoder();
      encoding.writeVarUint(enc, MSG_SYNC);
      syncProtocol.writeUpdate(enc, update);
      ws.send(encoding.toUint8Array(enc));
    };
    doc.on('update', onDocUpdate);

    // Sync Yjs map -> tldraw store
    const onYMapChange = () => {
      applyingRemote = true;
      store.mergeRemoteChanges(() => {
        const toPut: TLRecord[] = [];
        yRecords.forEach((val) => {
          if (val && typeof val === 'object') toPut.push(val);
        });
        if (toPut.length > 0) store.put(toPut);
      });
      applyingRemote = false;
    };
    yRecords.observe(onYMapChange);

    // Sync tldraw local changes -> Yjs map
    const unlistenStore = store.listen(
      (entry) => {
        if (applyingRemote || isReadOnly) return;
        doc.transact(() => {
          for (const rec of Object.values(entry.changes.added)) {
            yRecords.set(rec.id, rec);
          }
          for (const [, to] of Object.values(entry.changes.updated)) {
            yRecords.set(to.id, to);
          }
          for (const rec of Object.values(entry.changes.removed)) {
            yRecords.delete(rec.id);
          }
        }, 'local');
      },
      { source: 'user', scope: 'document' }
    );

    return () => {
      unlistenStore();
      yRecords.unobserve(onYMapChange);
      doc.off('update', onDocUpdate);
      ws?.close();
      doc.destroy();
    };
  }, [sessionId, userId, isReadOnly, store]);

  const bgImageUrl =
    latestSnapshot?.kind === 'image' ? getSnapshotImageUrl(latestSnapshot.storage_key) : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2">
          {status === 'connected' ? (
            <span className="inline-flex items-center gap-1.5 text-lime-300">
              <Wifi className="h-3.5 w-3.5" />
              Yjs CRDT Live (cap 50 editors)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <WifiOff className="h-3.5 w-3.5" />
              Local canvas ({status === 'connecting' ? 'connecting...' : 'sync server offline'})
            </span>
          )}
        </div>

        {isReadOnly && (
          <button
            type="button"
            onClick={onRequireAuth}
            className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-lime-500"
          >
            Sign in to draw
          </button>
        )}
      </div>

      <div className="relative h-[520px] w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
        {bgImageUrl && (
          <img
            src={bgImageUrl}
            alt="Latest snapshot background"
            className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-25"
          />
        )}
        <Tldraw
          store={store}
          inferDarkMode
          onMount={(editor) => {
            editorRef.current = editor;
            editor.user.updateUserPreferences({ colorScheme: 'dark' });
            editor.updateInstanceState({ isReadonly: isReadOnly });
          }}
        />
      </div>
    </div>
  );
}
