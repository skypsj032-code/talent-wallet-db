import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import app from '../worker/app.js';

function fixture() {
  const db = new DatabaseSync(':memory:');
  let conflict = false;
  const DB = { prepare(sql) { let args = []; return {
    bind(...values) { args = values; return this; },
    first() { return db.prepare(sql).get(...args); },
    run() {
      if (conflict && sql.startsWith('update wallet set v=')) {
        conflict = false;
        const row = db.prepare('select v from wallet where k=1').get(), data = JSON.parse(row.v);
        data.fixtureChange = (data.fixtureChange || 0) + 1;
        db.prepare('update wallet set v=? where k=1').run(JSON.stringify(data));
      }
      return { meta: db.prepare(sql).run(...args) };
    }
  }; } };
  return { db, env: { DB, SETUP_KEY: 'setup-key-' + crypto.randomUUID() }, conflictNext() { conflict = true; } };
}

test('self recovery requires the registered number and a recently trusted device', async () => {
  const f = fixture(), { db, env } = f, origin = 'https://wallet.example';
  async function call(op, data = {}, cookie = '', otherOrigin = origin) {
    const headers = { origin: otherOrigin, 'content-type':'application/json' };
    if (cookie) headers.cookie = cookie;
    const res = await app.fetch(new Request(origin + '/api', { method:'POST', headers, body:JSON.stringify({op,token:crypto.randomUUID(),...data}) }), env);
    if (res.status !== 200) return { status:res.status };
    return { ...(await res.json()), cookie:res.headers.get('set-cookie') || '' };
  }
  const cookieValue = response => response.cookie.split(';')[0];
  const number='01012345678', member='김하나';
  try {
    await call('view');
    const admin=await call('setup',{name:'관리자김',confirm:'관리자김',p:'StrongPass!123',repeat:'StrongPass!123',code:env.SETUP_KEY});
    const added=await call('add',{key:admin.key,name:member,pin:'0221'}), id=added.users.find(x=>x.name===member).id;
    const first=await call('activate',{name:member,pin:'0221',confirm:member,p:'4829',repeat:'4829'});
    await call('role',{key:admin.key,id,role:'조장'});
    await call('give',{key:admin.key,ids:[id],n:5,msg:'테스트 지급'});
    assert.ok((await call('recover',{name:member,phone:number,p:'7492',repeat:'7492'})).error);
    assert.ok((await call('recoveryEnroll',{key:first.key,p:'0000',phone:number,phoneRepeat:number})).error);
    assert.ok((await call('recoveryEnroll',{key:first.key,p:'4829',phone:number,phoneRepeat:'01087654321'})).error);
    assert.ok((await call('recoveryEnroll',{key:admin.key,p:'4829',phone:number,phoneRepeat:number})).error);
    const enrolled=await call('recoveryEnroll',{key:first.key,p:'4829',phone:'010-1234-5678',phoneRepeat:number});
    assert.equal(enrolled.recoverySaved,true); assert.equal(enrolled.recoveryLast4,'5678');
    assert.match(enrolled.cookie,/^__Host-walletRecovery=[a-f0-9]{64}; Path=\/; Max-Age=7776000; Secure; HttpOnly; SameSite=Lax$/);
    const original=cookieValue(enrolled), stored=db.prepare('select v from wallet where k=1').get().v;
    assert.ok(!stored.includes(number)); assert.ok(!stored.includes('010-1234-5678'));
    assert.ok(!JSON.stringify(enrolled).includes(number));
    assert.equal((await call('view',{key:admin.key})).recoveryLast4,'');
    assert.equal((await call('recover',{name:member,phone:number,p:'7492',repeat:'7492'},original,'https://other.example')).status,403);
    const otherDevice=await call('login',{name:member,p:'4829',role:'member'});
    assert.ok(otherDevice.key); assert.equal(otherDevice.cookie,'', 'a new browser is not silently trusted');
    assert.equal((await call('view',{key:first.key},original)).recoveryThisDevice,true);
    assert.equal((await call('view',{key:otherDevice.key})).recoveryThisDevice,false);
    const secondEnroll=await call('recoveryEnroll',{key:otherDevice.key,p:'4829',phone:number,phoneRepeat:number});
    assert.equal(secondEnroll.recoverySaved,true); assert.notEqual(cookieValue(secondEnroll),original);
    const secondCookie=cookieValue(secondEnroll);
    assert.ok((await call('recover',{name:member,phone:number,p:'7492',repeat:'7492'},'__Host-walletRecovery='+'a'.repeat(64))).error);
    assert.ok((await call('recover',{name:member,phone:'01087654321',p:'7492',repeat:'7492'},original)).error);
    assert.match((await call('recover',{name:member,phone:number,p:'0221',repeat:'0221'},original)).error,/생일/);
    assert.ok((await call('recover',{name:'admin',phone:number,p:'7492',repeat:'7492'},original)).error);
    f.conflictNext();
    assert.ok((await call('recover',{name:member,phone:number,p:'7492',repeat:'7492'},original)).error);
    assert.equal((await call('view',{key:first.key})).bal,5);
    const recovered=await call('recover',{name:member,phone:number,p:'7492',repeat:'7492'},original);
    assert.equal(recovered.recovered,true); assert.equal(cookieValue(recovered),original);
    assert.ok((await call('view',{key:first.key})).login);
    assert.ok((await call('view',{key:otherDevice.key})).login);
    assert.ok((await call('recover',{name:member,phone:number,p:'2891',repeat:'2891'},secondCookie)).error);
    assert.ok((await call('login',{name:member,p:'4829',role:'member'})).error);
    const again=await call('login',{name:member,p:'7492',role:'member'},original);
    assert.equal(again.bal,5); assert.equal(again.staff,'조장'); assert.equal(again.recoveryLast4,'5678');
    assert.ok((await call('recoveryRemove',{key:again.key,p:'0000'},original)).error);
    assert.equal((await call('recoveryRemove',{key:again.key,p:'7492'},original)).recoveryRemoved,true);
    assert.equal((await call('view',{key:again.key})).recoveryLast4,'');
    assert.ok((await call('recover',{name:member,phone:number,p:'2891',repeat:'2891'},original)).error);
    assert.ok(!db.prepare('select v from wallet where k=1').get().v.includes(number));
  } finally { db.close(); }
});

test('changing the registered number removes recovery access from older devices', async () => {
  const {db,env}=fixture(), origin='https://wallet.example';
  async function call(op,data={},cookie='') {
    const headers={origin,'content-type':'application/json'}; if(cookie)headers.cookie=cookie;
    const res=await app.fetch(new Request(origin+'/api',{method:'POST',headers,body:JSON.stringify({op,token:crypto.randomUUID(),...data})}),env);
    return {...await res.json(),cookie:res.headers.get('set-cookie')||''};
  }
  try {
    await call('view'); const admin=await call('setup',{name:'관리자김',confirm:'관리자김',p:'StrongPass!123',repeat:'StrongPass!123',code:env.SETUP_KEY});
    await call('add',{key:admin.key,name:'박하나',pin:'0401'});
    const one=await call('activate',{name:'박하나',pin:'0401',confirm:'박하나',p:'4829',repeat:'4829'});
    const first=await call('recoveryEnroll',{key:one.key,p:'4829',phone:'01011112222',phoneRepeat:'01011112222'}),a=first.cookie.split(';')[0];
    const two=await call('login',{name:'박하나',p:'4829',role:'member'});
    const second=await call('recoveryEnroll',{key:two.key,p:'4829',phone:'01011112222',phoneRepeat:'01011112222'}),b=second.cookie.split(';')[0];
    assert.equal((await call('view',{key:two.key},b)).recoveryThisDevice,true);
    await call('recoveryEnroll',{key:one.key,p:'4829',phone:'01033334444',phoneRepeat:'01033334444'},a);
    assert.equal((await call('view',{key:two.key},b)).recoveryThisDevice,false);
    assert.ok((await call('recover',{name:'박하나',phone:'01033334444',p:'7492',repeat:'7492'},b)).error);
    assert.equal((await call('recover',{name:'박하나',phone:'01033334444',p:'7492',repeat:'7492'},a)).recovered,true);
  } finally { db.close(); }
});

test('trusted device expiry, attempt limits, and administrator reset revoke recovery', async () => {
  const {db,env}=fixture(), origin='https://wallet.example';
  async function call(op,data={},cookie='') {
    const headers={origin,'content-type':'application/json'}; if(cookie)headers.cookie=cookie;
    const res=await app.fetch(new Request(origin+'/api',{method:'POST',headers,body:JSON.stringify({op,token:crypto.randomUUID(),...data})}),env);
    return {...await res.json(),cookie:res.headers.get('set-cookie')||''};
  }
  try {
    await call('view'); const admin=await call('setup',{name:'관리자김',confirm:'관리자김',p:'StrongPass!123',repeat:'StrongPass!123',code:env.SETUP_KEY});
    const added=await call('add',{key:admin.key,name:'이두리',pin:'0301'}), id=added.users.find(x=>x.name==='이두리').id;
    const member=await call('activate',{name:'이두리',pin:'0301',confirm:'이두리',p:'4829',repeat:'4829'});
    const enrolled=await call('recoveryEnroll',{key:member.key,p:'4829',phone:'01011112222',phoneRepeat:'01011112222'}),cookie=enrolled.cookie.split(';')[0];
    const row=db.prepare('select v from wallet where k=1').get(), data=JSON.parse(row.v);
    data.users.find(x=>x.id===id).recovery.devices[0].end=Date.now()-1;
    db.prepare('update wallet set v=? where k=1').run(JSON.stringify(data));
    assert.ok((await call('recover',{name:'이두리',phone:'01011112222',p:'7492',repeat:'7492'},cookie)).error);
    const refreshed=await call('login',{name:'이두리',p:'4829',role:'member'},cookie);
    for(let i=0;i<4;i++)assert.ok((await call('recover',{name:'이두리',phone:'01099998888',p:'7492',repeat:'7492'},cookie)).error);
    assert.match((await call('recover',{name:'이두리',phone:'01011112222',p:'7492',repeat:'7492'},cookie)).error,/시도가 많아요/);
    await call('reset',{key:admin.key,id});
    const stored=JSON.parse(db.prepare('select v from wallet where k=1').get().v).users.find(x=>x.id===id);
    assert.equal(stored.recovery.devices.length,0); assert.ok((await call('view',{key:refreshed.key})).login);
  } finally { db.close(); }
});
