import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'node:path';

export function buildApp() {
  const app = Fastify();
  app.register(fastifyStatic, {
    root: path.join(import.meta.dirname, 'public'),
  });

  return app;
}