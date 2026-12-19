import {DatabaseSync} from 'node:sqlite'
import {bingo} from './bingo.mjs'
import assert from 'node:assert/strict'

const db=new DatabaseSync(':memory:')
db.exec('CREATE TABLE wallet(k INTEGER,v TEXT)')
const end=Date.now()+1e6
db.prepare('insert into wallet values(1,?)').run(JSON.stringify({users:[{id:'admin'},{id:'u'},{id:'v'}],sid:{aa:{id:'admin',end},bb:{id:'u',end},cc:{id:'v',end}}}))
const DB={batch:a=>a.map(x=>x.run()),prepare:s=>{let st=db.prepare(s),p=[];return{bind(...a){p=a;return this},first:()=>st.get(...p),run:()=>st.run(...p),all:()=>({results:st.all(...p)})}}}
const origin='https://talent-wallet-db.search-trends.workers.dev'
async function call(key,op,i=4,code,extra={}){return (await bingo(new Request(origin+'/bingo',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({key,op,i,code,...extra})}),{DB})).json()}
assert((await call('','view')).login)
assert((await call('bb','issue')).error)
assert.deepEqual((await call('bb','check')).marks,[])
assert.deepEqual((await call('bb','check',0)).marks,[0])
const img=(await call('aa','issue')).active[0].img
const code=db.prepare('select token from bingo26_gate where m=4').get().token
assert(img.startsWith('<svg'))
for(let j=0;j<2;j++)assert.equal((await call('bb','stamp',4,code)).total.n,2)
assert.equal((await call('bb','undo')).total.n,2)
await call('aa','issue')
assert((await call('bb','stamp',4,code)).error)
await call('aa','close')
assert.equal((await call('bb','view')).active.length,0)
console.log('PASS')

const photo='/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAAIAAgDAREAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAVAQEBAAAAAAAAAAAAAAAAAAAHCP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/ADkD03v/2Q=='
const request=(key,op,i,extra)=>call(key,op,i,null,extra)
assert((await request('bb','upload',0,{photo})).error)
assert((await request('bb','upload',8,{photo:'bad'})).error)
assert.equal((await request('bb','upload',8,{photo})).total.n,3)
const {id}= (await call('cc','gallery')).items[0]
assert.equal((await request('cc','image',8,{id})).jpeg,photo)
assert((await request('','image',8,{id})).login)
assert((await request('cc','upload',8,{photo,id})).error)
assert((await request('cc','remove',8,{id})).error)
const next=(await request('bb','upload',8,{photo,id})).photos[0].id
assert.notEqual(next,id)
assert((await request('bb','image',8,{id})).error)
assert.equal((await request('bb','remove',8,{id:next})).total.n,2)
const both=await request('bb','upload',4,{photo})
assert.equal(both.total.n,2)
assert.equal((await request('aa','remove',4,{id:both.photos[0].id})).total.n,2)
assert.equal((await call('cc','gallery')).items.length,0)
console.log('Photo permissions and stamps PASS')
