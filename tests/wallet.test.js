import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import app from '../worker/app.js'
test('owner bootstrap, invitation, sessions and award persistence',async()=>{
const db=new DatabaseSync(':memory:')
const DB={prepare(sql){let args=[];return {bind(...a){args=a;return this},first(){return db.prepare(sql).get(...args)},run(){return {meta:db.prepare(sql).run(...args)}}}}}
const origin='https://wallet.example',SETUP_KEY=crypto.randomUUID()
async function call(op,data={}){
const res=await app.fetch(new Request(origin+'/api',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({op,token:crypto.randomUUID(),...data})}),{DB,SETUP_KEY})
assert.equal(res.status,200)
return res.json()
}
const p=crypto.randomUUID(),name='테스트',pass={p,repeat:p},owner={name,confirm:name,...pass},pin4='4829',memberPass={p:pin4,repeat:pin4}
assert.ok((await call('view')).setup)
assert.ok((await call('setup',owner)).error)
const {key}=await call('setup',{...owner,code:SETUP_KEY})
assert.ok(key)
const member='김예시',pin='0221'
const invitation=await call('add',{key,name:member,pin})
const id=invitation.users[0].id
const info={name:member,pin,code:invitation.issued}
assert.ok((await call('verify',{...info,pin:'1111'})).error)
assert.ok((await call('verify',info)).verified)
assert.ok((await call('activate',{...info,confirm:member,p,repeat:'wrong'})).error)
const session=await call('activate',{...info,confirm:member,...memberPass})
assert.ok(session.key)
assert.ok((await call('verify',info)).error)
const gift={id,n:5,msg:'테스트'}
assert.ok((await call('give',{key:session.key,...gift})).error)
await call('give',{key,...gift})
const second=await call('login',{name:member,p:pin4,role:'member'})
assert.equal(second.bal,5)
assert.equal(second.logs.length,1)
await call('logout',{key:second.key})
assert.ok((await call('view',{key:second.key})).login)
assert.equal((await call('view',{key:session.key})).bal,5)
})