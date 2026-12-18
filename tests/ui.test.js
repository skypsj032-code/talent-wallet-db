import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import app from '../worker/app.js';

function createMemEnv() {
  const db = new DatabaseSync(':memory:');
  const DB = {
    prepare(sql) {
      let args = [];
      return {
        bind(...a) {
          args = a;
          return this;
        },
        first() {
          return db.prepare(sql).get(...args);
        },
        run() {
          return { meta: db.prepare(sql).run(...args) };
        }
      };
    }
  };
  return { DB, SETUP_KEY: 'setup-key-' + crypto.randomUUID() };
}

test('serves main mobile-first Christmas shell with security headers, valid inline scripts, and no f.id bug', async () => {
  const res = await app.fetch(new Request('https://wallet.example/'), {});
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'text/html;charset=utf-8');
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(res.headers.get('x-robots-tag'), 'noindex');

  const html = await res.text();
  assert.match(html, /성탄절 에디션/);
  assert.match(html, /#E0353B/);
  assert.match(html, /#2254C5/);
  assert.match(html, /#0F3D2E/);
  assert.match(html, /#snow-canvas\{[^}]*z-index:0/);
  assert.doesNotMatch(html, /garland-wrap/);
  assert.match(html, /\.shop-grid/);
  assert.match(html, /\/assets\/xmas-coin\.webp/);
  assert.match(html, /<canvas id="snow-canvas"/);
  assert.match(html, /<main id="app"/);
  assert.match(html, /<div id="modal-root"><\/div>/);
  assert.match(html, /<div id="toast" role="status"/);

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scriptMatches.length, 3, 'Expected effects, goals, and client inline scripts');
  for (const [, body] of scriptMatches) {
    assert.doesNotThrow(() => new Function(body), 'Every inline script must parse cleanly');
  }

  const clientScript = scriptMatches[2][1];
  assert.match(clientScript, /getAttribute\('id'\)/, 'Must read form id safely via getAttribute');
  assert.doesNotMatch(clientScript, /\bf\.id\b/, 'Must never use unguarded f.id due to <select name="id"> shadowing');
  assert.match(clientScript, /\/\^\[0-9\]\{4\}\$\//);
  assert.doesNotMatch(clientScript, /\/\^d\{4\}\$\//);

  const favRes = await app.fetch(new Request('https://wallet.example/favicon.ico'), {});
  assert.equal(favRes.status, 200);
  assert.match(favRes.headers.get('content-type'), /^image\/svg\+xml/);

  const robotsRes = await app.fetch(new Request('https://wallet.example/robots.txt'), {});
  assert.equal(robotsRes.status, 200);
  assert.match(robotsRes.headers.get('content-type'), /^text\/plain/);

  const notFoundRes = await app.fetch(new Request('https://wallet.example/unknown-page'), {});
  assert.equal(notFoundRes.status, 404);
});

test('serves widescreen desktop Christmas status board (/board) and demo hook compatibility (/test)', async () => {
  const boardRes = await app.fetch(new Request('https://wallet.example/board'), {});
  assert.equal(boardRes.status, 200);
  assert.equal(boardRes.headers.get('x-frame-options'), 'DENY');
  const boardHtml = await boardRes.text();
  assert.match(boardHtml, /전도4부 달란트 현황판/);
  assert.match(boardHtml, /id="ranking"/);
  assert.match(boardHtml, /id="chart"/);
  assert.match(boardHtml, /id="chartY"/);
  assert.match(boardHtml, /id="anonBtn"/);
  assert.match(boardHtml, /id="goalBox"/);
  assert.match(boardHtml, /id="tabs"/);
  assert.match(boardHtml, /id="full"/);
  assert.match(boardHtml, /\/assets\/xmas-trophy\.webp/);
  assert.match(boardHtml, /xmasSnow/);
  assert.doesNotMatch(boardHtml, /garland-wrap/);
  for (const [, body] of boardHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    assert.doesNotThrow(() => new Function(body), 'Board inline script must parse cleanly');
  }

  const demoRes = await app.fetch(new Request('https://wallet.example/test'), {});
  assert.equal(demoRes.status, 200);
  const demoHtml = await demoRes.text();
  assert.match(demoHtml, /\/assets\/xmas-gift\.webp/);

  const formBody = new URLSearchParams({ user: 'test', pass: 'test' });
  const demoBoardRes = await app.fetch(
    new Request('https://wallet.example/test/board', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: formBody.toString()
    }),
    {}
  );
  assert.equal(demoBoardRes.status, 200);
  const demoBoardHtml = await demoBoardRes.text();
  assert.match(demoBoardHtml, /테스트 현황판/);
  assert.match(demoBoardHtml, /\/test\/api\?period=/);
  assert.doesNotMatch(demoBoardHtml, /\/board\/data\?period=/);
});

test('serves bundled Christmas WebP illustrations and legacy /wallet-3d-v1.webp', async () => {
  const routes = [
    '/assets/xmas-coin.webp',
    '/assets/xmas-gift.webp',
    '/assets/xmas-trophy.webp',
    '/wallet-3d-v1.webp'
  ];

  for (const path of routes) {
    const res = await app.fetch(new Request('https://wallet.example' + path), {});
    assert.equal(res.status, 200, `${path} should return 200`);
    assert.equal(res.headers.get('content-type'), 'image/webp');
    const buf = Buffer.from(await res.arrayBuffer());
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `${path} must start with RIFF`);
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `${path} must contain WEBP signature`);
  }

  const missingAsset = await app.fetch(new Request('https://wallet.example/assets/does-not-exist.webp'), {});
  assert.equal(missingAsset.status, 404);
});

test('supports full talent-wallet-db API lifecycle: setup, preset, item, goal, batch give, redeem, fulfill, role, 8-digit reset, void, export, idempotency, and /board/data', async () => {
  const env = createMemEnv();
  const origin = 'https://wallet.example';

  async function api(op, data = {}, token = crypto.randomUUID()) {
    const res = await app.fetch(
      new Request(origin + '/api', {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json' },
        body: JSON.stringify({ op, token, ...data })
      }),
      env
    );
    assert.equal(res.status, 200);
    return res.json();
  }

  // Initialize table via /api view and check empty board waiting state
  const initView = await api('view');
  assert.equal(initView.setup, true);
  const emptyBoard = await (await app.fetch(new Request(origin + '/board/data'), env)).json();
  assert.equal(emptyBoard.waiting, true);

  // Admin setup
  const pass = 'StrongPass!123';
  const admin = await api('setup', { name: '관리자김', confirm: '관리자김', p: pass, repeat: pass, code: env.SETUP_KEY });
  assert.ok(admin.key);
  assert.equal(admin.admin, true);

  // Add two members
  const m1Add = await api('add', { key: admin.key, name: '이서연', pin: '0221' });
  const m2Add = await api('add', { key: admin.key, name: '박지훈', pin: '0514' });
  const id1 = m1Add.users.find((u) => u.name === '이서연').id;
  const id2 = m2Add.users.find((u) => u.name === '박지훈').id;

  // Verify birthday via unified login, reject invalid/birthday PINs, activate 4-digit PINs
  const v1Login = await api('login', { name: '이서연', p: '0221', role: 'member' });
  assert.equal(v1Login.verified, true);
  assert.ok((await api('activate', { name: '이서연', pin: '0221', confirm: '이서연', p: '0221', repeat: '0221' })).error);
  assert.ok((await api('activate', { name: '이서연', pin: '0221', confirm: '이서연', p: '123', repeat: '123' })).error);

  const s1 = await api('activate', { name: '이서연', pin: '0221', confirm: '이서연', p: '4829', repeat: '4829' });
  assert.ok(s1.key);
  const s1Relogin = await api('login', { name: '이서연', p: '4829', role: 'member' });
  assert.ok(s1Relogin.key);

  const v2 = await api('verify', { name: '박지훈', pin: '0514' });
  assert.equal(v2.verified, true);
  const s2 = await api('activate', { name: '박지훈', pin: '0514', confirm: '박지훈', p: '4831', repeat: '4831' });
  assert.ok(s2.key);

  // Preset, item, goal
  const withPreset = await api('preset', { key: admin.key, msg: '성탄 암송', n: 15 });
  assert.ok(withPreset.presets.some((x) => x.label === '성탄 암송' && x.n === 15));

  const withItem = await api('item', { key: admin.key, msg: '성탄 텀블러', n: 20 });
  const itemId = withItem.items.find((x) => x.label === '성탄 텀블러').id;

  const withGoal = await api('goal', { key: admin.key, n: 100, msg: '간식 파티' });
  assert.equal(withGoal.goal.target, 100);
  assert.equal(withGoal.goal.label, '간식 파티');

  // Role assignment (staff)
  const roleRes = await api('role', { key: admin.key, id: id1, role: '조장' });
  assert.equal(roleRes.users.find((u) => u.id === id1).staff, '조장');

  // Multi-recipient give + idempotency token check
  const fixedToken = crypto.randomUUID();
  const giveRes = await api('give', { key: admin.key, ids: [id1, id2], n: 25, msg: '메리 크리스마스' }, fixedToken);
  assert.equal(giveRes.sent, 2);
  const dupRes = await api('give', { key: admin.key, ids: [id1, id2], n: 25, msg: '메리 크리스마스' }, fixedToken);
  assert.ok(dupRes.error);

  // Member redeems item & receives award batch
  const mView = await api('view', { key: s1.key, claimAwards: true });
  assert.equal(mView.bal, 25);
  assert.equal(mView.canGive, true);
  assert.equal(mView.batch.amount, 25);

  const redeemRes = await api('redeem', { key: s1.key, id: itemId, n: 20 });
  assert.equal(redeemRes.bal, 5);
  const orderId = redeemRes.orders[0].id;

  // Admin fulfills order
  const fulfillRes = await api('fulfill', { key: admin.key, id: orderId });
  assert.equal(fulfillRes.orders.find((o) => o.id === orderId).state, '전달 완료');

  // Void payout on member 2
  const logRef = fulfillRes.logs.find((l) => l.name === '박지훈').ref;
  const voidRes = await api('void', { key: admin.key, id: logRef, msg: '정정 테스트' });
  assert.equal(voidRes.users.find((u) => u.id === id2).bal, 0);
  assert.ok(voidRes.logs.find((l) => l.ref === logRef).voided);

  // 5-attempt lockout on member 1, then admin instant birthday reset (without entering pin) clears lockout & staff
  for (let i = 0; i < 5; i++) {
    const failRes = await api('login', { name: '이서연', p: '9999', role: 'member' });
    assert.ok(failRes.error);
  }
  const lockedOut = await api('login', { name: '이서연', p: '4829', role: 'member' });
  assert.match(lockedOut.error, /5회/);

  const resetRes = await api('reset', { key: admin.key, id: id1 });
  assert.equal(resetRes.resetDone, '이서연');
  assert.equal(resetRes.users.find((u) => u.id === id1).staff, undefined);
  assert.equal(resetRes.users.find((u) => u.id === id1).hasBirth, true);

  const reVerify = await api('login', { name: '이서연', p: '0221', role: 'member' });
  assert.equal(reVerify.verified, true);
  const reActivate = await api('activate', { name: '이서연', pin: '0221', confirm: '이서연', p: '9312', repeat: '9312' });
  assert.ok(reActivate.key);

  // Board anonymity toggle (admin only)
  const nonAdminToggle = await api('boardPublic', { key: s2.key, publicNames: true });
  assert.ok(nonAdminToggle.error);

  const anonBoardData = await (
    await app.fetch(new Request(origin + '/board/data?period=7', { headers: { 'X-Board-View': 'test-viewer' } }), env)
  ).json();
  assert.equal(anonBoardData.total, 25);
  assert.equal(anonBoardData.goal.target, 100);
  assert.equal(anonBoardData.ranking.length, 1);
  assert.equal(anonBoardData.ranking[0].balance, 5);
  assert.equal(anonBoardData.named, false);
  assert.equal(anonBoardData.publicNames, false);
  assert.equal(anonBoardData.ranking[0].name, undefined);

  const publicOn = await api('boardPublic', { key: admin.key, publicNames: true });
  assert.equal(publicOn.publicNames, true);
  const publicBoardData = await (
    await app.fetch(new Request(origin + '/board/data?period=7', { headers: { 'X-Board-View': 'test-viewer' } }), env)
  ).json();
  assert.equal(publicBoardData.named, true);
  assert.equal(publicBoardData.publicNames, true);
  assert.equal(publicBoardData.ranking[0].name, '이서연');

  const privateBoardData = await (
    await app.fetch(
      new Request(origin + '/board/data?period=7', {
        method: 'POST',
        headers: { origin, Authorization: 'Bearer ' + admin.key }
      }),
      env
    )
  ).json();
  assert.equal(privateBoardData.admin, true);
  assert.ok(Array.isArray(privateBoardData.people));

  const publicOff = await api('boardPublic', { key: admin.key, publicNames: false });
  assert.equal(publicOff.publicNames, false);

  // Zero-balance payout recipient remains visible in admin private /board/data people table
  const smallItemRes = await api('item', { key: admin.key, msg: '막대사탕', n: 5 });
  const candyId = smallItemRes.items.find((x) => x.label === '막대사탕').id;
  const fullSpend = await api('redeem', { key: reActivate.key, id: candyId, n: 5 });
  assert.equal(fullSpend.bal, 0);
  const zeroBalPrivate = await (
    await app.fetch(
      new Request(origin + '/board/data?period=7', {
        method: 'POST',
        headers: { origin, Authorization: 'Bearer ' + admin.key }
      }),
      env
    )
  ).json();
  assert.equal(zeroBalPrivate.admin, true);
  assert.ok(zeroBalPrivate.people.some((u) => u.name === '이서연' && u.amount === 25 && u.balance === 0));

  // Monthly hall (명예의 전당) defaults to off and is admin-toggleable
  assert.equal(fullSpend.showHall, false);
  assert.deepEqual(fullSpend.hall, []);
  assert.ok((await api('hallToggle', { key: s2.key, showHall: true })).error);
  const hallOn = await api('hallToggle', { key: admin.key, showHall: true });
  assert.equal(hallOn.showHall, true);
  assert.ok(hallOn.hall.length >= 1 && hallOn.hall[0].current === true);
  const hallOff = await api('hallToggle', { key: admin.key, showHall: false });
  assert.equal(hallOff.showHall, false);
  assert.deepEqual(hallOff.hall, []);

  // Lockout isolation: 5 failed verify / member login attempts on 'admin' must not lock out real admin login
  for (let i = 0; i < 5; i++) {
    assert.ok((await api('verify', { name: 'admin', pin: '0000' })).error);
    assert.ok((await api('login', { name: ' admin ', p: 'wrong-pass', role: 'member' })).error);
  }
  const realAdminLogin = await api('login', { name: 'admin', p: pass, role: 'admin' });
  assert.ok(realAdminLogin.key);

  // Export check
  const exported = await api('export', { key: admin.key });
  assert.ok(exported.logs.length >= 2);
  assert.equal(exported.orders.length, 2);
});

test('supports legacy accounts missing birthHash during login and optional-pin reset', async () => {
  const db = new DatabaseSync(':memory:');
  const env = {
    SETUP_KEY: 'setup-key-' + crypto.randomUUID(),
    DB: {
      prepare(sql) {
        let args = [];
        return {
          bind(...a) {
            args = a;
            return this;
          },
          first() {
            return db.prepare(sql).get(...args);
          },
          run() {
            return { meta: db.prepare(sql).run(...args) };
          }
        };
      }
    }
  };
  const origin = 'https://wallet.example';
  async function api(op, data = {}) {
    const res = await app.fetch(
      new Request(origin + '/api', {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json' },
        body: JSON.stringify({ op, token: crypto.randomUUID(), ...data })
      }),
      env
    );
    return res.json();
  }

  await api('view');
  const pass = 'StrongPass!123';
  const admin = await api('setup', { name: '관리자이', confirm: '관리자이', p: pass, repeat: pass, code: env.SETUP_KEY });
  assert.ok(admin.key);
  const added = await api('add', { key: admin.key, name: '기존회원', pin: '0101' });
  const memberId = added.users[0].id;
  await api('activate', { name: '기존회원', pin: '0101', confirm: '기존회원', p: '7391', repeat: '7391' });

  // Simulate pre-update account whose birthHash/birthSalt were cleared upon activation
  const row = db.prepare('SELECT v FROM wallet WHERE k = 1').get();
  const parsed = JSON.parse(row.v);
  const legacyUser = parsed.users.find((u) => u.id === memberId);
  delete legacyUser.birthHash;
  delete legacyUser.birthSalt;
  db.prepare('UPDATE wallet SET v = ? WHERE k = 1').run(JSON.stringify(parsed));

  const legacyLogin = await api('login', { name: '기존회원', p: '7391', role: 'member' });
  assert.ok(legacyLogin.key);

  const adminView = await api('view', { key: admin.key });
  assert.equal(adminView.users.find((u) => u.id === memberId).hasBirth, false);

  // Reset without pin rejects cleanly, then reset with birthday pin succeeds and enables 4-digit birthday re-activation
  const missingPinReset = await api('reset', { key: admin.key, id: memberId });
  assert.match(missingPinReset.error, /생일 4자리/);

  const withPinReset = await api('reset', { key: admin.key, id: memberId, pin: '0315' });
  assert.equal(withPinReset.resetDone, '기존회원');
  assert.equal(withPinReset.users.find((u) => u.id === memberId).hasBirth, true);

  const birthLogin = await api('login', { name: '기존회원', p: '0315', role: 'member' });
  assert.equal(birthLogin.verified, true);
  const reactivated = await api('activate', { name: '기존회원', pin: '0315', confirm: '기존회원', p: '5678', repeat: '5678' });
  assert.ok(reactivated.key);
});

test('admin deleteUser, clearUserLogs, and clearAllLogs clean ledger, sessions, lockouts, and award_receipts', async () => {
  const env = createMemEnv();
  const origin = 'https://wallet.example';
  async function api(op, data = {}) {
    const res = await app.fetch(
      new Request(origin + '/api', {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json' },
        body: JSON.stringify({ op, token: crypto.randomUUID(), ...data })
      }),
      env
    );
    assert.equal(res.status, 200);
    return res.json();
  }

  await api('view');
  const pass = 'StrongPass!123';
  const admin = await api('setup', { name: '관리자이', confirm: '관리자이', p: pass, repeat: pass, code: env.SETUP_KEY });
  await api('settings', { key: admin.key, name: '전도4부', unit: '별' });
  await api('preset', { key: admin.key, msg: '출석', n: 5 });
  const itemRes = await api('item', { key: admin.key, msg: '간식', n: 5 });
  const itemId = itemRes.items.find((x) => x.label === '간식').id;

  const add1 = await api('add', { key: admin.key, name: '김청년', pin: '0221' });
  const add2 = await api('add', { key: admin.key, name: '박청년', pin: '0514' });
  const id1 = add1.users.find((u) => u.name === '김청년').id;
  const id2 = add2.users.find((u) => u.name === '박청년').id;

  const s1 = await api('activate', { name: '김청년', pin: '0221', confirm: '김청년', p: '4829', repeat: '4829' });
  const s2 = await api('activate', { name: '박청년', pin: '0514', confirm: '박청년', p: '7391', repeat: '7391' });
  await api('role', { key: admin.key, id: id1, role: '조장' });

  await api('give', { key: admin.key, ids: [id1, id2], n: 20, msg: '선물' });
  await api('redeem', { key: s1.key, id: itemId, n: 5 });
  await api('redeem', { key: s2.key, id: itemId, n: 5 });
  assert.ok((await api('view', { key: s1.key, claimAwards: true })).batch);
  assert.ok((await api('view', { key: s2.key, claimAwards: true })).batch);

  // Non-admin rejection & admin target protection
  assert.ok((await api('clearUserLogs', { key: s1.key, id: id2 })).error);
  assert.ok((await api('deleteUser', { key: s1.key, id: id2 })).error);
  assert.ok((await api('clearAllLogs', { key: s1.key })).error);
  assert.ok((await api('clearUserLogs', { key: admin.key, id: 'admin' })).error);
  assert.ok((await api('deleteUser', { key: admin.key, id: 'admin' })).error);

  // clearUserLogs resets member 1 balance/logs/orders & award_receipts while keeping account, role, and member 2 intact
  const cleared1 = await api('clearUserLogs', { key: admin.key, id: id1 });
  assert.equal(cleared1.clearedUserLogs.name, '김청년');
  assert.equal(cleared1.clearedUserLogs.removedLogs, 1);
  assert.equal(cleared1.clearedUserLogs.removedOrders, 1);
  assert.equal(cleared1.users.find((u) => u.id === id1).bal, 0);
  assert.equal(cleared1.users.find((u) => u.id === id1).staff, '조장');
  assert.equal(cleared1.users.find((u) => u.id === id2).bal, 15);
  assert.ok(!cleared1.logs.some((l) => l.id === id1));
  assert.ok(cleared1.logs.some((l) => l.id === id2));
  assert.ok(!cleared1.orders.some((o) => o.user === id1));
  assert.ok(cleared1.orders.some((o) => o.user === id2));

  const m1Relogin = await api('login', { name: '김청년', p: '4829', role: 'member' });
  assert.ok(m1Relogin.key);
  await api('give', { key: admin.key, id: id1, n: 10, msg: '초기화 후 재지급' });
  const m1Award = await api('view', { key: m1Relogin.key, claimAwards: true });
  assert.equal(m1Award.bal, 10);
  assert.equal(m1Award.batch.amount, 10);

  // Lock out member 2, then deleteUser removes member 2, invalidates session, clears lockout, and frees name
  for (let i = 0; i < 5; i++) {
    assert.ok((await api('login', { name: '박청년', p: '0000', role: 'member' })).error);
  }
  const del2 = await api('deleteUser', { key: admin.key, id: id2 });
  assert.equal(del2.deletedUser.name, '박청년');
  assert.ok(!del2.users.some((u) => u.id === id2));
  assert.ok(!del2.logs.some((l) => l.id === id2));
  assert.ok(!del2.orders.some((o) => o.user === id2));
  assert.equal((await api('view', { key: s2.key })).login, true);

  const reAdd2 = await api('add', { key: admin.key, name: '박청년', pin: '0514' });
  assert.ok(reAdd2.users.some((u) => u.name === '박청년'));
  assert.equal((await api('login', { name: '박청년', p: '0514', role: 'member' })).verified, true);

  // clearAllLogs wipes logs, orders, audit and resets all balances + receipts while preserving accounts, roles & config
  const wipe = await api('clearAllLogs', { key: admin.key });
  assert.ok(wipe.clearedAllLogs);
  assert.deepEqual(wipe.logs, []);
  assert.deepEqual(wipe.orders, []);
  assert.deepEqual(wipe.audit, []);
  assert.equal(wipe.team, '전도4부');
  assert.equal(wipe.unit, '별');
  assert.ok(wipe.items.some((x) => x.label === '간식'));
  assert.ok(wipe.presets.some((x) => x.label === '출석'));
  assert.equal(wipe.users.find((u) => u.id === id1).bal, 0);
  assert.equal(wipe.users.find((u) => u.id === id1).staff, '조장');

  await api('give', { key: admin.key, id: id1, n: 7, msg: '전체삭제 후 지급' });
  const m1AfterWipe = await api('view', { key: m1Relogin.key, claimAwards: true });
  assert.equal(m1AfterWipe.bal, 7);
  assert.equal(m1AfterWipe.batch.amount, 7);
});

