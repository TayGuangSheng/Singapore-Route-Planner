import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchOneMapDriveRoute } from '../server/onemapRouteProxy.js';

const makeJsonResponse = (payload, status = 200) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });

const withEnv = async (values, run) => {
  const previous = {};
  Object.keys(values).forEach((key) => {
    previous[key] = process.env[key];
    process.env[key] = values[key];
  });

  try {
    await run();
  } finally {
    Object.keys(values).forEach((key) => {
      if (previous[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = previous[key];
      }
    });
  }
};

const withMockFetch = async (handler, run) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = handler;
  try {
    await run();
  } finally {
    globalThis.fetch = originalFetch;
  }
};

test('fetchOneMapDriveRoute refreshes token and retries once after 401', async () => {
  const calls = [];
  const futureExpiry = Math.floor(Date.now() / 1000) + 3600;

  await withEnv(
    {
      ONEMAP_API_TOKEN: 'stale-token',
      ONEMAP_TOKEN_EXPIRY: String(futureExpiry),
      ONEMAP_EMAIL: 'driver@example.com',
      ONEMAP_EMAIL_PASSWORD: 'password'
    },
    async () => {
      await withMockFetch(
        async (url, options) => {
          calls.push({ url, options });

          if (String(url).includes('/api/auth/post/getToken')) {
            assert.equal(options.method, 'POST');
            assert.deepEqual(JSON.parse(options.body), {
              email: 'driver@example.com',
              password: 'password'
            });
            return makeJsonResponse({
              access_token: 'fresh-token',
              expiry_timestamp: futureExpiry
            });
          }

          assert(String(url).includes('/api/public/routingsvc/route'));
          if (options.headers.Authorization === 'stale-token') {
            return makeJsonResponse({ error: 'expired' }, 401);
          }

          assert.equal(options.headers.Authorization, 'fresh-token');
          return makeJsonResponse({
            route_summary: {
              total_distance: 4682,
              total_time: 555
            },
            route_geometry: ''
          });
        },
        async () => {
          const route = await fetchOneMapDriveRoute({
            origin: { lat: 1.27588674266836, lng: 103.845923793168 },
            destination: { lat: 1.30397974144505, lng: 103.832032328465 }
          });

          assert.equal(route.route_summary.total_distance, 4682);
          assert.equal(route.route_summary.total_time, 555);
        }
      );
    }
  );

  assert.equal(calls.length, 3);
  assert.equal(calls[0].options.headers.Authorization, 'stale-token');
  assert(String(calls[1].url).includes('/api/auth/post/getToken'));
  assert.equal(calls[2].options.headers.Authorization, 'fresh-token');
});
