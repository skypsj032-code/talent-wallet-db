import { missionList, maySeeMember } from './operations.js';
import { imageType, limitedBody, MAX_IMAGE } from './shop.js';
import QR from './bingo-qr.mjs';

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (message, status = 400) => json({ error: message }, status);
const dateKorea = (time) => new Date(time + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
const uuid = (value) => typeof value === 'string' && /^[a-f0-9-]{36}$/.test(value);

function qrSvg(value) {
  const qr = new QR(0, 0); qr.addData(value); qr.make();
  let path = '';
  qr.modules.forEach((row, y) => row.forEach((on, x) => { if (on) path += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z'; }));
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (qr.modules.length + 8) + ' ' + (qr.modules.length + 8) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="' + path + '"/></svg>';
}

async function walletFor(DB, token) {
  const row = await DB.prepare('select v from wallet where k=1').first();
  if (!row) return {};
  const data = JSON.parse(row.v), session = data.sid?.[token];
  const user = session?.end > Date.now() && data.users.find(x => x.id === session.id);
  return { row, data, user };
}

async function formData(request) {
  if (!/^multipart\/form-data\s*;/i.test(request.headers.get('content-type') || '')) throw new Error('format');
  const bytes = await limitedBody(request);
  return new Request(request.url, { method: 'POST', headers: { 'content-type': request.headers.get('content-type') }, body: bytes }).formData();
}

async function photoFrom(form) {
  const file = form.get('photo');
  if (!file || (typeof file === 'object' && !file.size)) return { bytes: null, mime: null };
  if (typeof file !== 'object' || file.size > MAX_IMAGE || typeof file.arrayBuffer !== 'function') throw new Error('photo');
  const bytes = new Uint8Array(await file.arrayBuffer()), mime = imageType(bytes);
  if (!mime) throw new Error('photo');
  return { bytes, mime };
}

export async function missions(request, { DB }) {
  const url = new URL(request.url), method = request.method;
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
  if (!token) return fail('로그인 후 인증할 수 있어요.', 401);
  let { row, data, user } = await walletFor(DB, token);
  if (!user) return fail('다시 로그인해 주세요.', 401);
  if (!['GET', 'POST', 'DELETE'].includes(method)) return fail('지원하지 않는 요청이에요.', 405);
  if (method !== 'GET' && request.headers.get('origin') !== url.origin) return fail('요청을 확인해 주세요.', 403);
  await DB.prepare("create table if not exists mission_proofs (id text primary key, uid text not null, mission_id text not null, period text not null, body text not null, kind text not null default 'proof', created_at integer not null, updated_at integer not null, image blob, image_type text, reward integer not null, log_ref text not null, request_id text not null unique, deleted integer not null default 0, guard integer not null check(guard=1), unique(uid,mission_id,period))").run();
  await DB.prepare('create table if not exists mission_gates (mission_id text primary key, token text not null, expires_at integer not null)').run();
  const admin = user.id === 'admin';
  const visibleMissions = () => missionList(data).filter(x => admin || x.enabled);
  const canSee = (proof) => {
    const owner = data.users.find(x => x.id === proof.uid);
    return Boolean(owner && maySeeMember(owner, user) && (admin || visibleMissions().some(x => x.id === proof.mission_id)));
  };
  const match = url.pathname.match(/^\/missions\/proofs\/([a-f0-9-]{36})(\/image)?$/);

  if (url.pathname === '/missions/qr' && method === 'POST') {
    if (!admin) return fail('관리자만 QR을 관리할 수 있어요.', 403);
    let input;
    try { input = JSON.parse(new TextDecoder().decode(await limitedBody(request))); } catch { return fail('QR 요청을 확인해 주세요.'); }
    const mission = missionList(data).find(x => x.id === input.missionId);
    if (!mission || !['issue', 'close'].includes(input.action)) return fail('미션을 확인해 주세요.');
    if (input.action === 'close') {
      await DB.prepare('delete from mission_gates where mission_id=?').bind(mission.id).run();
      return json({ closed: true });
    }
    if (!mission.enabled || !['qr', 'both'].includes(mission.method)) return fail('켜진 QR 미션에서 발급할 수 있어요.', 403);
    const gate = crypto.randomUUID(), expiresAt = Date.now() + 10 * 60 * 1000;
    await DB.prepare('insert into mission_gates (mission_id,token,expires_at) values (?,?,?) on conflict(mission_id) do update set token=excluded.token,expires_at=excluded.expires_at').bind(mission.id, gate, expiresAt).run();
    const link = url.origin + '/#missionQr=' + encodeURIComponent(mission.id) + '.' + gate;
    return json({ svg: qrSvg(link), expiresAt });
  }

  if (url.pathname === '/missions/proofs' && method === 'GET') {
    const [listed, mine] = await DB.batch([
      DB.prepare('select id,uid,mission_id,period,body,kind,created_at,updated_at,image_type,reward,log_ref,deleted from mission_proofs order by created_at desc,id desc limit 100'),
      DB.prepare('select mission_id,period from mission_proofs where uid=?').bind(user.id)
    ]);
    const proofs = listed.results.flatMap(proof => {
      if (proof.deleted || !canSee(proof)) return [];
      const owner = data.users.find(x => x.id === proof.uid), mission = missionList(data).find(x => x.id === proof.mission_id);
      return [{ id: proof.id, missionId: proof.mission_id, title: mission?.title || '미션 인증', author: owner.name,
        body: proof.body, kind: proof.kind, createdAt: proof.created_at, imageVersion: proof.updated_at, hasImage: Boolean(proof.image_type), reward: proof.reward,
        rewardVoided: Boolean(data.logs.find(x => x.ref === proof.log_ref)?.voided),
        mine: user.id === proof.uid, canDelete: admin || user.id === proof.uid }];
    });
    const allowed = new Set(visibleMissions().map(x => x.id));
    return json({ proofs, mine: mine.results.filter(x => allowed.has(x.mission_id)), today: dateKorea(Date.now()) });
  }

  if (match && match[2] && method === 'GET') {
    const proof = await DB.prepare('select uid,mission_id,image,image_type,deleted from mission_proofs where id=?').bind(match[1]).first();
    if (!proof || proof.deleted || !proof.image || !canSee(proof)) return fail('사진을 찾을 수 없어요.', 404);
    return new Response(new Uint8Array(proof.image), { headers: { 'Content-Type': proof.image_type, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
  }

  if (url.pathname === '/missions/claim' && method === 'POST') {
    if (admin) return fail('부서원 계정으로 인증해 주세요.', 403);
    let form, photo;
    try { form = await formData(request); photo = await photoFrom(form); }
    catch { return fail('사진 크기나 형식을 확인해 주세요.'); }
    const missionId = form.get('missionId'), text = form.get('body'), requestId = form.get('requestId'), kind = form.get('kind') || 'proof', code = form.get('code');
    if (typeof missionId !== 'string' || typeof text !== 'string' || text.length > 1000 || !['proof', 'qr'].includes(kind) || (kind === 'proof' && !text.trim() && !photo.bytes) || (kind === 'qr' && (!uuid(code) || text.trim() || photo.bytes)) || form.get('consent') !== 'yes' || !uuid(requestId)) return fail('인증 내용과 공개 동의를 확인해 주세요.');
    // A successful but timed-out request can be retried safely with the same key.
    const prior = await DB.prepare('select id,uid,mission_id,reward from mission_proofs where request_id=?').bind(requestId).first();
    if (prior) return prior.uid === user.id && prior.mission_id === missionId ? json({ id: prior.id, reward: prior.reward, already: true }) : fail('인증 요청을 확인해 주세요.', 409);
    ({ row, data, user } = await walletFor(DB, token));
    if (!user || user.id === 'admin') return fail('다시 로그인해 주세요.', 401);
    const mission = missionList(data).find(x => x.id === missionId && x.enabled);
    if (!mission || !Number.isInteger(mission.reward) || mission.reward < 1 || mission.reward > 99999 || (kind === 'qr' ? !['qr', 'both'].includes(mission.method) : !['proof', 'both'].includes(mission.method))) return fail('현재 인증할 수 없는 미션이에요.', 403);
    const now = Date.now(), day = dateKorea(now), period = mission.frequency === 'once' ? 'once' : day;
    const proofId = crypto.randomUUID(), logRef = crypto.randomUUID();
    user.bal += mission.reward;
    data.logs.unshift({ id: user.id, name: user.name, n: mission.reward, msg: mission.title, t: now, actor: '미션 인증', token: requestId, ref: logRef });
    const next = JSON.stringify(data);
    if (new TextEncoder().encode(next).length > 1700000) return fail('저장 용량을 확인해 주세요.');
    try {
      const qrCondition = kind === 'qr' ? ' and exists (select 1 from mission_gates where mission_id=? and token=? and expires_at>?)' : '';
      const walletUpdate = DB.prepare("update wallet set v=? where k=1 and v=? and not exists (select 1 from mission_proofs where uid=? and mission_id=? and (?='once' or period='once' or period=?))" + qrCondition);
      const params = [next, row.v, user.id, missionId, period, period];
      if (kind === 'qr') params.push(missionId, code, Date.now());
      const changes = await DB.batch([
        walletUpdate.bind(...params),
        DB.prepare('insert into mission_proofs (id,uid,mission_id,period,body,kind,created_at,updated_at,image,image_type,reward,log_ref,request_id,deleted,guard) values (?,?,?,?,?,?,?,?,?,?,?,?,?,0,(select case when exists (select 1 from wallet where k=1 and v=?) then 1 else 0 end))')
          .bind(proofId, user.id, missionId, period, text.trim(), kind, now, now, photo.bytes ? photo.bytes.buffer : null, photo.mime, mission.reward, logRef, requestId, next)
      ]);
      if (changes[0].meta?.changes !== 1 || changes[1].meta?.changes !== 1) throw new Error('transaction');
      return json({ id: proofId, reward: mission.reward });
    } catch {
      const retry = await DB.prepare('select id,uid,mission_id,reward from mission_proofs where request_id=?').bind(requestId).first();
      if (retry?.uid === user.id && retry.mission_id === missionId) return json({ id: retry.id, reward: retry.reward, already: true });
      const existing = await DB.prepare("select id from mission_proofs where uid=? and mission_id=? and (?='once' or period='once' or period=?) limit 1").bind(user.id, missionId, period, period).first();
      if (existing) return fail('이미 인증한 미션이에요.', 409);
      if (kind === 'qr') {
        const gate = await DB.prepare('select token,expires_at from mission_gates where mission_id=?').bind(missionId).first();
        if (!gate || gate.token !== code || gate.expires_at <= Date.now()) return fail('QR이 만료되었거나 종료됐어요. 새 QR을 요청해 주세요.', 409);
      }
      return fail('인증 결과를 확인하고 다시 시도해 주세요.', 409);
    }
  }

  if (match && !match[2] && method === 'POST') {
    const old = await DB.prepare('select uid,kind,image_type,deleted from mission_proofs where id=?').bind(match[1]).first();
    if (!old || old.deleted || old.kind === 'qr' || old.uid !== user.id) return fail('수정할 수 없는 인증이에요.', 403);
    let form, photo;
    try { form = await formData(request); photo = await photoFrom(form); }
    catch { return fail('사진 크기나 형식을 확인해 주세요.'); }
    const text = form.get('body'), removePhoto = form.get('removePhoto') === 'yes';
    if (typeof text !== 'string' || text.length > 1000 || form.get('consent') !== 'yes' || (!text.trim() && !photo.bytes && (!old.image_type || removePhoto))) return fail('인증 내용과 공개 동의를 확인해 주세요.');
    const replace = Boolean(photo.bytes || removePhoto);
    const changed = await DB.prepare('update mission_proofs set body=?,updated_at=max(updated_at+1,?),image=case when ?=1 then ? else image end,image_type=case when ?=1 then ? else image_type end where id=? and uid=? and deleted=0')
      .bind(text.trim(), Date.now(), replace ? 1 : 0, photo.bytes ? photo.bytes.buffer : null, replace ? 1 : 0, photo.mime, match[1], user.id).run();
    return changed.meta?.changes ? json({ updated: true }) : fail('인증 내용이 변경됐어요. 다시 확인해 주세요.', 409);
  }

  if (match && !match[2] && method === 'DELETE') {
    const proof = await DB.prepare('select uid,mission_id,deleted from mission_proofs where id=?').bind(match[1]).first();
    if (!proof || proof.deleted || (!admin && proof.uid !== user.id)) return fail('삭제할 수 없는 인증이에요.', 403);
    const out = await DB.prepare("update mission_proofs set body='',image=null,image_type=null,deleted=1 where id=? and deleted=0").bind(match[1]).run();
    return out.meta?.changes ? json({ deleted: true }) : fail('이미 삭제된 인증이에요.', 409);
  }
  return fail('찾을 수 없는 요청이에요.', 404);
}
