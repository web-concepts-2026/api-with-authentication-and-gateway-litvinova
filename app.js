import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'node:path';
import { signToken } from './jwt.js';

export function buildApp() {
  const app = Fastify();

  app.register(fastifyStatic, {
    root: path.join(import.meta.dirname, 'public'),
  });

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

  return app;
}