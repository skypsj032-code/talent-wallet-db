import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import app from '../worker/app.js'

test('meeting payouts prevent duplicate awards while preserving regular payouts and reversals',async()=>{
 const db=new DatabaseSync(':memory:')
 const DB={prepare(sql){let args=[];return {bind(...a){args=a;return this},first(){return db.prepare(sql).get(...args)},run(){return {meta:db.prepare(sql).run(...args)}}}}}
 const origin='https://wallet.example',env={DB,SETUP_KEY:'setup-key-'+crypto.randomUUID()}
 async function api(op,data={}){
  const response=await app.fetch(new Request(origin+'/api',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({op,token:crypto.randomUUID(),...data})}),env)
  assert.equal(response.status,200)
  return response.json()
 }
 await api('view')
 const admin=await api('setup',{name:'관리자김',confirm:'관리자김',p:'StrongPass!123',repeat:'StrongPass!123',code:env.SETUP_KEY})
 assert.ok(admin.key)
 const a=await api('add',{key:admin.key,name:'김하나',pin:'0221'})
 const b=await api('add',{key:admin.key,name:'김두리',pin:'0301'})
 const c=await api('add',{key:admin.key,name:'김세나',pin:'0401'})
 const id1=a.users.find(x=>x.name==='김하나').id,id2=b.users.find(x=>x.name==='김두리').id,id3=c.users.find(x=>x.name==='김세나').id
 const member=await api('activate',{name:'김하나',pin:'0221',confirm:'김하나',p:'4829',repeat:'4829'})
 assert.ok(member.key)
 const meeting={date:'2026-12-27',name:'오후 부모임'}
 assert.match((await api('meetingStatus',{key:member.key,meeting})).error,/권한/)
 assert.match((await api('give',{key:admin.key,ids:[id1],n:5,msg:'참여',meeting:{date:'2026-02-30',name:'부모임'}})).error,/날짜/)
 assert.match((await api('give',{key:admin.key,ids:[id1],n:5,msg:'참여',meeting:{date:'2026-12-27',name:' '}})).error,/모임명/)
 const first=await api('give',{key:admin.key,ids:[id1,id2],n:5,msg:'모임 참여',meeting})
 assert.equal(first.sent,2)
 assert.deepEqual(first.logs[0].meeting,meeting)
 const status=await api('meetingStatus',{key:admin.key,meeting:{date:meeting.date,name:'오후부모임'}})
 assert.deepEqual(new Set(status.paidIds),new Set([id1,id2]))
 const dup=await api('give',{key:admin.key,ids:[id2,id3],n:10,msg:'다른 사유',meeting:{date:meeting.date,name:' 오후  부모임 '}})
 assert.match(dup.error,/이미 지급/)
 assert.match(dup.error,/김두리/)
 const unchanged=await api('view',{key:admin.key})
 assert.equal(unchanged.users.find(x=>x.id===id3).bal,0,'partial batch must not be saved')
 assert.equal((await api('give',{key:admin.key,ids:[id3],n:5,msg:'모임 참여',meeting})).sent,1)
 assert.equal((await api('give',{key:admin.key,ids:[id1],n:5,msg:'모임 참여',meeting:{date:meeting.date,name:'오전 부모임'}})).sent,1)
 assert.equal((await api('give',{key:admin.key,ids:[id1],n:5,msg:'모임 참여',meeting:{date:'2027-01-03',name:meeting.name}})).sent,1)
 assert.equal((await api('give',{key:admin.key,ids:[id1],n:2,msg:'일반 선물'})).sent,1)
 const current=await api('view',{key:admin.key})
 const ref=current.logs.find(x=>x.id===id2&&x.meeting?.name===meeting.name).ref
 assert.ok((await api('void',{key:admin.key,id:ref,msg:'지급 정정'})).logs)
 const afterVoid=await api('meetingStatus',{key:admin.key,meeting})
 assert.ok(!afterVoid.paidIds.includes(id2))
 assert.equal((await api('give',{key:admin.key,ids:[id2],n:5,msg:'다시 지급',meeting})).sent,1)
 assert.ok((await api('role',{key:admin.key,id:id1,role:'조장'})).users)
 assert.equal((await api('meetingStatus',{key:member.key,meeting})).paidIds.length,3)
 assert.match((await api('give',{key:member.key,ids:[id1],n:5,msg:'참여',meeting:{date:'2027-02-01',name:'모임'}})).error,/본인/)
 const simultaneous={date:'2027-02-02',name:'동시 모임'}
 const results=await Promise.all([
  api('give',{key:admin.key,ids:[id3],n:5,msg:'동시 지급',meeting:simultaneous}),
  api('give',{key:admin.key,ids:[id3],n:5,msg:'동시 지급',meeting:simultaneous})
 ])
 assert.equal(results.filter(x=>x.sent===1).length,1,'concurrent payout must have exactly one winner')
 assert.equal(results.filter(x=>x.error).length,1)
 const final=await api('view',{key:admin.key})
 assert.equal(final.logs.filter(x=>x.id===id3&&x.meeting?.date===simultaneous.date&&!x.voided).length,1)
})
