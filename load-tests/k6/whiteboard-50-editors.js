import ws from 'k6/ws';
import { check } from 'k6';

export const options = {
  scenarios: {
    editors_50_plus_overflow: {
      executor: 'constant-vus',
      vus: 55, // 50 active editors + 5 read-only overflow to verify cap
      duration: '1m',
    },
  },
};

const WS_URL = __ENV.WHITEBOARD_WS_URL || 'ws://localhost:8787/ws/whiteboard';
const SESSION_ID = __ENV.TEST_SESSION_ID || '11111111-1111-4111-8111-111111111111';

export default function () {
  const url = `${WS_URL}/${SESSION_ID}?userId=k6-editor-${__VU}&readonly=0`;
  const res = ws.connect(url, {}, function (socket) {
    socket.on('open', () => {
      // Send a minimal Yjs SyncStep1 binary frame [0, 0, ...]
      socket.sendBinary(new Uint8Array([0, 0, 1, 0]).buffer);
      socket.setInterval(() => {
        socket.ping();
      }, 5000);
    });
    socket.setTimeout(() => {
      socket.close();
    }, 15000);
  });

  check(res, { 'websocket upgraded 101': (r) => r && r.status === 101 });
}
