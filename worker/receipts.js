// Track only the number of credited entries. Never modify balances or the ledger.
export async function collect(db,account,logs,epoch=0){
 if(!logs.length)return null
 const read=()=>db.prepare('SELECT epoch,seen FROM award_receipts WHERE account=?').bind(account).first()
 let row
 try{row=await read()}catch(e){
  if(!String(e).includes('no such table'))throw e
  await db.prepare('CREATE TABLE IF NOT EXISTS award_receipts(account TEXT PRIMARY KEY,epoch INTEGER NOT NULL,seen INTEGER NOT NULL)').run()
  row=await read()
 }
 if(row&&row.epoch>epoch)return null
 const seen=row?.epoch===epoch?row.seen:0
 let count=logs.length-seen
 if(count<=0)return null
 const active=logs.slice(0,count).filter(x=>!x.voided);count=active.length
 const amount=active.reduce((sum,item)=>sum+item.n,0)
 // A simultaneous session may have claimed this batch while we were reading.
 const write=row?db.prepare('UPDATE award_receipts SET epoch=?,seen=? WHERE account=? AND epoch=? AND seen=?').bind(epoch,logs.length,account,row.epoch,row.seen)
 :db.prepare('INSERT OR IGNORE INTO award_receipts(account,epoch,seen) VALUES(?,?,?)').bind(account,epoch,logs.length)
 return (await write.run()).meta.changes&&count?{amount,count}:null
}
