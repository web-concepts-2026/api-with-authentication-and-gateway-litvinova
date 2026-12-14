import crypto from 'node:crypto';

function encode(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

function decode(part) {
  return JSON.parse(Buffer.from(part, 'base64url').toString());
}

function createSignature(data, secret) {
  return crypto.createHmac('sha256', secret).update(data).digest('base64url');
}

export function signToken(payload, secret) {
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const body = encode(payload);
  const signature = createSignature(header + '.' + body, secret);
  return header + '.' + body + '.' + signature;
}

export function verifyToken(token, secret, now) {
  try {
    if (typeof token !== 'string') return null;

    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, body, signature] = parts;

    const expected = createSignature(header + '.' + body, secret);
    if (signature !== expected) return null;

    const payload = decode(body);
    if (typeof payload.exp !== 'number' || payload.exp <= now) return null;

    return payload;
  } catch {
    return null;
  }
}