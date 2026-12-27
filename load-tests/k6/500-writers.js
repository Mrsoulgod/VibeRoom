import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    writers_500: {
      executor: 'ramping-vus',
      startVUs: 25,
      stages: [
        { duration: '30s', target: 250 },
        { duration: '2m', target: 500 },
        { duration: '30s', target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<450'],
    // Expect some 429s under intentional burst to verify rate limiter engages cleanly
    'http_req_failed{expected_response:true}': ['rate<0.02'],
  },
};

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:8787';
const SESSION_ID = __ENV.TEST_SESSION_ID || '11111111-1111-4111-8111-111111111111';
const PUB_TOKEN = __ENV.VIBEROOM_TOKEN || 'vbr_test_token';

export default function () {
  const payload = JSON.stringify({
    session_id: SESSION_ID,
    tool_name: 'cursor',
    prompt_text: `Load test prompt iteration ${__VU}-${__ITER} with secret sk-proj-testsecret1234567890abcdef`,
    outcome_note: 'k6 writer verification',
    host_reviewed: true,
  });

  const res = http.post(`${BASE_URL}/api/publish/prompt`, payload, {
    headers: {
      'Content-Type': 'application/json',
      'X-VibeRoom-Token': PUB_TOKEN,
    },
  });

  check(res, {
    'status is 201, 401, or 429 rate-limited': (r) => [201, 401, 429].includes(r.status),
  });

  sleep(1.5);
}
