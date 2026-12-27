import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    viewers_10k: {
      executor: 'ramping-vus',
      startVUs: 100,
      stages: [
        { duration: '1m', target: 2500 },
        { duration: '2m', target: 10000 },
        { duration: '3m', target: 10000 },
        { duration: '1m', target: 0 },
      ],
      gracefulRampDown: '30s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<250', 'p(99)<600'],
  },
};

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:8787';
const SESSION_ID = __ENV.TEST_SESSION_ID || '11111111-1111-4111-8111-111111111111';

export default function () {
  // 1. Discovery feed (CDN edge cached)
  const feedRes = http.get(`${BASE_URL}/api/feed?sort=trending&limit=20`);
  check(feedRes, {
    'feed status 200': (r) => r.status === 200,
  });

  // 2. Cached AI recap read
  const recapRes = http.get(`${BASE_URL}/api/recap/${SESSION_ID}`);
  check(recapRes, {
    'recap status 200': (r) => r.status === 200,
  });

  // 3. Presence polling fallback endpoint (simulating overflow viewers)
  const pollRes = http.get(`${BASE_URL}/api/presence/${SESSION_ID}/poll?since=0`);
  check(pollRes, {
    'presence poll 200': (r) => r.status === 200,
  });

  sleep(Math.random() * 4 + 2);
}
