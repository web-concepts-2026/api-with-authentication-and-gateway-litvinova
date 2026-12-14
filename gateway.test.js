import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from './app.js';
import { signToken } from './jwt.js';

process.env.JWT_SECRET = 'test-secret';
process.env.API_BASE_URL = 'https://api.example.com/api';

const now = Math.floor(Date.now() / 1000);
const token = signToken({ login: 'katya', iat: now, exp: now + 60 }, 'test-secret');


test('when token is valid, GET /api/products should return data from external API', async (t) => {
  const fakeData = { data: [{ id: 1, name: 'Laptop' }] };
  t.mock.method(globalThis, 'fetch', async () => Response.json(fakeData));
  const app = buildApp();

  const response = await app.inject({
    url: '/api/products',
    headers: { authorization: 'Bearer ' + token },
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), fakeData);
});


test('when there is no token, GET /api/products should return 401 and not call external API', async (t) => {
  const fakeFetch = t.mock.method(globalThis, 'fetch', async () => Response.json({}));
  const app = buildApp();

  const response = await app.inject({
    url: '/api/products',
  });

  assert.equal(response.statusCode, 401);
  assert.equal(fakeFetch.mock.callCount(), 0);
});


test('when external API is unavailable, GET /api/products should return 502', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Network error');
  });
  const app = buildApp();

  const response = await app.inject({
    url: '/api/products',
    headers: { authorization: 'Bearer ' + token },
  });

  assert.equal(response.statusCode, 502);
});

