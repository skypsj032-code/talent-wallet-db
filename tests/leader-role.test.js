import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import app from '../worker/app.js';

test('a department head can receive and give talents through a separate member account', async () => {
  const db = new DatabaseSync(':memory:');
  const DB = { prepare(sql) { let args = []; return { bind(...a) { args = a; return this; }, first() { return db.prepare(sql).get(...args); }, run() { return { meta: db.prepare(sql).run(...args) }; } }; } };
  const origin = 'https://wallet.example', env = { DB, SETUP_KEY: 'setup-key-' + crypto.randomUUID() };
  async function api(op, data = {}) {
    const response = await app.fetch(new Request(origin + '/api', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify({ op, token: crypto.randomUUID(), ...data }) }), env);
    assert.equal(response.status, 200);
    return response.json();
  }
  try {
    await api('view');
    const admin = await api('setup', { name: '이부장', confirm: '이부장', p: 'StrongPass!123', repeat: 'StrongPass!123', code: env.SETUP_KEY });
    const headAdded = await api('add', { key: admin.key, name: '이부장', pin: '0221' });
    const headId = headAdded.users.find((u) => u.name === '이부장').id;
    assert.notEqual(headId, 'admin');
    assert.ok((await api('role', { key: admin.key, id: headId, role: '부장' })).error, 'staff must activate their own login first');
    const head = await api('activate', { name: '이부장', pin: '0221', confirm: '이부장', p: '4829', repeat: '4829' });
    assert.ok(head.key);
    const role = await api('role', { key: admin.key, id: headId, role: '부장' });
    assert.equal(role.users.find((u) => u.id === headId).staff, '부장');

    const helperAdded = await api('add', { key: admin.key, name: '김조장', pin: '0301' });
    const helperId = helperAdded.users.find((u) => u.name === '김조장').id;
    const helper = await api('activate', { name: '김조장', pin: '0301', confirm: '김조장', p: '4831', repeat: '4831' });
    await api('role', { key: admin.key, id: helperId, role: '조장' });
    const memberAdded = await api('add', { key: admin.key, name: '박청년', pin: '0401' });
    const memberId = memberAdded.users.find((u) => u.name === '박청년').id;
    const member = await api('activate', { name: '박청년', pin: '0401', confirm: '박청년', p: '4832', repeat: '4832' });

    assert.equal((await api('give', { key: admin.key, ids: [headId], n: 10, msg: '부서 모임' })).sent, 1);
    assert.equal((await api('give', { key: helper.key, ids: [headId], n: 7, msg: '함께한 모임' })).sent, 1);
    const headView = await api('view', { key: head.key });
    assert.equal(headView.staff, '부장');
    assert.equal(headView.canGive, true);
    assert.equal(headView.bal, 17);
    assert.equal(headView.users.find((u) => u.id === helperId).staff, '조장');
    assert.equal((await api('give', { key: head.key, ids: [helperId, memberId], n: 3, msg: '부장 지급' })).sent, 2);
    assert.match((await api('give', { key: head.key, ids: [headId], n: 1, msg: '자신에게 지급' })).error, /본인/);
    assert.ok((await api('role', { key: member.key, id: memberId, role: '부장' })).error);
    const memberView = await api('view', { key: member.key });
    assert.equal(memberView.users.find((u) => u.name === '이부장').staff, undefined, 'regular members do not receive others’ staff metadata');
  } finally {
    db.close();
  }
});
