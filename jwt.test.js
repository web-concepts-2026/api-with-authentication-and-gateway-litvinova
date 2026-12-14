import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signToken, verifyToken } from './jwt.js';

const secret = 'test-secret';
const payload = { login: 'katya', iat: 1000, exp: 1900 };


test('when token is valid, verifyToken should return the payload', () => {
  const token = signToken(payload, secret);

  const result = verifyToken(token, secret, 1500);

  assert.deepEqual(result, payload);
});


test('when token is expired, verifyToken should return null', () => {
  const token = signToken(payload, secret);

  const result = verifyToken(token, secret, 2000);

  assert.equal(result, null);
});


test('when secret is wrong, verifyToken should return null', () => {
  const token = signToken(payload, secret);

  const result = verifyToken(token, 'other-secret', 1500);

  assert.equal(result, null);
});


test('when payload is changed, verifyToken should return null', () => {
  const token = signToken(payload, secret);
  const parts = token.split('.');
  const fakePayload = { login: 'admin', iat: 1000, exp: 1900 };
  const fakeBody = Buffer.from(JSON.stringify(fakePayload)).toString('base64url');
  const fakeToken = parts[0] + '.' + fakeBody + '.' + parts[2];

  const result = verifyToken(fakeToken, secret, 1500);

  assert.equal(result, null);
});


test('when token is not a jwt, verifyToken should return null', () => {
  const result = verifyToken('abc', secret, 1500);

  assert.equal(result, null);
});