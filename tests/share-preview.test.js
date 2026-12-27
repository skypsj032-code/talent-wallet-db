import { test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../worker/app.js';

test('worker serves social preview metadata in the initial response', async () => {
  const response = await app.fetch(new Request('https://talent-wallet-db.search-trends.workers.dev/'), {});
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  const html = await response.text();
  const tags = new Map([...html.matchAll(/<meta\s+property="([^"]+)"\s+content="([^"]*)"\s*>/g)].map(([, property, content]) => [property, content]));
  assert.equal(tags.get('og:title'), '전도4부 달란트 🎁');
  assert.ok(tags.get('og:description'));
  assert.equal(tags.get('og:url'), 'https://talent-wallet-db.search-trends.workers.dev/');
  assert.equal(tags.get('og:image'), 'https://skypsj032-code.github.io/talent-wallet/og-preview-2027.jpg');
  assert.equal(response.headers.get('x-robots-tag'), 'noindex');
});
