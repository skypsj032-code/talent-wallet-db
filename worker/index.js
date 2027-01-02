import {operate,actions,extras,ref,maySeeMember} from './operations.js'
import {collect} from './receipts.js'
import {normalizePhone,recoveryDevice,newRecoveryDevice,deviceHash,deviceCookie,trustDevice} from './recovery.js'
const hash=async(p,s)=>{let e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(p),'PBKDF2',false,['deriveBits']);return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode(s),iterations:100000,hash:'SHA-256'},k,256))))}
export default {async fetch(r,{DB,SETUP_KEY}){
let cookieOut='',pendingCookie=''
let url=new URL(r.url),send=x=>Response.json(x,{headers:{'Cache-Control':'no-store',...(cookieOut?{'Set-Cookie':cookieOut}:{})}})
if(url.pathname!='/api')return new Response("Talent API",{headers:{'Content-Type':'text/html;charset=utf-8'}})
if(r.method!='POST'||r.headers.get('origin')!==url.origin||r.headers.get('content-type')!='application/json')return new Response('',{status:403})
const input=await r.json();let outcome={};let {claimAwards,op,id,p,name,msg,n,unit,key,code,role,confirm,repeat,pin,members}=input
if(typeof name==='string')name=name.trim();if(typeof confirm==='string')confirm=confirm.trim();if(typeof unit==='string')unit=unit.trim()
let q=s=>DB.prepare(s)
if(typeof op!=='string'||![...actions,'export','view','setup','login','verify','activate','logout','give','add','import','settings','recoveryEnroll','recoveryRemove','recover'].includes(op))return send({error:'잘못된 요청입니다.'})
const bucket=Math.floor(Date.now()/60000),bucket10=Math.floor(Date.now()/600000)
const ensureLimits=()=>q('create table if not exists limits(ip text primary key, minute integer, hits integer)').run()
const failKey=(t,isAdmin=false)=>isAdmin?'fail:admin':(String(t||'').trim()?'fail:m:'+String(t||'').trim():'')
const isLocked=async(t,isAdmin=false)=>{
 const k=failKey(t,isAdmin);if(!k)return false
 await ensureLimits()
 const r0=await q('select minute,hits from limits where ip=?').bind(k).first()
 return r0?.minute===bucket10&&r0?.hits>=5
}
const recordFail=async(t,isAdmin=false)=>{
 const k=failKey(t,isAdmin);if(!k)return
 await ensureLimits()
 await q('insert into limits values(?,?,1) on conflict(ip) do update set hits=case when minute=excluded.minute then hits+1 else 1 end,minute=excluded.minute').bind(k,bucket10).run()
}
const clearFail=async(t,isAdmin=false)=>{
 const k=failKey(t,isAdmin);if(!k)return
 await ensureLimits()
 await q('delete from limits where ip=?').bind(k).run()
}
if(['setup','login','verify','activate','recover','recoveryEnroll','recoveryRemove'].includes(op)){
const ip=r.headers.get('cf-connecting-ip')||'local'
await ensureLimits()
const rate=await q('insert into limits values(?,?,1) on conflict(ip) do update set hits=case when minute=excluded.minute then hits+1 else 1 end,minute=excluded.minute returning hits').bind(ip,bucket).first()
if(rate.hits>60)return send({error:'잠시 후 다시 시도해 주세요.'})
if(rate.hits===1){
 await q("delete from limits where ip not like 'fail:%' and minute < ?").bind(bucket-2).run()
 await q("delete from limits where ip like 'fail:%' and minute < ?").bind(bucket10-2).run()
}
}
let row
try{row=await q('select * from wallet where k=1').first()}
catch(e){if(!String(e).includes('no such table'))throw e
await q('create table if not exists wallet(k integer primary key,v text)').run()
row=await q('select * from wallet where k=1').first()}
let d=row?JSON.parse(row.v):{team:'우리 부서',unit:'달란트',users:[],logs:[],sid:{}}
let find=x=>d.users.find(u=>u.id===x),me=find(d.sid[key]?.end>Date.now()?d.sid[key].id:null),bad=error=>send({error})
const validDay=x=>{let m=+x.slice(0,2),day=+x.slice(2);return m>=1&&m<=12&&day>0&&day<=new Date(Date.UTC(2000,m,0)).getUTCDate()}
let issued
const real=x=>typeof x=='string'&&/^[가-힣a-zA-Z][가-힣a-zA-Z ·'-]{0,28}[가-힣a-zA-Z]$/.test(x)&&x!='관리자'&&x!=='admin'
const byName=x=>d.users.find(u=>u.id!=='admin'&&u.name===x)
const matchesBirth=async(u,pinVal)=>Boolean(u?.birthHash&&typeof pinVal==='string'&&(u.resetUntil?u.resetUntil>Date.now()&&/^\d{8}$/.test(pinVal):/^\d{4}$/.test(pinVal))&&await hash(pinVal,u.birthSalt||u.salt)===u.birthHash)
let valid=()=>typeof p=='string'&&p.length>=10&&p.length<=128
if(!d.users.length&&op!='setup')return send({setup:true})
const recoveryAttempt=async(kind,who)=>{
 const k='fail:recovery:'+kind+':'+who
 const attempt=await q('insert into limits values(?,?,1) on conflict(ip) do update set hits=case when minute=excluded.minute then hits+1 else 1 end,minute=excluded.minute returning hits').bind(k,bucket10).first()
 return {k,blocked:attempt.hits>5}
}
if(op==='recover'){
 const phone=normalizePhone(input.phone),device=recoveryDevice(r)
 const fail=()=>bad('등록한 번호와 이전에 로그인한 기기를 확인해 주세요. 이용할 수 없으면 관리자에게 문의해 주세요.')
 if(!real(name)||!/^010\d{8}$/.test(phone)||typeof p!=='string'||!/^\d{4}$/.test(p)||p!==repeat||!device)return fail()
 const attempt=await recoveryAttempt('reset',name)
 if(attempt.blocked)return bad('시도가 많아요. 10분 후 다시 시도해 주세요.')
 const u=byName(name),rec=u?.recovery,digest=await deviceHash(device),now=Date.now()
 const phoneMatches=await hash(phone,rec?.salt||'unknown-recovery-salt')===rec?.phoneHash
 if(!u?.h||!phoneMatches||!Array.isArray(rec?.devices)||!rec.devices.some(x=>x.hash===digest&&x.end>now))return fail()
 if(await matchesBirth(u,p))return bad('생일과 다른 숫자 4자리로 정해 주세요.')
 u.salt=crypto.randomUUID();u.h=await hash(p,u.salt);delete u.resetUntil
 for(const k of Object.keys(d.sid))if(d.sid[k].id===u.id)delete d.sid[k]
 rec.devices=[];trustDevice(rec,digest,now)
 ;(d.audit??=[]).unshift({note:u.name+' 본인 기기에서 비밀번호 재설정',actor:'본인',t:now,token:crypto.randomUUID()})
 const next=JSON.stringify(d)
 if(new TextEncoder().encode(next).length>1700000)return bad('저장 용량을 확인해 주세요.')
 const result=await q('update wallet set v=? where k=1 and v=?').bind(next,row.v).run()
 if(!result.meta.changes)return bad('다른 변경이 있어요. 다시 시도해 주세요.')
 try{await q('delete from limits where ip=?').bind(attempt.k).run()}catch{console.error('Recovery attempt cleanup pending')}
 cookieOut=deviceCookie(device)
 return send({recovered:true})
}
const isAdminLogin=op==='login'&&name==='admin'&&role==='admin'
const lockTarget=isAdminLogin?'admin':name
if(['login','verify','activate'].includes(op)&&await isLocked(lockTarget,isAdminLogin))return bad('비밀번호를 5회 틀렸어요. 10분 후 다시 시도하거나 관리자에게 초기화를 요청하세요.')
if(op=='setup'&&!row){id='admin';if(!real(name)||confirm!==name)return bad('실명과 실명 확인 칸을 확인해 주세요.')
if(repeat!==p)return bad('두 비밀번호가 달라요.')
if(!valid())return bad('새 비밀번호는 10~128자로 입력해 주세요.')
if(!SETUP_KEY||SETUP_KEY.length<20)return bad('Cloudflare에서 SETUP_KEY를 20자 이상으로 설정한 뒤 다시 배포해 주세요.')
if(code!==SETUP_KEY)return bad('관리자 설정 코드가 Cloudflare의 SETUP_KEY와 달라요.')
let salt=crypto.randomUUID();me={id,name,salt,h:await hash(p,salt),bal:0};d.users.push(me)}
else if(op=='verify'||op=='activate'){
me=byName(name)
if(!me||me.h||!(await matchesBirth(me,pin))){await recordFail(name);return bad('등록된 실명과 생일 4자리를 확인해 주세요.')}
if(op=='verify'){await clearFail(name);return send({verified:true})}
if(confirm!==name)return bad('실명을 다시 확인해 주세요.')
if(p!==repeat)return bad('두 비밀번호가 달라요.')
if(typeof p!=='string'||!/^\d{4}$/.test(p))return bad('간편 비밀번호는 숫자 4자리로 입력해 주세요.')
if(p===pin)return bad('생일과 다른 숫자 4자리를 입력해 주세요.')
me.birthSalt=me.birthSalt||me.salt;me.salt=crypto.randomUUID();me.h=await hash(p,me.salt);delete me.resetUntil;delete me.birthday;delete me.invite;delete me.until
await clearFail(name)
}
else if(op=='login'){
if(name==='admin'||role==='admin'){
 me=find('admin')
 if(name!=='admin'||role!=='admin'||!me?.h||typeof p!='string'||await hash(p,me.salt)!=me.h){await recordFail(isAdminLogin?'admin':name,isAdminLogin);return bad('관리자 아이디와 비밀번호를 확인해 주세요.')}
 await clearFail('admin',true)
}else{
 me=byName(name)
 if(me&&!me.h&&me.birthHash){
  if(await matchesBirth(me,p)){await clearFail(name);return send({verified:true})}
  await recordFail(name);return bad('등록된 실명과 생일 4자리를 확인해 주세요.')
 }
 if(!me?.h||typeof p!='string'||await hash(p,me.salt)!=me.h){await recordFail(name);return bad('아이디와 비밀번호(숫자 4자리)를 확인해 주세요.')}
 await clearFail(name)
}}
else if(!me)return send({login:true})
let admin=me.id=='admin'
if(['setup','login','activate'].includes(op)){
 key=crypto.randomUUID();for(let k in d.sid)if(d.sid[k].end<Date.now())delete d.sid[k];d.sid[key]={id:me.id,end:Date.now()+43200000}
 if(op==='login'&&!admin&&me.recovery?.phoneHash){
  const device=recoveryDevice(r)
  if(device){
   const digest=await deviceHash(device)
   if(me.recovery.devices?.some(x=>x.hash===digest)){
    trustDevice(me.recovery,digest,Date.now());pendingCookie=deviceCookie(device)
   }
  }
 }
}
else if(op=='logout')delete d.sid[key]
else if(op==='recoveryEnroll'||op==='recoveryRemove'){
 if(admin||!me.h)return bad('부서원 계정에서 설정해 주세요.')
 const attempt=await recoveryAttempt('settings',me.id)
 if(attempt.blocked)return bad('시도가 많아요. 10분 후 다시 시도해 주세요.')
 if(typeof p!=='string'||!/^\d{4}$/.test(p)||await hash(p,me.salt)!==me.h)return bad('현재 비밀번호를 확인해 주세요.')
 if(op==='recoveryRemove'){
  delete me.recovery
  outcome.recoveryRemoved=true
 }else{
  const phone=normalizePhone(input.phone),again=normalizePhone(input.phoneRepeat)
  if(!/^010\d{8}$/.test(phone)||phone!==again)return bad('휴대폰 번호 11자리를 두 번 똑같이 입력해 주세요.')
  const old=me.recovery,same=Boolean(old?.salt&&old?.phoneHash&&await hash(phone,old.salt)===old.phoneHash)
  const salt=same?old.salt:crypto.randomUUID(),device=recoveryDevice(r)||newRecoveryDevice()
  me.recovery=same?old:{salt,phoneHash:await hash(phone,salt),last4:phone.slice(-4),devices:[]}
  trustDevice(me.recovery,await deviceHash(device),Date.now());pendingCookie=deviceCookie(device)
  outcome.recoverySaved=true
 }
 await q('delete from limits where ip=?').bind(attempt.k).run()
}
else if(actions.includes(op)){outcome=await operate(d,me,input,hash);if(outcome.error)return bad(outcome.error)}
else if(op==='export'&&admin)return send({logs:d.logs,orders:d.orders||[],audit:d.audit||[],members:d.users.slice(1).map(u=>[u.name,u.bal,u.staff||'부서원'])})
else if(op!='view'){
if(!admin)return bad('관리자 전용입니다.')
if(op=='import'){
if(!Array.isArray(members)||!members.length||members.length>150)return bad('등록 파일을 확인해 주세요.')
let count=0
for(let m of members){
if(!real(m?.name)||!(/^[a-f0-9]{32}$/.test(m.salt))||!(/^[a-zA-Z0-9+/]{43}=$/.test(m.birthHash)))return bad('등록 파일 형식이 맞지 않아요.')
let u=byName(m.name)
if(u?.h){if(!u.birthHash){u.birthSalt=m.salt;u.birthHash=m.birthHash;count++}continue}
if(!u){u={name:m.name,id:crypto.randomUUID(),bal:0};d.users.push(u)}
delete u.invite;delete u.until;delete u.resetUntil;Object.assign(u,{salt:m.salt,birthSalt:m.salt,birthHash:m.birthHash});count++
}
issued=count
}
else if(op=='add'){
if(typeof pin!='string'||!/^\d{4}$/.test(pin)||!validDay(pin))return bad('생일을 0221처럼 입력해 주세요.')
if(!real(name))return bad('실명을 입력해 주세요.')
let u=byName(name)
if(u?.h||u?.birthHash)return bad('이미 등록된 실명입니다. 동명이인은 관리자에게 문의해 주세요.')
if(!u){u={id:crypto.randomUUID(),name,bal:0};d.users.push(u)}
delete u.invite;delete u.until;u.salt=crypto.randomUUID();u.birthSalt=u.salt;u.birthHash=await hash(pin,u.birthSalt)
}
else if(op=='settings'&&name?.trim()&&unit?.trim()&&name.length<=25&&unit.length<=10){d.team=name;d.unit=unit}
else return bad('입력 내용을 확인해 주세요.')}
if(op=='view'&& !me)return send({login:true})
if(op!='view'){
let v=JSON.stringify(d)
if(new TextEncoder().encode(v).length>1700000)return bad('저장 용량을 확인해 주세요.')
const update=row?q('update wallet set v=? where k=1 and v=?').bind(v,row.v):q('insert or ignore into wallet values(1,?)').bind(v)
const removingProofs=outcome.deletedUser||outcome.clearedUserLogs||outcome.clearedAllLogs
const proofTable=removingProofs?await q("select name from sqlite_master where type='table' and name='mission_proofs'").first():null
let res
if(proofTable){
 const uid=outcome.deletedUser?.id||outcome.clearedUserLogs?.id
 const cleanup=q('delete from mission_proofs where '+(uid?'uid=? and ':'')+'exists (select 1 from wallet where k=1 and v=?)')
 res=(await DB.batch([update,uid?cleanup.bind(uid,v):cleanup.bind(v)]))[0]
}else res=await update.run()
if(!res.meta.changes)return bad('다른 변경이 있어요. 다시 시도해 주세요.')
if(pendingCookie)cookieOut=pendingCookie}
const clearReceipt=async(acc,prefix=false)=>{try{await q(prefix?'delete from award_receipts where account like ?':'delete from award_receipts where account=?').bind(acc).run()}catch(e){if(!String(e).includes('no such table'))throw e}}
let cleanupWarning=false
const clearRelated=async(table,uid)=>{try{const stmt=q('delete from '+table+(uid?' where '+(table==='shop_posts'?'author_id':'uid')+'=?':''));await (uid?stmt.bind(uid):stmt).run()}catch(e){if(!String(e).includes('no such table')){cleanupWarning=true;console.error('Related record cleanup failed')}}}
if(outcome.resetDone)await clearFail(outcome.resetDone)
if(outcome.deletedUser){await clearFail(outcome.deletedUser.name);await clearReceipt('live:'+outcome.deletedUser.id);await clearRelated('shop_posts',outcome.deletedUser.id)}
if(outcome.clearedUserLogs)await clearReceipt('live:'+outcome.clearedUserLogs.id)
if(outcome.clearedAllLogs)await clearReceipt('live:%',true)
const history=d.logs.filter(x=>admin||x.id===me.id)
const hiddenNames=new Set(d.users.filter(u=>!maySeeMember(u,me)).map(u=>u.name))
let batch=null
if(!admin&&claimAwards===true&&['view','login','activate'].includes(op)){
 try{batch=await collect(DB,'live:'+me.id,history)}catch{console.error('Award receipt pending')}
}
const extra=extras(d,me)
const device=admin?'':recoveryDevice(r),digest=device?await deviceHash(device):''
const recoveryThisDevice=Boolean(digest&&Array.isArray(me.recovery?.devices)&&me.recovery.devices.some(x=>x.hash===digest&&x.end>Date.now()))
return send({...extra,...outcome,recoveryThisDevice,cleanupWarning:admin&&cleanupWarning?true:undefined,publicNames:admin?Boolean(d.publicNames):undefined,batch,issued,key,admin,team:d.team,unit:d.unit,name:me.name,bal:me.bal,users:d.users.slice(1).filter(u=>maySeeMember(u,me)&&(extra.canGive||u.bal>0)).map(({id,name,bal,staff,birthHash,adminOnly})=>({id:extra.canGive?id:'',name,bal,staff:extra.canGive?staff:undefined,hasBirth:admin?Boolean(birthHash):undefined,adminOnly:admin?Boolean(adminOnly):undefined})).sort((a,b)=>b.bal-a.bal),logs:history.slice(0,admin?history.length:100).map((x,i)=>({...x,actor:hiddenNames.has(x.actor)?'운영진':x.actor,voided:x.voided?{...x.voided,actor:hiddenNames.has(x.voided.actor)?'운영진':x.voided.actor}:undefined,ref:admin?ref(x,i,d):undefined,token:undefined}))})
}}
