import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'node:path';
import { signToken, verifyToken } from './jwt.js';

async function checkToken(request, reply) {
  if (!request.url.startsWith('/api/')) {
    return;
  }

  const header = request.headers.authorization ?? '';
  if (!header.startsWith('Bearer ')) {
    return reply.code(401).send({ error: 'Missing token' });
  }

  const token = header.slice('Bearer '.length);
  const now = Math.floor(Date.now() / 1000);
  const payload = verifyToken(token, process.env.JWT_SECRET, now);

  if (payload === null) {
    return reply.code(401).send({ error: 'Invalid or expired token' });
  }
}

export function buildApp() {
  const app = Fastify();

  app.register(fastifyStatic, {
    root: path.join(import.meta.dirname, 'public'),
  });

  app.addHook('onRequest', checkToken);

  app.post('/auth', async function (request, reply) {
    const body = request.body ?? {};
    const login = body.login;
    const password = body.password;

    if (login === process.env.LOGIN && password === process.env.PASSWORD) {
      const now = Math.floor(Date.now() / 1000);
      const token = signToken({ login: login, iat: now, exp: now + 15 * 60 }, process.env.JWT_SECRET);
      return { token: token };
    }

    reply.code(401);
    return { error: 'Wrong login or password' };
  });

  app.get('/api/products', async function (request, reply) {
    const params = new URLSearchParams(request.query);
    const url = `${process.env.API_BASE_URL}/products?${params}`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        reply.code(502);
        return { error: 'External API returned an error' };
      }

      return await response.json();
    } catch (error) {
      reply.code(502);
      return { error: 'External API is unavailable' };
    }
  });

  return app;
}
