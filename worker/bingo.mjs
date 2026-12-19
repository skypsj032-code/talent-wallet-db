import QR from './bingo-qr.mjs'
const missions=[
 ['📖','은혜 나눔','예수님의 성탄 말씀(누가복음 2:1–14)을 묵상하고 받은 은혜를 나눔 톡방에 올려 주세요. 글 내용은 여기 저장하지 않아요.'],
 ['🙏','함께 기도','부서원 한 사람을 위해 기도해요.'],
 ['💌','감사 세 가지','구원의 은혜에 감사한 일 세 가지를 적어 봐요.'],
 ['🎵','성탄 찬양','성탄 찬양 한 곡을 가사를 생각하며 불러요.'],
 ['🎼','칸타타 참석','성탄절 전교인 찬양 칸타타에 참석하고 사진을 올리거나 현장 QR을 찍어 주세요.'],
 ['🧣','안부 전하기','오랜만에 만나는 부서원에게 먼저 안부를 전해요.'],
 ['🕯️','말씀 읽기','마태복음 1:18–25을 읽고 임마누엘의 의미를 생각해 봐요.'],
 ['🎁','성탄 초청','주변 한 사람에게 성탄예배를 소개해요.'],
 ['⛪','감사예배 참석','성탄감사예배에 참석하고 사진이나 현장 QR으로 인증해요.']
]
export function svg(value){
 const qr=new QR(0,0);qr.addData(value);qr.make()
 let path=''
 qr.modules.forEach((row,y)=>row.forEach((v,x)=>{if(v)path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'}))
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(qr.modules.length+8)+' '+(qr.modules.length+8)+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="'+path+'"/></svg>'
}
export async function bingo(r,{DB}){
 const url=new URL(r.url),headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'}
 if(r.method==='GET')return new Response(page,{headers:{...headers,'Content-Type':'text/html;charset=utf-8'}})
 const reply=data=>Response.json(data,{headers})
 if(r.method!=='POST'||r.headers.get('origin')!==url.origin||r.headers.get('content-type')!=='application/json')return new Response('',{status:403})
 if(Number(r.headers.get('content-length'))>600000)return reply({error:'사진이 너무 커요.'})
 const {key,op,i,code,photo,id}=await r.json()
 const q=(s,...a)=>a.length?DB.prepare(s).bind(...a):DB.prepare(s)
 const d=JSON.parse((await q('SELECT v FROM wallet WHERE k=1').first()).v)
 const session=typeof key==='string'&&d.sid[key]
 const me=session?.end>Date.now()&&d.users.find(u=>u.id===session.id)
 if(!me)return reply({login:true})
 const admin=me.id==='admin'
 await DB.batch([
 q('CREATE TABLE IF NOT EXISTS bingo26_marks(uid TEXT, m INTEGER, at INTEGER, PRIMARY KEY(uid,m))'),
 q('CREATE TABLE IF NOT EXISTS bingo26_photos(uid TEXT,m INTEGER,id TEXT UNIQUE,at INTEGER,jpeg TEXT,PRIMARY KEY(uid,m))'),
 q('CREATE TABLE IF NOT EXISTS bingo26_gate(m INTEGER PRIMARY KEY,token TEXT UNIQUE,until INTEGER)')])
 await q('INSERT OR IGNORE INTO bingo26_gate VALUES(4,NULL,0),(8,NULL,0)').run()
 const now=Date.now()
 const attendance=[4,8].includes(i)
 if(op==='gallery'){
 const rows=(await q('SELECT uid,m,id,at FROM bingo26_photos ORDER BY at DESC').all()).results
 return reply({items:rows.map(x=>({id:x.id,i:x.m,at:x.at,mine:x.uid===String(me.id),name:d.users.find(u=>String(u.id)===x.uid)?.name||'참여자'}))})
 }
 if(op==='image'){
 const row=typeof id==='string'&&await q('SELECT jpeg FROM bingo26_photos WHERE id=?',id).first()
 return row?reply(row):reply({error:'사진이 교체되거나 삭제됐어요.'})
 }
 if(op==='upload'){
 if(admin||!attendance||typeof photo!=='string'||photo.length>550000||photo.length<128||!photo.startsWith('/9j/')||/[^A-Za-z0-9+/=]/.test(photo))return reply({error:'사진 형식을 확인해 주세요.'})
 let bytes
 try{bytes=atob(photo)}catch{}
 if(!bytes?.endsWith('\xff\xd9')||!bytes.includes('\xff\xda'))return reply({error:'JPEG 사진을 선택해 주세요.'})
 const next=crypto.randomUUID()
 const result=id?await q('UPDATE bingo26_photos SET jpeg=?,at=?,id=? WHERE uid=? AND m=? AND id=?',photo,now,next,me.id,i,id).run():
 await q('INSERT OR IGNORE INTO bingo26_photos VALUES(?,?,?,?,?)',me.id,i,next,now,photo).run()
 if((result.meta?.changes??result.changes)===0)return reply({error:'사진이 변경됐어요. 사진첩을 다시 열어 주세요.'})
 }else if(op==='remove'){
 if(typeof id!=='string')return reply({error:'사진을 선택해 주세요.'})
 const result=await q('DELETE FROM bingo26_photos WHERE id=? AND (uid=? OR ?=1)',id,me.id,admin?1:0).run()
 if((result.meta?.changes??result.changes)===0)return reply({error:'삭제할 수 없어요.'})
 }else if(op==='self'){
 if(!admin||!Number.isInteger(i)||attendance)return reply({error:'변경할 수 없어요.'})
 await q('DELETE FROM bingo26_gate WHERE m=?',i).run()
 }else if(op==='issue'||op==='close'){
 if(!admin||!missions[i]||!Number.isInteger(i))return reply({error:'관리자만 발급할 수 있어요.'})
 await q('INSERT OR REPLACE INTO bingo26_gate VALUES(?,?,?)',i,op==='issue'?crypto.randomUUID():null,op==='issue'?now+600000:0).run()
 }else if(op==='stamp'){
 if(admin||typeof code!=='string')return reply({error:'참여자 계정으로 찍어 주세요.'})
 await q('INSERT OR IGNORE INTO bingo26_marks SELECT ?,m,? FROM bingo26_gate WHERE token=? AND until>?',me.id,now,code,now).run()
 if(!await q('SELECT m FROM bingo26_gate WHERE token=? AND until>?',code,now).first())return reply({error:'만료되었거나 잘못된 QR이에요. 현장에서 다시 찍어 주세요.'})
 }else if(op==='check'||op==='undo'){
 if(admin||!Number.isInteger(i)||!missions[i])return reply({error:'참여자와 미션을 확인해 주세요.'})
 const guard=' WHERE NOT EXISTS(SELECT 1 FROM bingo26_gate WHERE m=?)'
 if(op==='check')await q('INSERT OR IGNORE INTO bingo26_marks SELECT ?,?,?'+guard,me.id,i,now,i).run()
 else await q('DELETE FROM bingo26_marks'+guard+' AND uid=? AND m=?',i,me.id,i).run()
 }
 const gates=(await q('SELECT * FROM bingo26_gate').all()).results
 const allMarks='(SELECT uid,m FROM bingo26_marks UNION SELECT uid,m FROM bingo26_photos)'
 const photos=(await q('SELECT m,id FROM bingo26_photos WHERE uid=?',me.id).all()).results
 const marks=(await q('SELECT m FROM '+allMarks+' WHERE uid=?',me.id).all()).results.map(x=>x.m)
 const total=await q('SELECT COUNT(*) n,COUNT(DISTINCT uid) people FROM '+allMarks).first()
 return reply({admin,photos,name:me.name,marks,total,qr:gates.map(x=>x.m),active:admin?gates.filter(x=>x.until>now).map(x=>({i:x.m,until:x.until,img:svg(url.origin+'/bingo#'+x.token)})):[]})
}
const page=String.raw`<!doctype html><html lang=ko><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>성탄 미션 빙고</title>
<style>
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at top,#156044,#03291e 80%);color:#fff2cd;font:16px/1.55 system-ui;min-height:100vh;text-align:center}main{width:min(94%,560px);margin:auto;padding:22px 0}h1{font:bold clamp(30px,9vw,46px) serif;margin:8px;text-shadow:0 3px #082419}small{background:#912220;border-block:1px solid #efbe68;padding:4px 24px}h3{margin:18px 0 12px}section{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}button,dialog{background:linear-gradient(145deg,#fffcef,#f6deaf);border:2px solid #edbd65;border-radius:16px;color:#103424;padding:10px;font:bold 16px system-ui;cursor:pointer}section button{position:relative;aspect-ratio:1.05;padding:3px;font-size:clamp(13px,3.8vw,20px);box-shadow:0 4px #926332}b{display:block;font-size:clamp(26px,9vw,46px)}em{position:absolute;left:3px;top:4px;background:#074f3b;color:white;font:12px system-ui;border-radius:5px;padding:2px}.done:after{content:'✓';position:absolute;right:2px;top:2px;color:#aa211c;border:3px solid;border-radius:50%;font-size:22px;line-height:26px;width:26px;background:#fff4da;animation:stamp .35s}.win{background:#ffcb65}dialog{width:min(92%,430px);cursor:auto;font:17px/1.6 system-ui;word-break:keep-all}dialog::backdrop{background:#001c18bb}dialog button{background:#164631;color:white;margin:4px}svg{width:100%;max-width:320px;display:block;margin:auto}a{color:inherit}footer{margin:20px 0}#notice{color:#ffdf87}@media(prefers-reduced-motion:no-preference){@keyframes stamp{from{transform:scale(2) rotate(-35deg)}}}
article img{width:100%;max-height:42vh;object-fit:contain;border-radius:10px}article input{max-width:100%}article label{display:block;font-size:14px;margin:12px 0}article button{max-width:100%}dialog{max-height:90dvh;overflow:auto}</style><main>✦　🎄　✦<h1>성탄 미션 빙고</h1><small>전도4부 · 12.20 – 12.25</small><p id=notice role=status></p><h3></h3><section></section><footer></footer><button onclick="gallery()">📷 우리 부서 사진첩</button><p></p><a href="/">달란트 지갑</a></main><dialog><article></article><button onclick="this.parentNode.close()">닫기</button></dialog>
<script>
const tasks=${JSON.stringify(missions)},$=s=>document.querySelector(s),box=$('dialog')
let state,busy=false
function pop(html){$('article').innerHTML=html;box.showModal()}
async function read(op,id){
 const d=await (await fetch('/bingo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,id,key:sessionStorage.talentKey})})).json()
 if(d.login){location.reload();throw Error()}
 if(d.error)throw Error(d.error)
 return d
}
function button(label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;$('article').append(b)
}
async function gallery(){
 pop('<h2>우리 부서 사진첩</h2><p>로그인한 부서원에게 공개돼요.</p>')
 const root=$('article').firstChild
 try{
 const {items}=await read('gallery')
 if(root!==$('article').firstChild)return
 if(!items.length)$('article').append('아직 올라온 사진이 없어요.')
 for(const item of items)button(item.name+' · '+tasks[item.i][1]+' ›',()=>show(item))
 }catch{alert('사진첩을 다시 열어 주세요.')}
}
async function show(item){
 const {id,i,mine,name}=item
 pop('<h3></h3><img alt="참석 인증 사진"><p></p>')
 const img=$('article img')
 $('article h3').textContent=name+' · '+tasks[i][1]
 button('목록',gallery)
 if(mine)button('사진 교체',()=>edit(i,id))
 if(mine||state.admin)button('삭제',()=>{if(confirm('사진을 삭제할까요? 사진으로만 받은 도장은 취소돼요.'))run('remove',i,null,{id})})
 try{img.src='data:image/jpeg;base64,'+(await read('image',id)).jpeg}catch{alert('사진을 불러올 수 없어요.')}
}
function edit(i,id=state.photos.find(x=>x.m===i)?.id){
 pop('<h3>'+tasks[i][1]+'</h3><p>본인 또는 행사 안내판을 찍어 주세요. 다른 사람의 얼굴은 동의 없이 올리지 마세요.</p><input type=file accept="image/*"><img hidden alt="미리보기"><label><input type=checkbox> 이름과 사진을 로그인한 부서원 전체에 공개할게요.</label>')
 const input=$('article input'),preview=$('article img'),consent=$('article label input')
 let photo,version=0
 input.onchange=async()=>{
 const v=++version
 photo=null;preview.hidden=true;consent.checked=false
 if(!input.files.length)return
 const src=URL.createObjectURL(input.files[0])
 try{
 const image=new Image();image.src=src;await image.decode()
 if(v!==version)return
 const c=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(image.width,image.height))
 c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale))
 c.getContext('2d').drawImage(image,0,0,c.width,c.height)
 for(const quality of [.84,.68,.48,.32]){
 const data=c.toDataURL('image/jpeg',quality)
 if(data.length<550000){photo=data.split(',')[1];preview.src=data;preview.hidden=false;return}
 }
 throw Error()
 }catch{alert('이 사진을 처리하지 못했어요. 다른 사진을 골라 주세요.')}finally{URL.revokeObjectURL(src)}
 }
 button(id?'교체하기':'올리고 인증하기',()=>{
 if(!photo||!consent.checked)return alert('사진 미리보기와 공개 동의를 확인해 주세요.')
 run('upload',i,null,{photo,id})
 })
}

function detail(i){
 const [icon,title,desc]=tasks[i],qr=state.qr.includes(i),done=state.marks.includes(i),live=state.active.find(x=>x.i===i)
 const action=(op,label)=>'<button onclick="run(\''+op+'\','+i+')">'+label+'</button>'
 pop('<h2>'+icon+' '+title+'</h2><p>'+desc+'</p>'+(state.admin?
 (live?live.img+'<p>'+new Date(live.until).toLocaleTimeString('ko-KR')+'까지 유효</p>'+action('close','발급 중지'):'')+action('issue',live?'QR 교체':'현장 QR 발급 · 10분')+(![4,8].includes(i)&&qr?action('self','자율 인증으로 복원'):''):
 [4,8].includes(i)?(done?'<p>✓ 참석 인증 완료</p>':'<p>사진을 올리면 바로 인증돼요. QR은 휴대폰 카메라로 찍어 주세요.</p>')+'<button onclick="edit('+i+')">'+(state.photos.some(x=>x.m===i)?'내 사진 교체':'사진 올리기')+'</button><button onclick="gallery()">사진첩 보기</button>':
 qr?(done?'도장을 받았어요!':'휴대폰 기본 카메라로 현장 QR을 찍고 링크를 열어 주세요.') : done?action('undo','완료 취소'):action('check','실천했어요')))
}
function draw(){
 const {marks,admin,name,qr,total}=state
 const lines=['012','345','678','036','147','258','048','246'].filter(l=>[...l].every(n=>marks.includes(+n)))
 $('h3').textContent=admin?'관리자 · 미션을 눌러 QR 발급':name+' · '+marks.length+' / 9 완료　'+(lines.length?'🎉 '+lines.length+'빙고':'')
 $('section').innerHTML=tasks.map(([icon,title],i)=>'<button class="'+(marks.includes(i)?'done ':'')+(lines.join('').includes(i)?'win':'')+'" onclick="detail('+i+')">'+([4,8].includes(i)?'<em>사진·QR</em>':qr.includes(i)?'<em>QR</em>':'')+'<b>'+icon+'</b>'+title+'</button>').join('')
 $('footer').textContent='함께한 '+total.people+'명 · 총 '+total.n+'칸 완료'
}
async function run(op='view',i,code,extra={}){
 if(busy)return
 busy=true
 try{
 const d=await (await fetch('/bingo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,i,code,...extra,key:sessionStorage.talentKey})})).json()
 if(d.login){sessionStorage.removeItem('talentKey');location.replace('/?return=bingo');return}
 if(d.error){alert(d.error);if(code){sessionStorage.removeItem('stamp26');busy=false;return run()}return}
 if(code)sessionStorage.removeItem('stamp26')
 if(op!=='view'){box.close();$('#notice').textContent=code?'🎄 현장 도장을 확인했어요!':''}
 state=d;draw();if(op==='upload'||op==='remove'){$('#notice').textContent=op==='upload'?'사진을 저장하고 참석을 인증했어요.':'사진을 삭제했어요.';await gallery()}if(op==='issue')detail(i)
 }catch{if(box.open)alert('연결을 확인하고 다시 시도해 주세요.');$('#notice').innerHTML='연결을 확인해 주세요. <button onclick="location.reload()">다시 시도</button>'}finally{busy=false}
}
if(/^#[a-f0-9-]{36}$/.test(location.hash)){sessionStorage.stamp26=location.hash.slice(1);history.replaceState(null,'','/bingo')}
if(sessionStorage.stamp26)run('stamp',null,sessionStorage.stamp26);else run()
setInterval(()=>{if(state&&!document.hidden&&!box.open)run()},30000)
</script></html>`
