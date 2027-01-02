import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import app from '../worker/app.js';

function environment() {
  const db = new DatabaseSync(':memory:');
  let conflict = false;
  const DB = { prepare(sql) { let args = []; return {
    sql, bind(...a) { args = a.map(x => x instanceof ArrayBuffer ? new Uint8Array(x) : x); return this; },
    first() { return db.prepare(sql).get(...args); },
    run() { return { meta: db.prepare(sql).run(...args) }; },
    all() { return { results: db.prepare(sql).all(...args) }; },
    batchResult() { return /^\s*select/i.test(sql) ? this.all() : this.run(); }
  }; }, batch(statements) {
    if (conflict && statements[0].sql.startsWith('update wallet set')) {
      conflict = false;
      const row = db.prepare('select v from wallet where k=1').get(), data = JSON.parse(row.v);
      data.testConcurrentChange = (data.testConcurrentChange || 0) + 1;
      db.prepare('update wallet set v=? where k=1').run(JSON.stringify(data));
    }
    db.exec('begin');
    try { const result = statements.map(s => s.batchResult()); db.exec('commit'); return result; }
    catch (error) { db.exec('rollback'); throw error; }
  } };
  return { db, env: { DB, SETUP_KEY: 'setup-key-' + crypto.randomUUID() }, conflictNextClaim() { conflict = true; } };
}

test('mission proofs and wallet credit are atomic, private when hidden, and limited once per day', async () => {
  const fixture = environment(), { db, env } = fixture, origin = 'https://wallet.example';
  async function api(op, data = {}) { return (await app.fetch(new Request(origin + '/api', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify({ op, token: crypto.randomUUID(), ...data }) }), env)).json(); }
  async function request(path, key, options = {}) { const headers = new Headers(options.headers); if (key) headers.set('authorization', 'Bearer ' + key); if (options.method && options.method !== 'GET' && !headers.has('origin')) headers.set('origin', origin); return app.fetch(new Request(origin + path, { ...options, headers }), env); }
  const proof = (body, requestId = crypto.randomUUID(), photo = null) => { const f = new FormData(); f.set('missionId', 'prayer'); f.set('body', body); f.set('requestId', requestId); f.set('consent', 'yes'); if (photo) f.set('photo', photo, 'proof.png'); return f; };
  await api('view');
  const admin = await api('setup', { name:'관리자김', confirm:'관리자김', p:'StrongPass!123', repeat:'StrongPass!123', code:env.SETUP_KEY });
  for (const [name,pin] of [['김하나','0221'],['이두리','0301']]) await api('add',{key:admin.key,name,pin});
  const roster = (await api('view',{key:admin.key})).users, firstId = roster.find(u=>u.name==='김하나').id;
  const first = await api('activate',{name:'김하나',pin:'0221',confirm:'김하나',p:'4829',repeat:'4829'});
  const second = await api('activate',{name:'이두리',pin:'0301',confirm:'이두리',p:'4831',repeat:'4831'});
  assert.equal((await api('view',{key:first.key})).missions.length,0);
  assert.equal((await api('view',{key:admin.key})).missions[0].enabled,false);
  const config = {id:'prayer',title:'기도 인증',description:'기도 인증을 나눠요',reward:2,frequency:'daily',enabled:true};
  assert.ok((await api('saveMission',{key:first.key,...config})).error);
  assert.ok((await api('saveMission',{key:admin.key,...config,reward:0})).error);
  await api('saveMission',{key:admin.key,...config});
  assert.equal((await api('view',{key:first.key})).missions[0].reward,2);
  assert.equal((await request('/missions/proofs',null)).status,401);
  assert.equal((await request('/missions/claim',first.key,{method:'POST',body:proof('기도했습니다'),headers:{origin:'https://elsewhere.example'}})).status,403);
  const noConsent=proof('기도했습니다');noConsent.delete('consent');assert.equal((await request('/missions/claim',first.key,{method:'POST',body:noConsent})).status,400);
  assert.equal((await request('/missions/claim',first.key,{method:'POST',body:proof('')})).status,400);

  // A concurrent wallet modification must leave neither a partial credit nor proof.
  fixture.conflictNextClaim();
  assert.equal((await request('/missions/claim',first.key,{method:'POST',body:proof('기도했습니다')})).status,409);
  assert.equal((await api('view',{key:first.key})).bal,0);
  assert.equal((await(await request('/missions/proofs',second.key)).json()).proofs.length,0);

  const png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL3WQAAAABJRU5ErkJggg==','base64'));
  const requestId=crypto.randomUUID(), photo=new Blob([png],{type:'image/png'});
  const created=await(await request('/missions/claim',first.key,{method:'POST',body:proof('오늘 기도했어요',requestId,photo)})).json();
  assert.equal(created.reward,2);assert.ok(created.id);
  assert.equal((await api('view',{key:first.key})).bal,2);
  assert.equal((await(await request('/missions/claim',first.key,{method:'POST',body:proof('오늘 기도했어요',requestId,photo)})).json()).already,true);
  const attempts=await Promise.all(Array.from({length:4},()=>request('/missions/claim',first.key,{method:'POST',body:proof('다시 인증')})));
  assert.ok(attempts.every(r=>r.status===409));
  assert.equal((await api('view',{key:first.key})).bal,2);
  const publicFeed=await(await request('/missions/proofs',second.key)).json();
  assert.equal(publicFeed.proofs[0].body,'오늘 기도했어요');
  assert.deepEqual(new Uint8Array(await(await request('/missions/proofs/'+created.id+'/image',second.key)).arrayBuffer()),png);
  const edit=new FormData();edit.set('body','기도 인증 내용 수정');edit.set('consent','yes');
  assert.equal((await request('/missions/proofs/'+created.id,second.key,{method:'POST',body:edit})).status,403);
  assert.equal((await request('/missions/proofs/'+created.id,first.key,{method:'POST',body:edit})).status,200);
  const edited=(await(await request('/missions/proofs',second.key)).json()).proofs[0];
  assert.equal(edited.body,'기도 인증 내용 수정');assert.ok(edited.imageVersion>publicFeed.proofs[0].imageVersion);
  assert.deepEqual(new Uint8Array(await(await request('/missions/proofs/'+created.id+'/image',second.key)).arrayBuffer()),png);
  assert.equal((await api('view',{key:first.key})).bal,2);

  // A concurrent wallet change must not delete proof records without resetting the balance.
  fixture.conflictNextClaim();
  assert.ok((await api('clearUserLogs',{key:admin.key,id:firstId})).error);
  assert.equal(db.prepare('select count(*) n from mission_proofs where uid=?').get(firstId).n,1);
  assert.equal((await api('view',{key:first.key})).bal,2);

  await api('memberVisibility',{key:admin.key,id:firstId,adminOnly:true});
  assert.equal((await(await request('/missions/proofs',second.key)).json()).proofs.length,0);
  assert.equal((await request('/missions/proofs/'+created.id+'/image',second.key)).status,404);
  assert.equal((await(await request('/missions/proofs',first.key)).json()).proofs.length,1);
  assert.equal((await(await request('/missions/proofs',admin.key)).json()).proofs.length,1);
  assert.equal((await request('/missions/proofs/'+created.id,second.key,{method:'DELETE'})).status,403);
  assert.equal((await request('/missions/proofs/'+created.id,first.key,{method:'DELETE'})).status,200);
  assert.equal((await api('view',{key:first.key})).bal,2);
  assert.equal((await request('/missions/claim',first.key,{method:'POST',body:proof('또 인증')})).status,409);
  await api('saveMission',{key:admin.key,...config,enabled:false});
  assert.equal((await api('view',{key:second.key})).missions.length,0);
  assert.equal((await request('/missions/claim',second.key,{method:'POST',body:proof('기도했습니다')})).status,403);
  await api('clearUserLogs',{key:admin.key,id:firstId});
  assert.equal(db.prepare('select count(*) n from mission_proofs where uid=?').get(firstId).n,0);
  assert.equal((await api('view',{key:first.key})).bal,0);
  await api('saveMission',{key:admin.key,...config});
  assert.equal((await(await request('/missions/claim',first.key,{method:'POST',body:proof('다시 시작')})).json()).reward,2);
  const realNow=Date.now;
  try {
    const row=db.prepare('select v from wallet where k=1').get(), data=JSON.parse(row.v);
    data.sid[first.key].end=realNow()+3*86400000;
    db.prepare('update wallet set v=? where k=1').run(JSON.stringify(data));
    Date.now=()=>realNow()+86400000;
    assert.equal((await(await request('/missions/claim',first.key,{method:'POST',body:proof('다음 날 인증')})).json()).reward,2);
    assert.equal((await api('view',{key:first.key})).bal,4);
  } finally { Date.now=realNow; }
  await api('clearAllLogs',{key:admin.key});
  assert.equal(db.prepare('select count(*) n from mission_proofs').get().n,0);
  assert.equal((await api('view',{key:first.key})).bal,0);
  db.close();
});

test('QR missions require an active admin-issued code, respect expiry and award at most once', async () => {
  const { db, env } = environment(), origin = 'https://wallet.example';
  async function api(op, data = {}) { return (await app.fetch(new Request(origin + '/api', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify({ op, token: crypto.randomUUID(), ...data }) }), env)).json(); }
  async function request(path, key, options = {}) { const headers = new Headers(options.headers); if (key) headers.set('authorization', 'Bearer ' + key); if (options.method && options.method !== 'GET' && !headers.has('origin')) headers.set('origin', origin); return app.fetch(new Request(origin + path, { ...options, headers }), env); }
  const qr = (key, action = 'issue') => request('/missions/qr', key, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ missionId:'prayer', action }) });
  const claim = (code, requestId = crypto.randomUUID()) => { const f = new FormData(); f.set('missionId','prayer'); f.set('kind','qr'); f.set('code',code); f.set('requestId',requestId); f.set('body',''); f.set('consent','yes'); return f; };
  const photoClaim = () => { const f = new FormData(); f.set('missionId','prayer'); f.set('body','기도했어요'); f.set('requestId',crypto.randomUUID()); f.set('consent','yes'); return f; };
  await api('view');
  const admin = await api('setup', { name:'관리자김', confirm:'관리자김', p:'StrongPass!123', repeat:'StrongPass!123', code:env.SETUP_KEY });
  for (const [name,pin] of [['김하나','0221'],['이두리','0301']]) await api('add',{key:admin.key,name,pin});
  const first = await api('activate',{name:'김하나',pin:'0221',confirm:'김하나',p:'4829',repeat:'4829'});
  const second = await api('activate',{name:'이두리',pin:'0301',confirm:'이두리',p:'4831',repeat:'4831'});
  const config = {id:'prayer',title:'기도 인증',description:'QR 인증',reward:2,frequency:'daily',enabled:true,method:'qr'};
  await api('saveMission',{key:admin.key,...config});
  assert.equal((await qr(first.key)).status,403);
  assert.equal((await qr(null)).status,401);
  const issued = await (await qr(admin.key)).json();
  assert.match(issued.svg, /<svg /); assert.ok(issued.expiresAt > Date.now());
  let code = db.prepare('select token from mission_gates where mission_id=?').get('prayer').token;
  assert.equal((await request('/missions/claim',first.key,{method:'POST',body:photoClaim()})).status,403);
  assert.equal((await request('/missions/claim',first.key,{method:'POST',body:claim(crypto.randomUUID())})).status,409);
  assert.equal((await api('view',{key:first.key})).bal,0);
  const requestId = crypto.randomUUID(), result = await (await request('/missions/claim',first.key,{method:'POST',body:claim(code,requestId)})).json();
  assert.equal(result.reward,2);
  assert.equal((await(await request('/missions/claim',first.key,{method:'POST',body:claim(code,requestId)})).json()).already,true);
  assert.equal((await request('/missions/claim',first.key,{method:'POST',body:claim(code)})).status,409);
  const publicFeed = await(await request('/missions/proofs',second.key)).json();
  assert.equal(publicFeed.proofs[0].kind,'qr'); assert.equal(publicFeed.proofs[0].author,'김하나');
  assert.equal((await api('view',{key:first.key})).bal,2);
  await qr(admin.key);
  assert.equal((await request('/missions/claim',second.key,{method:'POST',body:claim(code)})).status,409);
  code = db.prepare('select token from mission_gates where mission_id=?').get('prayer').token;
  db.prepare('update mission_gates set expires_at=? where mission_id=?').run(Date.now()-1,'prayer');
  assert.equal((await request('/missions/claim',second.key,{method:'POST',body:claim(code)})).status,409);
  await qr(admin.key); code = db.prepare('select token from mission_gates where mission_id=?').get('prayer').token;
  await qr(admin.key,'close');
  assert.equal((await request('/missions/claim',second.key,{method:'POST',body:claim(code)})).status,409);
  await qr(admin.key); code = db.prepare('select token from mission_gates where mission_id=?').get('prayer').token;
  await api('saveMission',{key:admin.key,...config,enabled:false});
  assert.equal((await request('/missions/claim',second.key,{method:'POST',body:claim(code)})).status,403);
  assert.equal((await api('view',{key:second.key})).bal,0);
  await api('saveMission',{key:admin.key,...config,method:'both'});
  assert.equal((await(await request('/missions/claim',second.key,{method:'POST',body:photoClaim()})).json()).reward,2);
  assert.equal((await request('/missions/claim',second.key,{method:'POST',body:claim(code)})).status,409);
  assert.equal((await api('view',{key:second.key})).bal,2);
  db.close();
});
