/**
 * k6 Load Test & Horizontal Sharding Plan for The Vibe Bar (1,000,000 Concurrent Target)
 *
 * Architecture notes:
 * - Matchmaking partitions into 4 topics x 16 shards = 64 independent FIFO queues
 *   (or N Cloudflare Durable Objects / Redis Streams keys: `bar:queue:{topic}:{shard}`).
 * - Pairing throughput scales linearly with shard count: O(1) push/pop per shard with
 *   zero global lock contention (`FOR UPDATE SKIP LOCKED` in Postgres or single-threaded DOs).
 * - Room chat and WebRTC signaling are strictly scoped per `room_id` (`/signal/:roomId`)
 *   so 500,000 active 2-player rooms never share a single pub/sub fanout channel.
 * - Reads degrade gracefully to cursor polling (`GET /api/rooms/:roomId/messages?after=<ts>`)
 *   when WebSocket capacity is reached.
 *
 * Usage (against staging or local single-node baseline):
 *   k6 run -e BASE_URL=http://127.0.0.1:4001 tests/load/vibe-bar-1m.js
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:4001';
const TOPICS = ['demo', 'stuck', 'roast', 'cofounder'];

export const options = {
  scenarios: {
    sharded_vibe_bar_pairs: {
      executor: 'ramping-vus',
      startVUs: 10,
      stages: [
        { duration: '20s', target: 100 },
        { duration: '40s', target: 500 },
        { duration: '20s', target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<150'],
  },
};

export default function () {
  const vuId = `${__VU}-${__ITER}`;
  const topic = TOPICS[__VU % TOPICS.length];
  const username = `load_${vuId}`;

  const matchRes = http.post(
    `${BASE_URL}/api/vibe-bar/match`,
    JSON.stringify({
      username,
      display_name: `Builder ${vuId}`,
      topic,
      building_summary: 'Testing sharded O(1) pairing',
      stack_tags: ['react', 'vite'],
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(matchRes, {
    'match endpoint 200': (r) => r.status === 200,
    'returns shard_id': (r) => r.json('shard_id') !== undefined,
  });

  const roomId = matchRes.json('room_id');
  if (roomId) {
    const postMsg = http.post(
      `${BASE_URL}/api/rooms/${roomId}/messages`,
      JSON.stringify({
        senderHandle: username,
        authorName: `Builder ${vuId}`,
        body: `Hey from k6 VU ${__VU}`,
        kind: 'chat',
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
    check(postMsg, { 'message persisted': (r) => r.status === 200 || r.status === 201 });

    const readMsg = http.get(`${BASE_URL}/api/rooms/${roomId}/messages?after=0`);
    check(readMsg, { 'cursor read ok': (r) => r.status === 200 });
  }

  const statsRes = http.get(`${BASE_URL}/api/vibe-bar/stats`);
  check(statsRes, { 'stats ok': (r) => r.status === 200 });

  sleep(0.5);
}
