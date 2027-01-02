import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import app from '../worker/app.js';

function environment() {
  const db = new DatabaseSync(':memory:');
  const DB = { prepare(sql) {
    let args = [];
    return {
      bind(...values) { args = values.map(value => value instanceof ArrayBuffer ? new Uint8Array(value) : value); return this; },
      first() { return db.prepare(sql).get(...args); },
      run() { return { meta: db.prepare(sql).run(...args) }; },
      all() { return { results: db.prepare(sql).all(...args) }; }
    };
  } };
  return { db, env: { DB, SETUP_KEY: 'setup-key-' + crypto.randomUUID() } };
}

test('shop posts preserve member access, staff permissions, photo privacy and owner controls', async () => {
  const { db, env } = environment(), origin = 'https://wallet.example';
  async function api(op, data = {}) {
    return (await app.fetch(new Request(origin + '/api', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify({ op, token: crypto.randomUUID(), ...data }) }), env)).json();
  }
  async function request(path, key, options = {}) {
    const headers = new Headers(options.headers);
    if (key) headers.set('authorization', 'Bearer ' + key);
    if (options.method && options.method !== 'GET' && !headers.has('origin')) headers.set('origin', origin);
    return app.fetch(new Request(origin + path, { ...options, headers }), env);
  }
  await api('view');
  const admin = await api('setup', { name: '관리자김', confirm: '관리자김', p: 'StrongPass!123', repeat: 'StrongPass!123', code: env.SETUP_KEY });
  for (const [name, pin] of [['김하나', '0221'], ['이두리', '0301']]) await api('add', { key: admin.key, name, pin });
  const users = (await api('view', { key: admin.key })).users;
  const first = users.find(u => u.name === '김하나');
  const leader = await api('activate', { name: first.name, pin: '0221', confirm: first.name, p: '4829', repeat: '4829' });
  const member = await api('activate', { name: '이두리', pin: '0301', confirm: '이두리', p: '4831', repeat: '4831' });
  await api('role', { key: admin.key, id: first.id, role: '부장' });

  const png = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL3WQAAAABJRU5ErkJggg==', 'base64'));
  const form = new FormData(); form.set('title', '간식 안내'); form.set('body', '교환 안내입니다.'); form.set('photo', new Blob([png], { type: 'image/png' }), 'photo.png');
  assert.equal((await request('/shop/posts', member.key, { method: 'POST', body: form })).status, 403);
  assert.equal((await request('/shop/posts', leader.key, { method: 'POST', body: form, headers: { origin: 'https://elsewhere.example' } })).status, 403);
  const created = await (await request('/shop/posts', leader.key, { method: 'POST', body: form })).json();
  assert.ok(created.id);
  assert.equal((await request('/shop/posts', null)).status, 401);
  const memberPosts = await (await request('/shop/posts', member.key)).json();
  assert.equal(memberPosts.posts[0].title, '간식 안내');
  assert.equal(memberPosts.posts[0].hasImage, true);
  assert.deepEqual(new Uint8Array(await (await request('/shop/posts/' + created.id + '/image', member.key)).arrayBuffer()), png);
  assert.equal((await request('/shop/posts/' + created.id, member.key, { method: 'DELETE' })).status, 403);

  const broken = new FormData(); broken.set('title', '테스트'); broken.set('body', '설명'); broken.set('photo', new Blob(['<svg>'], { type: 'image/png' }), 'bad.png');
  assert.equal((await request('/shop/posts', leader.key, { method: 'POST', body: broken })).status, 400);
  const tooLarge = new FormData(); tooLarge.set('title', '테스트'); tooLarge.set('body', '설명'); tooLarge.set('photo', new Blob([new Uint8Array(1100001)], { type: 'image/png' }), 'big.png');
  assert.equal((await request('/shop/posts', leader.key, { method: 'POST', body: tooLarge })).status, 400);
  await api('staffGiving', { key: admin.key, enabled: false });
  const textOnly = new FormData(); textOnly.set('title', '공지'); textOnly.set('body', '사진 없는 안내');
  const postedWhilePaused = await (await request('/shop/posts', leader.key, { method: 'POST', body: textOnly })).json();
  assert.ok(postedWhilePaused.id, 'stopping payouts must not remove permission to post');
  assert.equal((await request('/shop/posts/' + postedWhilePaused.id, leader.key, { method: 'DELETE' })).status, 200);

  // A hidden author and their photo must never be returned to other accounts.
  const row = db.prepare('select v from wallet where k=1').get(), data = JSON.parse(row.v);
  data.users.find(u => u.id === first.id).adminOnly = true;
  db.prepare('update wallet set v=? where k=1').run(JSON.stringify(data));
  assert.equal((await (await request('/shop/posts', member.key)).json()).posts.length, 0);
  assert.equal((await request('/shop/posts/' + created.id + '/image', member.key)).status, 404);
  assert.equal((await (await request('/shop/posts', admin.key)).json()).posts.length, 1);
  assert.equal((await (await request('/shop/posts', leader.key)).json()).posts.length, 1);
  assert.equal((await request('/shop/posts/' + created.id, admin.key, { method: 'DELETE' })).status, 200);
  assert.equal((await (await request('/shop/posts', admin.key)).json()).posts.length, 0);
  db.close();
});
