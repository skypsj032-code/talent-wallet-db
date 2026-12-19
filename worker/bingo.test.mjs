import {DatabaseSync} from 'node:sqlite'
import {bingo} from './bingo.mjs'
import assert from 'node:assert/strict'

const db=new DatabaseSync(':memory:')
db.exec('CREATE TABLE wallet(k INTEGER,v TEXT)')
const end=Date.now()+1e6
db.prepare('insert into wallet values(1,?)').run(JSON.stringify({users:[{id:'admin'},{id:'u'}],sid:{aa:{id:'admin',end},bb:{id:'u',end}}}))
const DB={batch:a=>a.map(x=>x.run()),prepare:s=>{let st=db.prepare(s),p=[];return{bind(...a){p=a;return this},first:()=>st.get(...p),run:()=>st.run(...p),all:()=>({results:st.all(...p)})}}}
const origin='https://talent-wallet-db.search-trends.workers.dev'
async function call(key,op,i=4,code){return (await bingo(new Request(origin+'/bingo',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({key,op,i,code})}),{DB})).json()}
assert((await call('','view')).login)
assert((await call('bb','issue')).error)
assert.deepEqual((await call('bb','check')).marks,[])
assert.deepEqual((await call('bb','check',0)).marks,[0])
const img=(await call('aa','issue')).active[0].img
const code=db.prepare('select token from bingo26_gate').get().token
assert(img.startsWith('<svg'))
for(let j=0;j<2;j++)assert.equal((await call('bb','stamp',4,code)).total.n,2)
assert.equal((await call('bb','undo')).total.n,2)
await call('aa','issue')
assert((await call('bb','stamp',4,code)).error)
await call('aa','close')
assert.equal((await call('bb','view')).active.length,0)
console.log('PASS')
