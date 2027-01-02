import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import app from '../worker/app.js';

function environment() {
  const db = new DatabaseSync(':memory:');
  const DB = { prepare(sql) { let args = []; return {
    bind(...a) { args = a; return this; },
    first() { return db.prepare(sql).get(...args); },
    run() { return { meta: db.prepare(sql).run(...args) }; }
  }; } };
  return { db, env: { DB, SETUP_KEY: 'setup-key-' + crypto.randomUUID() } };
}

test('private members stay hidden at API and board boundaries; admin controls staff giving', async () => {
  const { db, env } = environment(), origin = 'https://wallet.example';
  async function api(op, data = {}) {
    return (await app.fetch(new Request(origin + '/api', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify({ op, token: crypto.randomUUID(), ...data }) }), env)).json();
  }
  async function board(key) {
    return (await app.fetch(new Request(origin + '/board/data', { headers: key ? { authorization: 'Bearer ' + key } : {} }), env)).json();
  }
  await api('view');
  const admin = await api('setup', { name: '관리자김', confirm: '관리자김', p: 'StrongPass!123', repeat: 'StrongPass!123', code: env.SETUP_KEY });
  for (const [name,pin] of [['강소라','0221'],['오하늘','0301'],['임해님','0401']]) await api('add', { key: admin.key, name, pin });
  const ids = Object.fromEntries((await api('view', { key: admin.key })).users.map(u => [u.name,u.id]));
  const staff = await api('activate', { name:'강소라', pin:'0221', confirm:'강소라', p:'4829', repeat:'4829' });
  const privateStaff = await api('activate', { name:'오하늘', pin:'0301', confirm:'오하늘', p:'4831', repeat:'4831' });
  const member = await api('activate', { name:'임해님', pin:'0401', confirm:'임해님', p:'4832', repeat:'4832' });
  await api('role', { key:admin.key, id:ids['강소라'], role:'부장' });
  await api('role', { key:admin.key, id:ids['오하늘'], role:'조장' });
  await api('give', { key:admin.key, ids:[ids['오하늘'],ids['임해님']], n:3, msg:'기본 지급' });
  await api('give', { key:privateStaff.key, ids:[ids['임해님']], n:1, msg:'직분자 지급' });
  await api('hallToggle', { key:admin.key, showHall:true });
  await api('boardPublic', { key:admin.key, publicNames:true });
  assert.ok((await api('memberVisibility', { key:staff.key, id:ids['오하늘'], adminOnly:true })).error);
  assert.ok((await api('memberVisibility', { key:admin.key, id:ids['오하늘'], adminOnly:true })).users.find(u=>u.id===ids['오하늘']).adminOnly);
  const memberView = await api('view', { key:member.key });
  const staffView = await api('view', { key:staff.key });
  assert.ok(!JSON.stringify(memberView).includes('오하늘'));
  assert.ok(!JSON.stringify(staffView).includes('오하늘'));
  assert.equal(memberView.logs.find(x=>x.msg==='직분자 지급').actor, '운영진');
  assert.equal((await api('view', { key:privateStaff.key })).users.find(u=>u.name==='오하늘').name, '오하늘');
  assert.ok(!JSON.stringify(await board()).includes('오하늘'));
  assert.ok(!JSON.stringify(await board(staff.key)).includes('오하늘'));
  assert.ok(JSON.stringify(await board(admin.key)).includes('오하늘'));
  assert.equal((await board()).members, 2);
  assert.equal((await board(admin.key)).members, 3);
  assert.ok((await api('give', { key:staff.key, ids:[ids['오하늘']], n:1, msg:'숨은 대상' })).error);

  assert.ok((await api('staffGiving', { key:staff.key, enabled:false })).error);
  assert.equal((await api('staffGiving', { key:admin.key, enabled:false })).staffGivingEnabled, false);
  assert.match((await api('give', { key:staff.key, ids:[ids['임해님']], n:1, msg:'중단 확인' })).error, /중단/);
  assert.equal((await api('give', { key:admin.key, ids:[ids['임해님']], n:1, msg:'관리자 지급' })).sent, 1);
  await api('staffGiving', { key:admin.key, enabled:true });
  assert.equal((await api('give', { key:staff.key, ids:[ids['임해님']], n:1, msg:'재개 확인' })).sent, 1);
  await api('memberVisibility', { key:admin.key, id:ids['오하늘'], adminOnly:false });
  assert.ok((await api('view', { key:member.key })).users.some(u=>u.name==='오하늘'));
  db.close();
});
