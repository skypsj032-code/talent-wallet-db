export const effects=`<style>
#awardFX{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;isolation:isolate;overflow:hidden;pointer-events:none;font-family:system-ui,sans-serif;letter-spacing:-.035em}
#awardFX .veil{position:absolute;inset:0;background:radial-gradient(ellipse at center,#132452a3,#040d27e8);backdrop-filter:blur(4px)}
#awardFX .burst{position:absolute;width:125vmax;aspect-ratio:1;background:repeating-conic-gradient(#ffdf952e 0deg,transparent 8deg 18deg);mask-image:radial-gradient(#000,transparent 58%)}
#awardFX .medal{display:grid;place-items:center;border-radius:50%;background:linear-gradient(140deg,#fff6bb 10%,#e69b18 40%,#fff4b1 65%,#bb6610);box-shadow:inset 0 0 0 1px #fff8c8,0 .06em 0 #b9650c,0 .1em .24em #c6721760;width:1em;height:1em}
#awardFX .medal:before{content:'✦';display:grid;place-items:center;width:77%;height:77%;border-radius:50%;border:.035em solid #bf760c;background:linear-gradient(145deg,#ffa61a,#ffdf60 55%,#ffad24);font:700 .61em/1 Georgia;color:#fff9cb;text-shadow:0 .045em 0 #bb7012,0 0 .08em white}
#awardFX .seal{font-size:clamp(84px,14vh,138px);margin:-.55em auto 20px;filter:drop-shadow(0 0 22px #ffc64e87)}
#awardFX .ticket{position:relative;z-index:2;text-align:center;width:min(88vw,412px);padding:0 22px 30px;margin-top:42px;color:#fff;border:1px solid #ffe4a5b5;border-radius:30px;background:radial-gradient(ellipse at top,#565071,transparent 62%),linear-gradient(155deg,#233965,#0b1737);box-shadow:0 28px 92px #020b23aa,inset 0 0 22px #ffecaf12;overflow-wrap:anywhere}
#awardFX .title{font-size:clamp(17px,4.6vw,22px);font-weight:650}
#awardFX .sum{font-size:clamp(35px,9vw,56px);font-weight:900;color:#ffe599;line-height:1.2;letter-spacing:-.04em;margin:10px 0;text-shadow:0 0 26px #ffbd5055}
#awardFX .caption{color:#e0e9ff;font-size:16px;line-height:1.5;max-height:24vh;overflow:auto;white-space:pre-line}
#awardFX .part{position:absolute;pointer-events:none;will-change:transform,opacity}
#awardFX .dismiss{position:absolute;top:10px;right:12px;padding:0;width:38px;height:38px;font:24px/1 system-ui;color:white;background:transparent;border:0;cursor:pointer;margin:0}
#awardFX .timer{position:absolute;bottom:8px;left:15%;height:3px;width:70%;border-radius:5px;background:#ffde91;transform-origin:left}
@media(max-height:470px){#awardFX .seal{font-size:54px;margin-bottom:10px}#awardFX .sum{font-size:30px}#awardFX .ticket{padding-bottom:18px}}

.rankShift{display:inline-block;vertical-align:middle;margin-inline-start:5px;padding:3px 6px;border-radius:8px;font:bold 12px/1.25 system-ui;white-space:nowrap;background:#d6f8e7;color:#06583f;letter-spacing:0}
.rankShift[data-dir=down]{background:#e4edff;color:#234591}.rankShift[data-dir=new]{color:#743c00;background:#ffe9a8}
#rankFlash{position:fixed;inset:auto 50% max(20px,env(safe-area-inset-bottom)) auto;transform:translateX(50%);width:max-content;max-width:94vw;box-sizing:border-box;padding:13px 21px;border:1px solid #f7cf79;border-radius:18px;background:#102641;color:#ffdf92;box-shadow:0 8px 32px #081b3944;font:700 16px/1.55 system-ui;z-index:9998;pointer-events:none;text-align:center;overflow-wrap:anywhere}
#liveRanks article{display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-bottom:1px solid #dde4ed;gap:6px;overflow-wrap:anywhere}#liveRanks strong{white-space:nowrap}#liveRanks b{min-width:0}

.tCount{display:inline-block;position:relative;font-variant-numeric:tabular-nums;line-height:1.15}
.tDiff{position:absolute;right:0;bottom:100%;font:800 14px/1.35 system-ui;letter-spacing:0;border-radius:20px;white-space:nowrap;box-shadow:0 3px 12px #14244430;padding:2px 9px;pointer-events:none;z-index:3}
.tDiff.up{background:#ffdc7e;color:#563200}.tDiff.down{background:#c5e4ff;color:#103c87;bottom:auto;top:100%}
</style><script>
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const rolls=new WeakMap()
function rise(el,from,to,pre='',after='',duration=950){
 if(!el)return
 const key={};rolls.set(el,key)
 const start=performance.now()
 function tick(t){
  if(!el.isConnected||rolls.get(el)!==key)return
  const p=still()||from===to?1:Math.min(1,Math.max(0,(t-start)/duration))
  el.textContent=pre+Math.round(from+(to-from)*(1-(1-p)**3)).toLocaleString('ko-KR')+after
  if(p<1)requestAnimationFrame(tick)
 }
 tick(start)
}
function rollTalent(el,from,to,unit='',delay=0){
 if(!el)return
 const change=to-from
 if(!change||still()){el.textContent=to.toLocaleString('ko-KR')+unit;return}
 const wrap=document.createElement('span'),digits=document.createElement('span')
 wrap.className='tCount'
 digits.style.display='inline-block'
 digits.textContent=from.toLocaleString('ko-KR')+unit
 wrap.append(digits);el.replaceChildren(wrap)
 const up=change>0,sign=up?1:-1
 setTimeout(()=>{
  if(!wrap.isConnected)return
  rise(digits,from,to,'',unit,1150)
  const badge=document.createElement('span')
  badge.className='tDiff '+(up?'up':'down')
  badge.textContent=(up?'+':'−')+Math.abs(change).toLocaleString('ko-KR')
  wrap.append(badge)
  digits.animate?.([{transform:'translateY('+(sign*9)+'px) scale(.95)'},{transform:'translateY('+(-sign*5)+'px) scale(1.12)',color:up?'#e29506':'#449cff',offset:.38},{transform:'translateY(0) scale(1)'}],{duration:980,easing:'ease-out'})
  badge.animate?.([{opacity:0,transform:'translateY('+(sign*10)+'px)'},{opacity:1,transform:'translateY(0)',offset:.14},{opacity:1,offset:.74},{opacity:0,transform:'translateY('+(-sign*14)+'px)'}],{duration:1950,fill:'forwards'})
  setTimeout(()=>badge.remove(),2000)
 },delay)
}
function nodeFX(parent,cls,text=''){
 const el=document.createElement('div');el.className=cls;el.textContent=text;parent.append(el);return el
}
function sparkle(layer,x,y,quantity,wide){
 if(still())return
 const colors=['#ffdb72','#fef5c5','#68f2e0','#ff94bd','#a8bcff','#fff']
 for(let i=0;i<quantity;i++){
  const a=i*2.4,r=(.24+Math.random()*.68)*Math.min(innerWidth,700),dx=Math.cos(a)*r,dy=Math.sin(a)*r*.85
  const star=i%3===0,el=nodeFX(layer,'part',star?'✦':'')
  el.style.cssText='left:'+x+'px;top:'+y+'px;color:'+colors[i%6]+';font-size:'+(10+Math.random()*19)+'px;'+(star?'text-shadow:0 0 8px currentColor':'width:7px;height:13px;background:currentColor;border-radius:2px')
  el.animate([{opacity:0,transform:'scale(.1)'},{opacity:1,offset:.14},{transform:'translate('+dx*.82+'px,'+(dy-65)+'px) rotate(185deg)',opacity:1,offset:.55},{transform:'translate('+dx+'px,'+(dy+(wide?240:96))+'px) rotate(450deg)',opacity:0}],{duration:1050+Math.random()*930,delay:Math.random()*340,fill:'both'}).onfinish=()=>el.remove()
 }
}
function award(kind,n,unit,title,caption,target){
 document.getElementById('awardFX')?.remove()
 const layer=nodeFX(document.body,'');layer.id='awardFX'
 const boardMode=kind==='board',send=kind==='send',life=boardMode?1900:send?2350:4200
 const x=innerWidth/2,y=innerHeight/2
 const stop=()=>layer.remove()
 if(boardMode){
  const tag=nodeFX(layer,'','✦  +'+n.toLocaleString('ko-KR')+' '+unit)
  tag.style.cssText='position:absolute;top:9%;border-radius:40px;padding:12px 25px;background:#11274b;color:#ffe397;font-size:clamp(20px,3vw,34px);box-shadow:0 10px 34px #10254b44;font-weight:800'
  if(!still())tag.animate([{transform:'translateY(28px) scale(.75)',opacity:0},{transform:'none',opacity:1,offset:.2},{opacity:1,offset:.8},{transform:'translateY(-35px)',opacity:0}],life)
  sparkle(layer,x,innerHeight*.15,38,false);setTimeout(stop,life);return
 }
 layer.style.pointerEvents='auto'
 const veil=nodeFX(layer,'veil'),rays=nodeFX(layer,'burst')
 const ticket=nodeFX(layer,'ticket'),seal=nodeFX(ticket,'medal seal')
 nodeFX(ticket,'title',title);const sum=nodeFX(ticket,'sum')
 nodeFX(ticket,'caption',caption)
 const close=document.createElement('button');close.type='button';close.className='dismiss';close.textContent='×';close.setAttribute('aria-label','닫기');ticket.append(close)
 layer.onclick=e=>{if(!ticket.contains(e.target)||e.target===close)stop()}
 ticket.setAttribute('role','status');ticket.setAttribute('aria-label',title+' +'+n+' '+unit+' '+caption)
 rise(sum,0,n,'+', ' '+unit,700)
 if(!still()){
  const timer=nodeFX(ticket,'timer');timer.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],life)
  rays.animate([{transform:'rotate(0deg)'},{transform:'rotate(60deg)'}],life)
  ticket.animate([{transform:'translateY(52px) scale(.62)',opacity:0},{transform:'translateY(-6px) scale(1.04)',offset:.72,opacity:1},{transform:'none'}],510)
  seal.animate([{transform:'perspective(650px) rotateY(-540deg) scale(.2)'},{transform:'perspective(650px) rotateY(0) scale(1)'}],{duration:1030,easing:'cubic-bezier(.18,.75,.15,1)'})
  sparkle(layer,x,y-80,innerWidth<500?52:88,true)
  const dest=target?.getBoundingClientRect()
  const tx=dest&&dest.top>0&&dest.top<innerHeight?dest.left+dest.width/2:x
  const ty=dest&&dest.top>0&&dest.top<innerHeight?dest.top:80
  for(let i=0;i<14;i++){
   const c=nodeFX(layer,'part medal'),sx=(Math.random()-.5)*Math.min(innerWidth,900),size=20+Math.random()*28
   c.style.cssText='font-size:'+size+'px;left:'+(x-size/2)+'px;top:'+(y-size/2)+'px'
   const tr=(a,b,z,scale)=>'translate('+a+'px,'+b+'px) rotateY('+z+'deg) scale('+scale+')'
   c.animate([{transform:tr(send?0:sx,send?130:-y-60,0,.3),opacity:0},{opacity:1,offset:.2},{transform:tr(sx,send?-130:60,360,1),offset:.55,opacity:1},{transform:tr(send?sx*.4:tx-x,send?-y-60:ty-y,720,.4),opacity:0}],{duration:send?1220:1550,delay:130+i*(send?42:110),fill:'both'}).onfinish=()=>c.remove()
  }
  layer.animate([{opacity:1},{opacity:0}],{delay:life-280,duration:280,fill:'forwards'})
 }
 setTimeout(stop,life)
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('awardFX')?.remove()})
window.addEventListener('pagehide',()=>document.getElementById('awardFX')?.remove())

function rankList(users){
 const sorted=users.filter(x=>x.bal>0).sort((a,b)=>b.bal-a.bal)
 return sorted.map(x=>({name:x.name,balance:x.bal,rank:1+sorted.findIndex(y=>y.bal===x.bal)}))
}
function rankDiff(old,now){
 const byKey=new Map(old.map(x=>[x.name||x.track,x]))
 return now.map(x=>{
  const was=byKey.get(x.name||x.track)
  return !was?{dir:'new',label:'신규',x}:was.rank===x.rank?null:{dir:was.rank>x.rank?'up':'down',label:(was.rank>x.rank?'▲ ':'▼ ')+Math.abs(was.rank-x.rank),x,from:was.rank}
 })
}
let flashTimer
function clearRanks(){clearTimeout(flashTimer);document.getElementById('rankFlash')?.remove()}
function moveRanks(lines,before,old,now,mine,delay){
 if(!old)return
 const changes=rankDiff(old,now),events=changes.filter(Boolean)
 if(!events.length)return
 const focus=events.find(v=>mine&&v.x.name===mine)||events.find(v=>v.dir!=='down')||events[0]
 const top=lines.map(el=>el.getBoundingClientRect().top)
 changes.forEach((v,i)=>{
  if(!v||!lines[i])return
  const el=lines[i],j=old.findIndex(x=>(x.name||x.track)===(v.x.name||v.x.track))
  const tag=document.createElement('span');tag.className='rankShift';tag.dataset.dir=v.dir;tag.textContent=v.label
  tag.title=v.from?v.from+'위 → '+v.x.rank+'위':'새로 진입했어요'
  el.querySelector('b').append(tag)
  setTimeout(()=>tag.remove(),delay+7000)
  if(still()||!el.animate)return
  const y=Math.max(-360,Math.min(360,(before[j]??(top[i]+36))-top[i]))
  const tint=v.dir==='down'?'#639cff66':v.dir==='new'?'#ffcb4580':'#28dfa966'
  el.animate([{transform:'translateY('+y+'px)',opacity:v.from?0.85:0},{transform:'translateY(0)',opacity:1}],{delay,duration:820,easing:'cubic-bezier(.2,.85,.2,1)',fill:'backwards'})
  el.animate([{boxShadow:'inset 0 0 0 0 transparent'},{boxShadow:'inset 0 0 0 3px '+tint+',inset 0 0 50px '+tint,offset:.32},{boxShadow:'inset 0 0 0 0 transparent'}],{delay,duration:2100})
 })
 clearRanks()
 flashTimer=setTimeout(()=>{
  if(!lines[0]?.isConnected||document.hidden)return
  const bar=document.createElement('div');bar.id='rankFlash';bar.setAttribute('role','status')
  const who=mine&&focus.x.name===mine?'내 순위':focus.x.name||'익명 부서원'
  bar.textContent=who+'  '+(focus.from?focus.from+'위 → '+focus.x.rank+'위  '+focus.label:focus.x.rank+'위 신규 진입')+(events.length>1?'  ·  외 '+(events.length-1)+'명':'')
  document.body.append(bar)
  if(!still()&&bar.animate)bar.animate([{opacity:0,translate:'0 26px'},{opacity:1,translate:'0 0'}],{duration:420})
  setTimeout(()=>bar.remove(),3800)
 },delay)
}
function walletRanks(users,unit,old,before,mine,delay){
 const box=document.getElementById('liveRanks'),list=rankList(users)
 box.replaceChildren()
 if(!list.length){box.textContent='아직 달란트를 받은 부서원이 없어요.';return}
 for(const x of list){
  const row=document.createElement('article'),label=document.createElement('b'),value=document.createElement('strong')
  label.textContent=x.rank+'위　'+x.name;value.textContent=x.balance.toLocaleString()+' '+unit
  row.append(label,value);box.append(row)
  if(old)rollTalent(value,old.find(y=>y.name===x.name)?.bal??0,x.balance,' '+unit,delay)
 }
 moveRanks([...box.children],before,old&&rankList(old),list,mine,delay)
}
window.addEventListener('pagehide',clearRanks)
</script>`
