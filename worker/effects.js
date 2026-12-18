export const effects=`<style>
#snow-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}

#awardFX{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;isolation:isolate;overflow:hidden;pointer-events:none;font-family:'Pretendard Variable',Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif;letter-spacing:-.025em}
#awardFX .veil{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(15,61,46,.72),rgba(14,24,20,.9));backdrop-filter:blur(8px)}
#awardFX .burst{position:absolute;width:120vmax;aspect-ratio:1;background:repeating-conic-gradient(rgba(255,212,71,.22) 0deg,transparent 8deg 18deg);mask-image:radial-gradient(#000,transparent 58%)}
#awardFX .ticket{position:relative;z-index:2;text-align:center;width:min(88vw,396px);padding:20px 24px 28px;margin-top:44px;color:#141C19;border:1.5px solid #D9CEBA;border-radius:20px;background:#FFFDF8;box-shadow:0 28px 80px rgba(10,25,18,.45),inset 0 0 0 6px #FFFDF8,inset 0 0 0 7px #E7DEC8;overflow-wrap:anywhere}
#awardFX .ticket:before,#awardFX .ticket:after{content:'';position:absolute;top:54%;width:18px;height:18px;border-radius:999px;background:#122B21;border:1.5px solid #D9CEBA;transform:translateY(-50%)}
#awardFX .ticket:before{left:-11px}
#awardFX .ticket:after{right:-11px}
#awardFX .seal-art{display:block;width:112px;height:112px;object-fit:contain;margin:-66px auto 10px;filter:drop-shadow(0 8px 16px rgba(20,28,25,.14))}
#awardFX .star-tok{display:grid;place-items:center;border-radius:999px;background:#FFD447;border:1.5px solid #141C19;color:#141C19;font:800 .56em/1 Georgia;width:1em;height:1em;box-shadow:0 3px 8px rgba(20,28,25,.22)}
#awardFX .star-tok:before{content:'✦'}
#awardFX .title{font-size:clamp(16px,4.2vw,18.5px);font-weight:780;color:#515C56;letter-spacing:-.02em}
#awardFX .sum{font-size:clamp(34px,9vw,50px);font-weight:900;color:#E0353B;line-height:1.15;letter-spacing:-.04em;margin:8px 0 10px;font-variant-numeric:tabular-nums}
#awardFX .caption{color:#141C19;font-size:15px;line-height:1.55;max-height:24vh;overflow:auto;white-space:pre-line;font-weight:560}
#awardFX .part{position:absolute;pointer-events:none;will-change:transform,opacity}
#awardFX .dismiss{position:absolute;top:10px;right:12px;padding:0;width:34px;height:34px;min-height:0;font:22px/1 system-ui;color:#515C56;background:#F6F3EC;border:1px solid #E4DFD4;border-radius:10px;cursor:pointer;margin:0}
#awardFX .dismiss:hover{color:#141C19;background:#EAE4D7}
#awardFX .timer{position:absolute;bottom:10px;left:16%;height:3.5px;width:68%;border-radius:4px;background:linear-gradient(90deg,#E0353B,#F4B41A);transform-origin:left}
@media(max-height:470px){#awardFX .seal-art{width:76px;height:76px;margin-top:-44px}#awardFX .sum{font-size:30px}#awardFX .ticket{padding-bottom:18px}}

.rankShift{display:inline-block;vertical-align:middle;margin-inline-start:6px;padding:2px 7px;border-radius:6px;font:780 11.5px/1.3 system-ui;white-space:nowrap;background:#EAF6F0;color:#0E6B4B;letter-spacing:0}
.rankShift[data-dir=down]{background:#FFF1F0;color:#B81F28}.rankShift[data-dir=new]{color:#8A5300;background:#FFF8DF}
#rankFlash{position:fixed;inset:auto 50% max(20px,env(safe-area-inset-bottom)) auto;transform:translateX(50%);width:max-content;max-width:94vw;box-sizing:border-box;padding:11px 18px;border:1.5px solid rgba(255,212,71,.55);border-radius:12px;background:#141C19;color:#FFD447;box-shadow:0 12px 32px rgba(20,28,25,.35);font:740 14.5px/1.5 'Pretendard Variable',Pretendard,system-ui,sans-serif;z-index:9998;pointer-events:none;text-align:center;overflow-wrap:anywhere}
#liveRanks article{display:flex;justify-content:space-between;align-items:center;padding:12px 12px;border-bottom:1px solid #E4DFD4;gap:8px;overflow-wrap:anywhere;border-radius:12px;margin:2px 0;transition:background-color .2s}
#liveRanks article:last-child{border-bottom:none}
#liveRanks article[data-r="1"]{background:#0F3D2E;color:#FFFFFF;border-bottom-color:transparent;padding:15px 14px;margin-bottom:6px;box-shadow:0 8px 20px -10px rgba(15,61,46,.38)}
#liveRanks article[data-r="1"] strong{color:#FFD447}
#liveRanks article[data-r="2"]{background:#EEF3FF;border-bottom-color:transparent}
#liveRanks article[data-r="2"] b{color:#142B66}
#liveRanks article[data-r="3"]{background:#FFF1F0;border-bottom-color:transparent}
#liveRanks article[data-r="3"] b{color:#7A191F}
#liveRanks article.is-me:not([data-r="1"]){box-shadow:inset 0 0 0 1.5px #141C19}
#liveRanks strong{white-space:nowrap;font-weight:780;color:#8A5300;font-variant-numeric:tabular-nums}
#liveRanks b{min-width:0;font-weight:700}

.tCount{display:inline-block;position:relative;font-variant-numeric:tabular-nums;line-height:1.15}
.tDiff{position:absolute;right:0;bottom:100%;font:800 13px/1.35 system-ui;letter-spacing:0;border-radius:8px;white-space:nowrap;box-shadow:0 3px 12px rgba(20,28,25,.2);padding:2px 8px;pointer-events:none;z-index:3}
.tDiff.up{background:#FFD447;color:#141C19}.tDiff.down{background:#FFF1F0;color:#B81F28;bottom:auto;top:100%}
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
  digits.animate?.([{transform:'translateY('+(sign*9)+'px) scale(.95)'},{transform:'translateY('+(-sign*5)+'px) scale(1.1)',color:up?'#0E6B4B':'#E0353B',offset:.38},{transform:'translateY(0) scale(1)'}],{duration:980,easing:'ease-out'})
  badge.animate?.([{opacity:0,transform:'translateY('+(sign*10)+'px)'},{opacity:1,transform:'translateY(0)',offset:.14},{opacity:1,offset:.74},{opacity:0,transform:'translateY('+(-sign*14)+'px)'}],{duration:1950,fill:'forwards'})
  setTimeout(()=>badge.remove(),2000)
 },delay)
}
function nodeFX(parent,cls,text=''){
 const el=document.createElement('div');el.className=cls;el.textContent=text;parent.append(el);return el
}
function sparkle(layer,x,y,quantity,wide){
 if(still())return
 const colors=['#E0353B','#0E6B4B','#2254C5','#F4B41A','#141C19','#FFFDF8']
 for(let i=0;i<quantity;i++){
  const a=i*2.4,r=(.24+Math.random()*.68)*Math.min(innerWidth,700),dx=Math.cos(a)*r,dy=Math.sin(a)*r*.85
  const star=i%3===0,el=nodeFX(layer,'part',star?'✦':'')
  el.style.cssText='left:'+x+'px;top:'+y+'px;color:'+colors[i%6]+';font-size:'+(10+Math.random()*18)+'px;'+(star?'':'width:7px;height:12px;background:currentColor;border-radius:1.5px')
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
  tag.style.cssText='position:absolute;top:9%;border-radius:12px;padding:12px 24px;background:#0F3D2E;border:1.5px solid #FFD447;color:#FFD447;font-size:clamp(20px,3vw,32px);box-shadow:0 14px 36px rgba(15,61,46,.36);font-weight:840'
  if(!still())tag.animate([{transform:'translateY(28px) scale(.75)',opacity:0},{transform:'none',opacity:1,offset:.2},{opacity:1,offset:.8},{transform:'translateY(-35px)',opacity:0}],life)
  sparkle(layer,x,innerHeight*.15,38,false);setTimeout(stop,life);return
 }
 layer.style.pointerEvents='auto'
 const veil=nodeFX(layer,'veil'),rays=nodeFX(layer,'burst')
 const ticket=nodeFX(layer,'ticket')
 const art=document.createElement('img');art.className='seal-art';art.width=112;art.height=112;art.alt='';art.src=send?'/assets/xmas-gift.webp':'/assets/xmas-coin.webp';ticket.append(art)
 nodeFX(ticket,'title',title);const sum=nodeFX(ticket,'sum')
 nodeFX(ticket,'caption',caption)
 const close=document.createElement('button');close.type='button';close.className='dismiss';close.textContent='×';close.setAttribute('aria-label','닫기');ticket.append(close)
 layer.onclick=e=>{if(!ticket.contains(e.target)||e.target===close)stop()}
 ticket.setAttribute('role','status');ticket.setAttribute('aria-label',title+' +'+n+' '+unit+' '+caption)
 rise(sum,0,n,'+',' '+unit,700)
 if(!still()){
  const timer=nodeFX(ticket,'timer');timer.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],life)
  rays.animate([{transform:'rotate(0deg)'},{transform:'rotate(60deg)'}],life)
  ticket.animate([{transform:'translateY(48px) scale(.7)',opacity:0},{transform:'translateY(-4px) scale(1.02)',offset:.72,opacity:1},{transform:'none'}],460)
  art.animate([{transform:'scale(.6) rotate(-8deg)',opacity:0},{transform:'scale(1.06) rotate(3deg)',offset:.65,opacity:1},{transform:'scale(1) rotate(0deg)',opacity:1}],{duration:720,easing:'cubic-bezier(.22,1,.36,1)'})
  sparkle(layer,x,y-70,innerWidth<500?48:82,true)
  const dest=target?.getBoundingClientRect()
  const tx=dest&&dest.top>0&&dest.top<innerHeight?dest.left+dest.width/2:x
  const ty=dest&&dest.top>0&&dest.top<innerHeight?dest.top:80
  for(let i=0;i<12;i++){
   const c=nodeFX(layer,'part star-tok'),sx=(Math.random()-.5)*Math.min(innerWidth,860),size=18+Math.random()*22
   c.style.cssText='font-size:'+size+'px;left:'+(x-size/2)+'px;top:'+(y-size/2)+'px'
   const tr=(a,b,z,scale)=>'translate('+a+'px,'+b+'px) rotate('+z+'deg) scale('+scale+')'
   c.animate([{transform:tr(send?0:sx,send?120:-y-50,0,.3),opacity:0},{opacity:1,offset:.2},{transform:tr(sx,send?-120:60,180,1),offset:.55,opacity:1},{transform:tr(send?sx*.4:tx-x,send?-y-50:ty-y,360,.4),opacity:0}],{duration:send?1180:1480,delay:120+i*(send?42:105),fill:'both'}).onfinish=()=>c.remove()
  }
  layer.animate([{opacity:1},{opacity:0}],{delay:life-260,duration:260,fill:'forwards'})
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
  el.querySelector('b')?.append(tag)
  setTimeout(()=>tag.remove(),delay+7000)
  if(still()||!el.animate)return
  const y=Math.max(-360,Math.min(360,(before[j]??(top[i]+36))-top[i]))
  const tint=v.dir==='down'?'rgba(224,53,59,.3)':v.dir==='new'?'rgba(230,164,25,.42)':'rgba(14,107,75,.32)'
  el.animate([{transform:'translateY('+y+'px)',opacity:v.from?0.85:0},{transform:'translateY(0)',opacity:1}],{delay,duration:820,easing:'cubic-bezier(.2,.85,.2,1)',fill:'backwards'})
  el.animate([{boxShadow:'inset 0 0 0 0 transparent'},{boxShadow:'inset 0 0 0 3px '+tint+',inset 0 0 40px '+tint,offset:.32},{boxShadow:'inset 0 0 0 0 transparent'}],{delay,duration:2100})
 })
 clearRanks()
 flashTimer=setTimeout(()=>{
  if(!lines[0]?.isConnected||document.hidden)return
  const bar=document.createElement('div');bar.id='rankFlash';bar.setAttribute('role','status')
  const who=mine&&focus.x.name===mine?'내 순위':focus.x.name||'익명 부서원'
  bar.textContent=who+'  '+(focus.from?focus.from+'위 → '+focus.x.rank+'위  '+focus.label:focus.x.rank+'위 신규 진입')+(events.length>1?'  ·  외 '+(events.length-1)+'명':'')
  document.body.append(bar)
  if(!still()&&bar.animate)bar.animate([{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],{duration:420})
  setTimeout(()=>bar.remove(),3800)
 },delay)
}
function walletRanks(users,unit,old,before,mine,delay){
 const box=document.getElementById('liveRanks');if(!box)return
 const list=rankList(users)
 box.replaceChildren()
 if(!list.length){
  const empty=document.createElement('div');empty.style.cssText='padding:22px 10px;text-align:center;color:#515C56;font-size:13.5px'
  empty.textContent='아직 달란트를 받은 부서원이 없어요.'
  box.append(empty);return
 }
 for(const x of list){
  const row=document.createElement('article'),label=document.createElement('b'),value=document.createElement('strong')
  row.dataset.r=String(x.rank)
  if(mine&&x.name===mine)row.classList.add('is-me')
  label.textContent=x.rank+'위　'+x.name;value.textContent=x.balance.toLocaleString('ko-KR')+' '+unit
  row.append(label,value);box.append(row)
  if(old)rollTalent(value,old.find(y=>y.name===x.name)?.bal??0,x.balance,' '+unit,delay)
 }
 moveRanks([...box.children],before,old&&rankList(old),list,mine,delay)
}
window.addEventListener('pagehide',clearRanks)

;(()=>{
 let snowRaf=0,flakes=[],snowOn=true,soundOn=true,audioCtx=null
 try{snowOn=localStorage.getItem('talentSnow')!=='off';soundOn=localStorage.getItem('talentSound')!=='off'}catch{}
 const inks=['rgba(34,84,197,.22)','rgba(224,53,59,.18)','rgba(14,107,75,.18)','rgba(230,164,25,.28)']
 function ensureCanvas(){
  let c=document.getElementById('snow-canvas')
  if(!c&&document.body){c=document.createElement('canvas');c.id='snow-canvas';c.setAttribute('aria-hidden','true');document.body.prepend(c)}
  return c
 }
 function drawFlake(ctx,f){
  ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.rot);ctx.strokeStyle=f.ink;ctx.fillStyle=f.ink;ctx.lineWidth=1.15;ctx.lineCap='round'
  if(f.kind===0){
   for(let k=0;k<3;k++){const a=k*Math.PI/3;ctx.beginPath();ctx.moveTo(Math.cos(a)*-f.r,Math.sin(a)*-f.r);ctx.lineTo(Math.cos(a)*f.r,Math.sin(a)*f.r);ctx.stroke()}
  }else{
   ctx.beginPath()
   for(let k=0;k<4;k++){const a=k*Math.PI/2;ctx.lineTo(Math.cos(a)*f.r,Math.sin(a)*f.r);ctx.lineTo(Math.cos(a+Math.PI/4)*(f.r*.35),Math.sin(a+Math.PI/4)*(f.r*.35))}
   ctx.closePath();ctx.fill()
  }
  ctx.restore()
 }
 function initSnow(){
  cancelAnimationFrame(snowRaf)
  const canvas=ensureCanvas()
  if(!canvas)return
  const ctx2d=canvas.getContext('2d')
  if(!ctx2d)return
  if(!snowOn||still()){ctx2d.clearRect(0,0,canvas.width,canvas.height);return}
  function sizeCanvas(){
   const dpr=Math.min(window.devicePixelRatio||1,2),w=window.innerWidth,h=window.innerHeight
   canvas.width=w*dpr;canvas.height=h*dpr;ctx2d.setTransform(dpr,0,0,dpr,0,0);return{w,h}
  }
  let dims=sizeCanvas()
  const count=dims.w<640?18:32
  flakes=Array.from({length:count},(_,i)=>({
   x:Math.random()*dims.w,y:Math.random()*dims.h,r:3.2+Math.random()*3.4,
   vy:.38+Math.random()*.55,vx:(Math.random()-.5)*.28,rot:Math.random()*Math.PI,vr:(Math.random()-.5)*.012,
   phase:Math.random()*Math.PI*2,kind:i%3===0?1:0,ink:inks[i%4]
  }))
  function tick(now){
   if(!snowOn)return
   if(!document.hidden){
    const curDpr=Math.min(window.devicePixelRatio||1,2)
    if(window.innerWidth!==Math.round(canvas.width/curDpr))dims=sizeCanvas()
    ctx2d.clearRect(0,0,dims.w,dims.h)
    for(const f of flakes){
     f.y+=f.vy;f.x+=f.vx+Math.sin(now*.0009+f.phase)*.24;f.rot+=f.vr
     if(f.y>dims.h+12){f.y=-12;f.x=Math.random()*dims.w}
     if(f.x>dims.w+12)f.x=-12;else if(f.x<-12)f.x=dims.w+12
     drawFlake(ctx2d,f)
    }
   }
   snowRaf=requestAnimationFrame(tick)
  }
  snowRaf=requestAnimationFrame(tick)
 }
 window.xmasSnow={
  isOn:()=>snowOn,
  toggle(){snowOn=!snowOn;try{localStorage.setItem('talentSnow',snowOn?'on':'off')}catch{};initSnow();return snowOn},
  init:initSnow
 }
 function unlock(){
  if(window.AudioContext){audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})}
 }
 document.addEventListener('click',unlock,{passive:true})
 window.xmasSound={
  isOn:()=>soundOn,
  toggle(){soundOn=!soundOn;try{localStorage.setItem('talentSound',soundOn?'on':'off')}catch{};if(soundOn){unlock();this.chime('ok')};return soundOn},
  unlock,
  chime(kind='receive'){
   if(!soundOn)return
   unlock()
   if(!audioCtx)return
   try{
    const seq=kind==='ok'?[[659.25,0],[880,.1]]:[[523.25,0],[659.25,.09],[783.99,.18],[1046.5,.28]]
    seq.forEach(([freq,off])=>{
     const t0=audioCtx.currentTime+off,o=audioCtx.createOscillator(),g=audioCtx.createGain()
     o.type='triangle';o.frequency.setValueAtTime(freq,t0)
     g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.045,t0+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+.42)
     o.connect(g);g.connect(audioCtx.destination);o.start(t0);o.stop(t0+.44)
    })
   }catch{}
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initSnow)
 else initSnow()
})()
</script>`
