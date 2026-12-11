'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

const profile = {
  name: 'Ana Gómez',
  role: 'Backend developer',
  about: 'I build APIs.',
  stack: ['JavaScript'],
  projects: [{ title: 'Portfolio', description: 'This site.' }],
};
const buildInfo = { version: '1.0.0', commit: 'a3f9c2e', builtAt: '2026-12-15T19:42:00Z' };

let server;
let baseUrl;

before(async () => {
  const app = createApp({ profile, buildInfo, logRequests: false });
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

test('GET / returns the portfolio with the deployment block', async () => {
  const res = await fetch(`${baseUrl}/`);
  const body = await res.text();
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  assert.match(body, /Ana Gómez/);
  assert.match(body, /Desplegado por mí/);
  assert.match(body, /a3f9c2e/);
});

test('GET /api/version returns the build and server data', async () => {
  const res = await fetch(`${baseUrl}/api/version`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.version, '1.0.0');
  assert.equal(body.commit, 'a3f9c2e');
  assert.equal(typeof body.hostname, 'string');
});

test('GET /api/date returns the current date', async () => {
  const res = await fetch(`${baseUrl}/api/date`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.match(body.date, /^\d{4}-\d{2}-\d{2}$/);
});

test('GET /health returns ok', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

test('unknown routes return 404', async () => {
  const res = await fetch(`${baseUrl}/does-not-exist`);
  assert.equal(res.status, 404);
});
