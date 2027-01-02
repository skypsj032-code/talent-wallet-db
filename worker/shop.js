// Shop posts live in their own D1 table so photos never inflate the wallet ledger.
export const MAX_IMAGE = 900000;
const MAX_REQUEST = 1100000;
const roles = new Set(['부장', '조장', '헬퍼']);
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (message, status = 400) => json({ error: message }, status);

export function imageType(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => bytes[i] === b)) return 'image/png';
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'image/webp';
  return '';
}

export async function limitedBody(request) {
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_REQUEST) throw new Error('size');
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader(), chunks = [];
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_REQUEST) { await reader.cancel(); throw new Error('size'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const output = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { output.set(chunk, offset); offset += chunk.byteLength; }
  return output;
}

function visibleAuthor(user, me) {
  return Boolean(user && (me.id === 'admin' || !user.adminOnly || user.id === me.id));
}

export async function shop(request, { DB }) {
  const url = new URL(request.url), method = request.method;
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
  if (!token) return fail('로그인 후 상점을 이용해 주세요.', 401);
  const wallet = await DB.prepare('select v from wallet where k=1').first();
  if (!wallet) return fail('로그인 후 상점을 이용해 주세요.', 401);
  const d = JSON.parse(wallet.v), session = d.sid?.[token];
  const me = session?.end > Date.now() && d.users.find(u => u.id === session.id);
  if (!me) return fail('다시 로그인해 주세요.', 401);
  const admin = me.id === 'admin', staff = admin || roles.has(me.staff);
  if (!['GET', 'POST', 'DELETE'].includes(method)) return fail('지원하지 않는 요청이에요.', 405);
  if (method !== 'GET' && request.headers.get('origin') !== url.origin) return fail('요청을 확인해 주세요.', 403);

  await DB.prepare('create table if not exists shop_posts (id text primary key, author_id text not null, title text not null, body text not null, created_at integer not null, image blob, image_type text)').run();
  const match = url.pathname.match(/^\/shop\/posts\/([a-f0-9-]{36})(\/image)?$/);

  if (url.pathname === '/shop/posts' && method === 'GET') {
    const rows = await DB.prepare('select id, author_id, title, body, created_at, image_type from shop_posts order by created_at desc, id desc limit 100').all();
    const posts = rows.results.flatMap(row => {
      const author = d.users.find(u => u.id === row.author_id);
      if (!admin && !visibleAuthor(author, me)) return [];
      return [{ id: row.id, title: row.title, body: row.body, createdAt: row.created_at,
        author: author?.id === 'admin' ? '관리자' : author?.name || '알 수 없는 작성자', hasImage: Boolean(row.image_type),
        canDelete: admin || row.author_id === me.id }];
    });
    return json({ posts, canPost: staff });
  }

  if (match && match[2] && method === 'GET') {
    const post = await DB.prepare('select author_id, image, image_type from shop_posts where id=?').bind(match[1]).first();
    const author = post && d.users.find(u => u.id === post.author_id);
    if (!post || !post.image || (!admin && !visibleAuthor(author, me))) return fail('사진을 찾을 수 없어요.', 404);
    return new Response(new Uint8Array(post.image), { headers: { 'Content-Type': post.image_type, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
  }

  if (url.pathname === '/shop/posts' && method === 'POST') {
    if (!staff) return fail('직분자만 글을 올릴 수 있어요.', 403);
    if (!/^multipart\/form-data\s*;/i.test(request.headers.get('content-type') || '')) return fail('글 내용을 확인해 주세요.');
    let form;
    try {
      const bytes = await limitedBody(request);
      form = await new Request(url, { method: 'POST', headers: { 'content-type': request.headers.get('content-type') }, body: bytes }).formData();
    } catch { return fail('사진이 너무 크거나 파일을 읽을 수 없어요.'); }
    const title = form.get('title'), body = form.get('body'), photo = form.get('photo');
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 60 || typeof body !== 'string' || !body.trim() || body.trim().length > 2000) return fail('제목과 내용을 확인해 주세요.');
    let bytes = null, mime = null;
    if (photo && typeof photo === 'object' && photo.size) {
      if (photo.size > MAX_IMAGE) return fail('사진을 더 작게 줄여 주세요.');
      bytes = new Uint8Array(await photo.arrayBuffer());
      mime = imageType(bytes);
      if (!mime) return fail('JPG, PNG 또는 WebP 사진을 올려 주세요.');
    } else if (photo && typeof photo !== 'object') return fail('사진 파일을 확인해 주세요.');
    const id = crypto.randomUUID();
    await DB.prepare('insert into shop_posts (id,author_id,title,body,created_at,image,image_type) values (?,?,?,?,?,?,?)')
      .bind(id, me.id, title.trim(), body.trim(), Date.now(), bytes ? bytes.buffer : null, mime).run();
    return json({ id });
  }

  if (match && !match[2] && method === 'DELETE') {
    const post = await DB.prepare('select author_id from shop_posts where id=?').bind(match[1]).first();
    if (!post || (!admin && post.author_id !== me.id)) return fail('삭제할 수 없는 글이에요.', 403);
    await DB.prepare('delete from shop_posts where id=?').bind(match[1]).run();
    return json({ deleted: true });
  }
  return fail('찾을 수 없는 요청이에요.', 404);
}
