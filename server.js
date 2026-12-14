import { buildApp } from './app.js';

const app = buildApp();

await app.listen({ port: 3000 });
console.log('Server: http://localhost:3000');