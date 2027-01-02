export const actions=['give','void','reset','role','goal','preset','item','remove','redeem','fulfill','refund','boardPublic','hallToggle','staffGiving','memberVisibility','saveMission','deleteUser','clearUserLogs','clearAllLogs']
const defaults=[['주일예배 참석',5],['부모임 참석',5],['성경 읽기',3],['기도회 참석',5],['노방전도 참여',10],['새가족 초청',20],['특별 미션',10]].map(([label,n],i)=>({label,n,id:'p'+i}))
export const month=t=>new Date(t+32400000).toISOString().slice(0,7)
export const ref=(x,i,d)=>x.ref||'old-'+(d.logs.length-i)
const staff=['부장','조장','헬퍼']
export const canGive=u=>u.id==='admin'||staff.includes(u.staff)
export const maySeeMember=(u,viewer)=>!u.adminOnly||viewer?.id==='admin'||viewer?.id===u.id
export function missionList(d){
 const missions=Array.isArray(d.missions)?d.missions.map(x=>({...x,method:x.method||'proof'})):[]
 const prayer={id:'prayer',title:'기도 인증',description:'기도한 내용을 글이나 사진으로 나눠 주세요.',reward:0,frequency:'daily',enabled:false,method:'proof'}
 return missions.some(x=>x.id==='prayer')?missions:[prayer,...missions]
}
export function visibleData(d,viewer){
 const hidden=new Set(d.users.filter(u=>!maySeeMember(u,viewer)).map(u=>u.id))
 return {...d,users:d.users.filter(u=>!hidden.has(u.id)),logs:d.logs.filter(x=>!hidden.has(x.id))}
}
const validDay=x=>{let m=+x.slice(0,2),day=+x.slice(2);return m>=1&&m<=12&&day>0&&day<=new Date(Date.UTC(2000,m,0)).getUTCDate()}
export function stats(d,now=Date.now()){
 const current=month(now),totals=new Map(),months=new Map()
 let total=0
 for(const x of d.logs){
 if(x.voided)continue
 const k=month(x.t)
 if(k===current)total+=x.n
 totals.set(x.id,(totals.get(x.id)||0)+x.n)
 if(!months.has(k))months.set(k,new Map())
 const m=months.get(k);m.set(x.name,(m.get(x.name)||0)+x.n)
 }
 const hall=[...months].sort(([a],[b])=>b.localeCompare(a)).map(([date,m])=>{
 const score=Math.max(...m.values())
 return {date,score,names:[...m].filter(x=>x[1]===score).map(x=>x[0]),current:date===current}
 })
 return {goal:{date:current,total,target:d.goal?.target||0,label:d.goal?.label||''},hall,totals}
}
export function extras(d,me){
 const admin=me.id==='admin',s=stats(visibleData(d,me)),earned=s.totals.get(me.id)||0,showHall=Boolean(d.showHall)
 return {goal:s.goal,showHall,hall:showHall?s.hall:[],earned,title:earned>=300?'달란트 마스터':earned>=100?'충성':earned>=30?'열정':'새싹',
 staff:me.staff||'',canGive:canGive(me),staffGivingEnabled:d.staffGivingEnabled!==false,presets:d.presets??defaults,items:d.items||[],
 recoveryLast4:admin?'':(me.recovery?.last4||''),
 missions:missionList(d).filter(x=>admin||x.enabled),
 orders:(d.orders||[]).filter(x=>admin||x.user===me.id),audit:admin?(d.audit||[]).slice(0,30):[]}
}
export async function operate(d,me,input,hash){
 const {op,id,n,msg,ids,role,token,pin}=input,admin=me.id==='admin',now=Date.now()
 const str=(s,max=48)=>typeof s==='string'&&s.trim()&&s.length<=max
 const num=n=>Number.isInteger(n)&&n>0&&n<=99999
 const reject=error=>({error})
 const target=d.users.find(x=>x.id===id&&id!=='admin')
 const actor=admin?'관리자':me.name
 if(!admin&&op!=='redeem'&&!(op==='give'&&canGive(me)))return reject('이 작업을 할 권한이 없어요.')
 if(!str(token,64)||!/^[a-f0-9-]{36}$/.test(token))return reject('화면을 새로고침하고 다시 시도하세요.')
 if(d.logs.some(x=>x.token===token)||d.orders?.some(x=>x.token===token)||d.audit?.some(x=>x.token===token))return reject('이미 처리된 요청이에요. 내역을 확인하세요.')
 let note='',resetDone,deletedUser,clearedUserLogs
 if(op==='give'){
 if(!admin&&d.staffGivingEnabled===false)return reject('직분자의 달란트 지급이 잠시 중단되었어요.')
 const list=ids??[id]
 if(!Array.isArray(list)||!list.length||list.length>150||new Set(list).size!==list.length||!num(n)||typeof msg!=='string'||msg.length>120)return reject('받는 사람과 수량을 확인해 주세요.')
 const people=list.map(k=>d.users.find(u=>u.id===k&&k!=='admin'&&k!==me.id&&(admin||!u.adminOnly)))
 if(people.some(u=>!u))return reject('지급 대상이 올바르지 않아요. 본인에게는 지급할 수 없어요.')
 if(d.logs.some(x=>!x.voided&&now-x.t<5000&&x.n===n&&x.msg===msg&&list.includes(x.id)))return reject('5초 내 동일한 지급이 있어요. 내역을 확인하세요.')
 d.logs.unshift(...people.map(u=>{u.bal+=n;return {id:u.id,name:u.name,n,msg,t:now,actor,token,ref:crypto.randomUUID()}}))
 return {sent:people.length}
 }else if(op==='void'){
 const x=d.logs.find((x,i)=>ref(x,i,d)===id)
 if(!x||x.voided||!str(msg,120))return reject('취소할 지급과 사유를 확인하세요.')
 const u=d.users.find(u=>u.id===x.id)
 if(!u||u.bal<x.n)return reject('잔액이 부족해요. 미전달 교환 신청을 먼저 환불하세요.')
 u.bal-=x.n;x.voided={t:now,msg,actor};note=x.name+' 지급 취소 −'+x.n+' · '+msg
 }else if(op==='role'){
 if(!target||!['',...staff].includes(role)||role&&(!target.h||target.resetUntil))return reject('비밀번호 설정을 마친 계정에만 권한을 줄 수 있어요.')
 target.staff=role;note=target.name+' 권한 변경 · '+(role||'부서원')
 }else if(op==='reset'){
 if(!target)return reject('부서원을 선택하세요.')
 if(typeof pin==='string'&&pin.trim()){
  const cleanPin=pin.trim()
  if(!/^\d{4}$/.test(cleanPin)||!validDay(cleanPin))return reject('생일을 0221처럼 4자리 숫자로 입력해 주세요.')
  target.birthSalt=crypto.randomUUID();target.birthHash=await hash(cleanPin,target.birthSalt)
 }else if(!target.birthHash){
  return reject('기존 가입 계정은 생일 4자리를 함께 입력해 주세요.')
 }else{
  target.birthSalt=target.birthSalt||target.salt
 }
 delete target.h;delete target.resetUntil;delete target.staff
 if(target.recovery)target.recovery.devices=[]
 for(const k of Object.keys(d.sid))if(d.sid[k].id===id)delete d.sid[k]
 resetDone=target.name
 note=target.name+' 비밀번호 초기화 (생일 4자리로 재설정)'
 }else if(op==='goal'){
 if(!Number.isInteger(n)||n<0||n>9999999||typeof msg!=='string'||msg.length>60)return reject('월 목표와 보상을 확인하세요.')
 d.goal={target:n,label:msg};note='매월 공동 목표 '+n
 }else if(op==='item'||op==='preset'){
 if(!num(n)||!str(msg,32))return reject('이름과 수량을 확인하세요.')
 const arr=op==='item'?(d.items??=[]):(d.presets??=[...defaults])
 const i=arr.findIndex(x=>x.label===msg.trim())
 if(i<0&&arr.length>=40)return reject('최대 40개까지 등록할 수 있어요.')
 const cleanMsg=msg.trim()
 arr[i<0?arr.length:i]={id:crypto.randomUUID(),n,label:cleanMsg};note=(op==='item'?'상품 ':'지급 사유 ')+cleanMsg+' · '+n
 }else if(op==='remove'){
 const arr=input.kind==='item'?(d.items??=[]):(d.presets??=[...defaults])
 const i=arr.findIndex(x=>x.id===id);if(i<0)return reject('이미 변경됐어요.')
 note=arr.splice(i,1)[0].label+' 삭제'
 }else if(op==='redeem'){
 const x=d.items?.find(x=>x.id===id)
 if(admin||!x||me.bal<x.n||n!==x.n)return reject('상품 가격 또는 잔액을 확인하세요.')
 if(d.orders?.some(o=>o.user===me.id&&o.item===id&&now-o.t<5000))return reject('이미 신청했어요.')
 me.bal-=x.n
 ;(d.orders??=[]).unshift({id:crypto.randomUUID(),item:id,user:me.id,name:me.name,label:x.label,n:x.n,t:now,state:'신청',token})
 return {}
 }else if(op==='fulfill'||op==='refund'){
 const x=d.orders?.find(x=>x.id===id)
 if(!x||x.state!=='신청')return reject('이미 처리된 신청이에요.')
 if(op==='refund'){const u=d.users.find(u=>u.id===x.user);if(u)u.bal+=x.n}
 x.state=op==='refund'?'환불':'전달 완료';x.done=now;note=x.name+' · '+x.label+' '+x.state
 }else if(op==='boardPublic'){
 d.publicNames=Boolean(input.publicNames)
 note='현황판 익명 모드 '+(d.publicNames?'끄기 (실명 공개)':'켜기 (비로그인 익명)')
 }else if(op==='hallToggle'){
 d.showHall=Boolean(input.showHall)
 note='명예의 전당(월별 집계) '+(d.showHall?'켜기':'끄기')
 }else if(op==='staffGiving'){
 if(typeof input.enabled!=='boolean')return reject('지급 설정을 확인해 주세요.')
 d.staffGivingEnabled=input.enabled
 note='직분자 달란트 지급 '+(input.enabled?'허용':'일시 중단')
 }else if(op==='memberVisibility'){
 if(!target||typeof input.adminOnly!=='boolean')return reject('공개 설정을 확인해 주세요.')
 if(input.adminOnly)target.adminOnly=true;else delete target.adminOnly
 note=target.name+' 공개 설정 '+(input.adminOnly?'관리자와 본인만':'전체 공개')
 }else if(op==='saveMission'){
 const {title,description,reward,frequency,enabled}=input
 const all=missionList(d),existing=id?all.find(x=>x.id===id):null
 const method=input.method||existing?.method||'proof'
 if(!str(title,40)||typeof description!=='string'||description.length>200||!Number.isInteger(reward)||reward<0||reward>99999||!['daily','once'].includes(frequency)||!['proof','qr','both'].includes(method)||typeof enabled!=='boolean'||(enabled&&reward<1))return reject('미션 이름과 보상, 인증 횟수를 확인해 주세요.')
 if(id&&!existing)return reject('미션을 찾을 수 없어요.')
 if(!existing&&all.length>=30)return reject('미션은 최대 30개까지 만들 수 있어요.')
 const mission={id:existing?.id||crypto.randomUUID(),title:title.trim(),description:description.trim(),reward,frequency,enabled,method}
 d.missions=existing?all.map(x=>x.id===id?mission:x):[...all,mission]
 note='미션 '+mission.title+' · '+(enabled?'켜기':'숨김')+' · '+reward
 }else if(op==='deleteUser'){
 if(!target)return reject('삭제할 부서원을 선택하세요.')
 const removedLogs=d.logs.filter(x=>x.id===id).length
 d.logs=d.logs.filter(x=>x.id!==id)
 const removedOrders=d.orders?d.orders.filter(o=>o.user===id).length:0
 if(d.orders)d.orders=d.orders.filter(o=>o.user!==id)
 d.users=d.users.filter(u=>u.id!==id)
 for(const k of Object.keys(d.sid))if(d.sid[k].id===id)delete d.sid[k]
 deletedUser={id,name:target.name,removedLogs,removedOrders}
 note=target.name+' 부서원 삭제 (지급 '+removedLogs+'건 · 교환 '+removedOrders+'건 정리)'
 }else if(op==='clearUserLogs'){
 if(!target)return reject('기록을 삭제할 부서원을 선택하세요.')
 const removedLogs=d.logs.filter(x=>x.id===id).length
 d.logs=d.logs.filter(x=>x.id!==id)
 const removedOrders=d.orders?d.orders.filter(o=>o.user===id).length:0
 if(d.orders)d.orders=d.orders.filter(o=>o.user!==id)
 target.bal=0
 clearedUserLogs={id,name:target.name,removedLogs,removedOrders}
 note=target.name+' 기록 삭제 (지급 '+removedLogs+'건 · 교환 '+removedOrders+'건, 잔액 0 초기화)'
 }else if(op==='clearAllLogs'){
 const removedLogs=d.logs.length,removedOrders=(d.orders||[]).length,removedAudit=(d.audit||[]).length
 d.logs=[];d.orders=[];d.audit=[]
 for(const u of d.users)u.bal=0
 return {clearedAllLogs:{removedLogs,removedOrders,removedAudit}}
 }else return reject('지원하지 않는 작업이에요.')
 ;(d.audit??=[]).unshift({note,actor,t:now,token})
 return {resetDone,deletedUser,clearedUserLogs}
}
