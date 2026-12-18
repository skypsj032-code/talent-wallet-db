export const effects=`<style>
#snow-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:35}
.garland-wrap{position:absolute;top:0;left:0;right:0;height:26px;pointer-events:none;z-index:3;overflow:hidden}
.garland-svg{width:100%;height:26px;display:block}
@keyframes bulbTwinkle{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.42;transform:scale(.84)}}
.bulb-a{animation:bulbTwinkle 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.bulb-b{animation:bulbTwinkle 2.9s ease-in-out .8s infinite;transform-box:fill-box;transform-origin:center}
.bulb-c{animation:bulbTwinkle 2.1s ease-in-out 1.4s infinite;transform-box:fill-box;transform-origin:center}

#awardFX{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;isolation:isolate;overflow:hidden;pointer-events:none;font-family:'Pretendard Variable',Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif;letter-spacing:-.025em}
#awardFX .veil{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(15,94,67,.72),rgba(7,29,21,.91));backdrop-filter:blur(5px)}
#awardFX .burst{position:absolute;width:125vmax;aspect-ratio:1;background:repeating-conic-gradient(rgba(255,209,92,.22) 0deg,transparent 8deg 18deg);mask-image:radial-gradient(#000,transparent 58%)}
#awardFX .medal{display:grid;place-items:center;border-radius:50%;background:linear-gradient(140deg,#FFF8CE 10%,#D98B0A 42%,#FFE07D 68%,#A65E02);box-shadow:inset 0 0 0 1px #FFF9D6,0 .06em 0 #9E5902,0 .1em .24em rgba(166,94,2,.45);width:1em;height:1em}
#awardFX .medal:before{content:'✦';display:grid;place-items:center;width:77%;height:77%;border-radius:50%;border:.035em solid #9E5902;background:linear-gradient(145deg,#E59A1A,#FFD15C 55%,#E59A1A);font:700 .61em/1 Georgia;color:#FFFDF2;text-shadow:0 .045em 0 #9E5902,0 0 .08em rgba(255,255,255,.85)}
#awardFX .seal{font-size:clamp(80px,13vh,130px);margin:-.54em auto 18px;filter:drop-shadow(0 0 22px rgba(255,209,92,.55))}
#awardFX .ticket{position:relative;z-index:2;text-align:center;width:min(88vw,412px);padding:20px 22px 30px;margin-top:42px;color:#fff;border:1.5px solid rgba(255,209,92,.72);border-radius:28px;background:radial-gradient(ellipse at top,rgba(214,51,59,.28),transparent 58%),linear-gradient(155deg,#136B4D,#093626);box-shadow:0 28px 90px rgba(4,22,15,.65),inset 0 0 24px rgba(255,209,92,.12);overflow-wrap:anywhere}
#awardFX .ticket:before{content:'';position:absolute;top:10px;left:18%;right:18%;height:6px;border-radius:999px;background:radial-gradient(circle,#FFD15C 2px,transparent 3px) 0 0/18px 6px repeat-x;opacity:.85}
#awardFX .title{font-size:clamp(17px,4.5vw,21px);font-weight:720;color:#FFFDF6}
#awardFX .sum{font-size:clamp(34px,9vw,54px);font-weight:900;color:#FFD15C;line-height:1.2;letter-spacing:-.04em;margin:10px 0;text-shadow:0 0 24px rgba(255,209,92,.36)}
#awardFX .caption{color:rgba(255,255,255,.9);font-size:15.5px;line-height:1.5;max-height:24vh;overflow:auto;white-space:pre-line}
#awardFX .part{position:absolute;pointer-events:none;will-change:transform,opacity}
#awardFX .dismiss{position:absolute;top:10px;right:12px;padding:0;width:38px;height:38px;min-height:0;font:24px/1 system-ui;color:rgba(255,255,255,.9);background:transparent;border:0;cursor:pointer;margin:0}
#awardFX .dismiss:hover{color:#FFD15C;background:rgba(255,255,255,.08);border-radius:999px}
#awardFX .timer{position:absolute;bottom:10px;left:15%;height:3.5px;width:70%;border-radius:5px;background:linear-gradient(90deg,#D6333B,#FFD15C);transform-origin:left}
@media(max-height:470px){#awardFX .seal{font-size:54px;margin-bottom:10px}#awardFX .sum{font-size:30px}#awardFX .ticket{padding-bottom:18px}}

.rankShift{display:inline-block;vertical-align:middle;margin-inline-start:6px;padding:2.5px 7px;border-radius:999px;font:760 11.5px/1.3 system-ui;white-space:nowrap;background:#E5F4ED;color:#0F5E43;letter-spacing:0}
.rankShift[data-dir=down]{background:#FDECEC;color:#B22229}.rankShift[data-dir=new]{color:#7F4E00;background:#FFF5D6}
#rankFlash{position:fixed;inset:auto 50% max(20px,env(safe-area-inset-bottom)) auto;transform:translateX(50%);width:max-content;max-width:94vw;box-sizing:border-box;padding:12px 20px;border:1.5px solid rgba(255,209,92,.72);border-radius:999px;background:#0B3D2C;color:#FFD15C;box-shadow:0 12px 34px rgba(11,61,44,.38);font:740 15px/1.5 'Pretendard Variable',Pretendard,system-ui,sans-serif;z-index:9998;pointer-events:none;text-align:center;overflow-wrap:anywhere}
#liveRanks article{display:flex;justify-content:space-between;align-items:center;padding:13px 12px;border-bottom:1px solid #E6E3DC;gap:8px;overflow-wrap:anywhere;border-radius:12px;margin:2px 0;transition:background-color .2s}
#liveRanks article:last-child{border-bottom:none}
#liveRanks article[data-r="1"]{background:linear-gradient(125deg,#0B3D2C,#0F5E43);color:#FFFFFF;border-bottom-color:transparent;padding:15px 14px;margin-bottom:6px;box-shadow:0 8px 20px -8px rgba(11,61,44,.35)}
#liveRanks article[data-r="1"] strong{color:#FFD15C}
#liveRanks article[data-r="2"]{background:#F0F8F4;border-bottom-color:transparent}
#liveRanks article[data-r="3"]{background:#FDF3F3;border-bottom-color:transparent}
#liveRanks article.is-me:not([data-r="1"]){box-shadow:inset 0 0 0 1.5px #0F5E43}
#liveRanks strong{white-space:nowrap;font-weight:780;color:#7F4E00;font-variant-numeric:tabular-nums}
#liveRanks b{min-width:0;font-weight:700}

.tCount{display:inline-block;position:relative;font-variant-numeric:tabular-nums;line-height:1.15}
.tDiff{position:absolute;right:0;bottom:100%;font:800 13.5px/1.35 system-ui;letter-spacing:0;border-radius:999px;white-space:nowrap;box-shadow:0 3px 12px rgba(23,32,28,.22);padding:2px 9px;pointer-events:none;z-index:3}
.tDiff.up{background:#FFD15C;color:#4A2B00}.tDiff.down{background:#FDECEC;color:#B22229;bottom:auto;top:100%}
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
  digits.animate?.([{transform:'translateY('+(sign*9)+'px) scale(.95)'},{transform:'translateY('+(-sign*5)+'px) scale(1.12)',color:up?'#D98B0A':'#D6333B',offset:.38},{transform:'translateY(0) scale(1)'}],{duration:980,easing:'ease-out'})
  badge.animate?.([{opacity:0,transform:'translateY('+(sign*10)+'px)'},{opacity:1,transform:'translateY(0)',offset:.14},{opacity:1,offset:.74},{opacity:0,transform:'translateY('+(-sign*14)+'px)'}],{duration:1950,fill:'forwards'})
  setTimeout(()=>badge.remove(),2000)
 },delay)
}
function nodeFX(parent,cls,text=''){
 const el=document.createElement('div');el.className=cls;el.textContent=text;parent.append(el);return el
}
function sparkle(layer,x,y,quantity,wide){
 if(still())return
 const colors=['#FFD15C','#FFF4C8','#D6333B','#23A476','#FF7A7E','#FFFFFF']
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
  tag.style.cssText='position:absolute;top:9%;border-radius:999px;padding:12px 26px;background:linear-gradient(135deg,#0B3D2C,#0F5E43);border:1.5px solid rgba(255,209,92,.7);color:#FFD15C;font-size:clamp(20px,3vw,34px);box-shadow:0 12px 36px rgba(11,61,44,.4);font-weight:820'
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
 rise(sum,0,n,'+',' '+unit,700)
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
  el.querySelector('b')?.append(tag)
  setTimeout(()=>tag.remove(),delay+7000)
  if(still()||!el.animate)return
  const y=Math.max(-360,Math.min(360,(before[j]??(top[i]+36))-top[i]))
  const tint=v.dir==='down'?'rgba(214,51,59,.35)':v.dir==='new'?'rgba(255,209,92,.48)':'rgba(15,94,67,.35)'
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
 const box=document.getElementById('liveRanks');if(!box)return
 const list=rankList(users)
 box.replaceChildren()
 if(!list.length){
  const empty=document.createElement('div');empty.style.cssText='padding:22px 10px;text-align:center;color:#525B56;font-size:13.5px'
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
 function ensureCanvas(){
  let c=document.getElementById('snow-canvas')
  if(!c&&document.body){c=document.createElement('canvas');c.id='snow-canvas';c.setAttribute('aria-hidden','true');document.body.prepend(c)}
  return c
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
  const count=dims.w<640?22:36
  flakes=Array.from({length:count},(_,i)=>({x:Math.random()*dims.w,y:Math.random()*dims.h,r:1.8+Math.random()*2.5,vy:.45+Math.random()*.75,vx:(Math.random()-.5)*.35,phase:Math.random()*Math.PI*2,gold:i%7===0}))
  function tick(now){
   if(!snowOn)return
   if(!document.hidden){
    const curDpr=Math.min(window.devicePixelRatio||1,2)
    if(window.innerWidth!==Math.round(canvas.width/curDpr))dims=sizeCanvas()
    ctx2d.clearRect(0,0,dims.w,dims.h)
    for(const f of flakes){
     f.y+=f.vy;f.x+=f.vx+Math.sin(now*.001+f.phase)*.28
     if(f.y>dims.h+10){f.y=-10;f.x=Math.random()*dims.w}
     if(f.x>dims.w+10)f.x=-10;else if(f.x<-10)f.x=dims.w+10
     ctx2d.beginPath();ctx2d.arc(f.x,f.y,f.r,0,Math.PI*2)
     ctx2d.fillStyle=f.gold?'rgba(217,139,10,.38)':'rgba(255,255,255,.86)'
     ctx2d.fill()
     if(!f.gold){ctx2d.strokeStyle='rgba(15,94,67,.14)';ctx2d.lineWidth=.7;ctx2d.stroke()}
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
 window.xmasGarlandHtml=()=>'<div class="garland-wrap" aria-hidden="true"><svg class="garland-svg" width="420" height="26" viewBox="0 0 420 26" preserveAspectRatio="xMidYMin slice" fill="none"><path d="M-10 3 Q55 18 120 4 T250 5 T380 4 T430 12" stroke="rgba(255,255,255,.38)" stroke-width="1.4"/><circle class="bulb-a" cx="38" cy="11" r="3.6" fill="#FFD15C"/><circle class="bulb-b" cx="92" cy="9" r="3.3" fill="#FF6B70"/><circle class="bulb-c" cx="152" cy="10" r="3.5" fill="#7BF0BE"/><circle class="bulb-a" cx="212" cy="10" r="3.6" fill="#FFD15C"/><circle class="bulb-b" cx="272" cy="8" r="3.3" fill="#FF6B70"/><circle class="bulb-c" cx="332" cy="10" r="3.5" fill="#7BF0BE"/><circle class="bulb-a" cx="388" cy="8" r="3.6" fill="#FFD15C"/></svg></div>'
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initSnow)
 else initSnow()
})()
</script>`
