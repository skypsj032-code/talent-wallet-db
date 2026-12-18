import {collect} from './receipts.js'
import {effects} from './effects.js'
import {board,summary} from './board.js'

const headers={'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY','X-Robots-Tag':'noindex','Referrer-Policy':'same-origin'}
const html=x=>new Response(x,{headers})
const json=x=>Response.json(x,{headers:{'Cache-Control':'no-store'}})
const roles={send:'지급하기',receive:'test 받기',test2:'test2 받기',test3:'test3 받기',board:'현황판'}
const initial={test:1,test2:5,test3:3}
const style=`<!doctype html><html lang="ko"><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>달란트 테스트 · 성탄절 에디션</title>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>*{box-sizing:border-box}:root{--ink:#17201C;--pine:#0F5E43;--pine-deep:#0B3D2C;--berry:#D6333B;--line:#E6E3DC;--muted:#525B56;--paper:#FAF8F3;--gold:#FFD15C}
html body{margin:0;min-height:100dvh;background-color:var(--paper);background-image:radial-gradient(ellipse 65% 45% at 8% 0%,rgba(15,94,67,.09),transparent 65%),radial-gradient(ellipse 60% 42% at 92% 6%,rgba(217,139,10,.08),transparent 65%);color:var(--ink);font:15.5px/1.55 'Pretendard Variable',Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;word-break:keep-all;letter-spacing:-.025em;font-variant-numeric:tabular-nums}
main{position:relative;z-index:2;max-width:480px;margin:2.5vh auto;padding:16px}
header{position:relative;border-radius:26px 26px 0 0;background:linear-gradient(130deg,var(--pine-deep),var(--pine));color:#FFFFFF;overflow:hidden;padding:34px 120px 26px 24px}
header b{color:var(--gold);letter-spacing:.14em;font-size:11.5px;font-weight:780}
header h1{margin:8px 0 2px;font-size:26px;font-weight:820;letter-spacing:-.035em;line-height:1.25}
header img.art{position:absolute;width:88px;height:88px;right:16px;top:52%;transform:translateY(-50%);object-fit:contain;background:rgba(255,255,255,.95);border:2px solid rgba(255,209,92,.6);border-radius:999px;padding:6px;pointer-events:none}
section{background:#FFFFFF;border:1px solid var(--line);border-top:0;border-radius:0 0 26px 26px;padding:22px;box-shadow:0 12px 32px rgba(23,32,28,.08)}
button,input,select,a{display:block;width:100%;font:inherit;border-radius:13px;padding:13px;margin:6px 0 14px;border:1.5px solid var(--line);background:#F3F1EC;color:inherit}
button,a{background:var(--pine);color:#FFFFFF;text-align:center;font-weight:740;cursor:pointer;text-decoration:none;border-color:transparent;transition:transform .15s,background-color .16s}
button:hover:not(:disabled),a:hover{filter:brightness(1.07)}
button:active:not(:disabled){transform:scale(.98)}
button:disabled{opacity:.48;cursor:not-allowed}
button:focus-visible,a:focus-visible,input:focus,select:focus{outline:2.5px solid var(--pine);outline-offset:2px}
small,p{color:var(--muted);line-height:1.6}
footer{text-align:center;padding:16px}
footer a{background:var(--pine-soft,#E5F4ED);color:var(--pine);border:1px solid rgba(15,94,67,.2);margin:0 0 10px}
footer small{display:block}
strong{font-size:36px;color:var(--pine)}
.row{display:flex;gap:8px}
.row button{background:#FFF5D6;color:#7F4E00;border:1px solid rgba(217,139,10,.25)}
#note{min-height:24px}
#liveRanks strong{font-size:17px;color:#7F4E00}
#liveRanks b{font-size:15px}
section section{background:#F3F1EC!important;border-radius:18px;border:1px solid var(--line)}
.garland-wrap{position:absolute;top:0;left:0;right:0;height:26px;pointer-events:none;z-index:3;overflow:hidden}
.garland-svg{width:100%;height:26px;display:block}
@keyframes bulbTwinkle{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.42;transform:scale(.84)}}
.bulb-a{animation:bulbTwinkle 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.bulb-b{animation:bulbTwinkle 2.9s ease-in-out .8s infinite;transform-box:fill-box;transform-origin:center}
.bulb-c{animation:bulbTwinkle 2.1s ease-in-out 1.4s infinite;transform-box:fill-box;transform-origin:center}
</style><main>`
const end='</section><footer><a href="/test">기기 역할 선택</a><small>테스트 전용 · 실제 지갑과 순위에 반영되지 않아요.</small></footer></main>'
const garlandSvg='<div class="garland-wrap" aria-hidden="true"><svg class="garland-svg" width="420" height="26" viewBox="0 0 420 26" preserveAspectRatio="xMidYMin slice" fill="none"><path d="M-10 3 Q55 18 120 4 T250 5 T380 4 T430 12" stroke="rgba(255,255,255,.38)" stroke-width="1.4"/><circle class="bulb-a" cx="38" cy="11" r="3.6" fill="#FFD15C"/><circle class="bulb-b" cx="92" cy="9" r="3.3" fill="#FF6B70"/><circle class="bulb-c" cx="152" cy="10" r="3.5" fill="#7BF0BE"/><circle class="bulb-a" cx="212" cy="10" r="3.6" fill="#FFD15C"/><circle class="bulb-b" cx="272" cy="8" r="3.3" fill="#FF6B70"/><circle class="bulb-c" cx="332" cy="10" r="3.5" fill="#7BF0BE"/><circle class="bulb-a" cx="388" cy="8" r="3.6" fill="#FFD15C"/></svg></div>'
function start(role){return style+'<header>'+garlandSvg+'<img class="art" width="88" height="88" alt="" src="/assets/xmas-gift.webp"><b>✦ TALENT TEST · 성탄 에디션</b><h1>'+role+'</h1></header><section>'}
async function data(request,env,url){
 if(request.method!=='POST'||request.headers.get('origin')!==url.origin||request.headers.get('content-type')!=='application/json')return new Response('',{status:403})
 const {op,n,role,target,claimAwards}=await request.json()
 if(!['view','give','reset'].includes(op)||!Object.hasOwn(roles,role))return json({error:'잘못된 요청'})
 if(op!=='view'&&role!=='send')return json({error:'전송 화면에서만 가능해요.'})
 const now=Date.now(),q=s=>env.DB.prepare(s)
 let row
 try{row=await q('SELECT v FROM talent_demo WHERE k=1').first()}catch(e){
 if(!String(e).includes('no such table'))throw e
 await q('CREATE TABLE IF NOT EXISTS talent_demo(k INTEGER PRIMARY KEY,v TEXT)').run()
 row=await q('SELECT v FROM talent_demo WHERE k=1').first()}
 let d=row?JSON.parse(row.v):{logs:[],reset:0}
 if(op!=='view'){
 if(now-(d.changed||0)<1500)return json({error:'잠시 후 다시 시도해 주세요.'})
 if(op==='reset'){d={logs:[],reset:now}}
 else{
 if(!Object.hasOwn(initial,target)||!Number.isInteger(n)||n<1||n>999)return json({error:'1~999 사이 정수를 입력해 주세요.'})
 if(d.logs.length>=100)return json({error:'테스트를 초기화해 주세요.'})
 d.logs.unshift({id:target,n,t:now})
 }
 d.changed=now
 const v=JSON.stringify(d)
 const res=await(row?q('UPDATE talent_demo SET v=? WHERE k=1 AND v=?').bind(v,row.v):q('INSERT OR IGNORE INTO talent_demo VALUES(1,?)').bind(v)).run()
 if(!res.meta.changes)return json({error:'동시 변경이 있어요. 다시 확인해 주세요.'})
 }
 const users=Object.entries(initial).map(([id,base])=>({id,name:id,bal:base+d.logs.filter(x=>x.id===id).reduce((sum,x)=>sum+x.n,0)}))
 if(role==='board'){
 const logs=[...d.logs,...Object.entries(initial).map(([id,n])=>({id,n,t:now}))]
 return json(summary({users:[{id:'admin'},...users],logs},url.searchParams.get('period'),now,false,true))
 }
 const id=role==='send'?target:role==='receive'?'test':role
 const logs=d.logs.filter(x=>x.id===id)
 const batch=role!=='send'&&claimAwards===true?await collect(env.DB,'demo:'+id,logs,d.reset):null
 return json({users,batch,bal:users.find(u=>u.id===id)?.bal??0,reset:d.reset,count:logs.length,latest:logs[0]?.n||0})
}
export async function demo(request,env){
 const url=new URL(request.url),role=url.pathname.split('/')[2]
 if(role==='api')return data(request,env,url)
 if(!Object.hasOwn(roles,role))return html(start('기기 역할 선택')+Object.entries(roles).map(([id,label],i)=>'<a href="/test/'+id+'">'+(i+1)+'번 · '+label+'</a>').join('')+end+effects)
 const path='/test/'+role,username=['test2','test3'].includes(role)?role:'test'
 if(request.method!=='POST')return html(start(roles[role])+'<form method="post" autocomplete="off"><label>테스트 아이디<input name="user" value="'+username+'"  readonly></label><label>테스트 비밀번호<input name="pass" value="test" readonly></label><button>'+roles[role]+' 시작</button></form>'+end+effects)
 const form=await request.formData()
 if(form.get('user')!==username||form.get('pass')!=='test')return Response.redirect(url.origin+path,303)
 if(role==='board'){
 const template=await(await board(new Request(url.origin+'/board'),{})).text()
 return html(template.replace('전도4부 달란트 현황판','테스트 현황판').replace('href="/"','href="/test"').replace('지갑으로 ↗','역할 선택').replace(/const res=await fetch[^\n]+/,"const res=await fetch('/test/api?period='+period,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op:'view',role:'board'})})").replace('5초마다','2초마다').replace('},5000)','},2000)').replace('update();setInterval','setTimeout(()=>location.replace("/test/board"),1800000);update();setInterval'))
 }
 const send=role==='send'
 return html(start(send?'테스트 지급':username+'님의 지갑')+(send?'<label>받는 사람<select id="target"><option>test</option><option>test2</option><option>test3</option></select></label>':'')+'<small>현재 잔액</small><br><strong id="amount">—</strong><p id="note" role="status">연결 중…</p>'+
 (send?'<form id="give"><label>지급 수량<input type=number required min=1 max=999 value=10 id="qty"></label><div class="row"><button type=button>5</button><button type=button>10</button><button type=button>20</button></div><button id="send" disabled style="background:#D6333B">달란트 보내기</button></form><button id="reset" style="background:#FFFFFF;color:#B22229;border:1px solid #E6E3DC">테스트 초기화</button>':'<p>이 화면을 열어 두면 2초마다 확인해요.</p><button id="sound">알림음 켜기</button>')+
 '<small>시작 잔액은 test 1, test2 5, test3 3달란트예요. 30분 뒤 테스트 화면이 종료돼요.</small><h2>테스트 순위</h2><div id="liveRanks"></div><section style="margin-top:18px;text-align:center;padding:16px"><b>숫자 효과 미리보기</b><div style="margin:30px 0;font-size:28px;font-weight:800" id="counterSample">10 달란트</div><button type="button" id="previewRoll">10 → 25 → 10 재생</button><small>테스트 잔액은 바뀌지 않아요.</small></section>'+end+effects+`<script>
 const initialBalance=${initial[username]},role='${role}',get=id=>document.getElementById(id)
 let returning=false,prev=null,busy=false,ctx
 get('previewRoll').onclick=()=>{
  const btn=get('previewRoll');btn.disabled=true
  rollTalent(get('counterSample'),10,25,' 달란트')
  setTimeout(()=>rollTalent(get('counterSample'),25,10,' 달란트'),2200)
  setTimeout(()=>btn.disabled=false,4400)
 }
 function enable(){if(window.AudioContext){ctx??=new AudioContext();ctx.resume()}}
 function chime(){if(ctx?.state==='running') [523,659,784,1047].forEach((v,i)=>{const a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.09;a.frequency.value=v;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.45);a.connect(g);g.connect(ctx.destination);a.start(t);a.stop(t+.46)})}
 async function sync(op='view'){
 if(busy)return
 busy=true
 if(get('send')){get('send').disabled=true;get('target').disabled=true}
 try{
 const n=Number(get('qty')?.value)
 const r=await fetch('/test/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({role,op,n,claimAwards:!document.hidden,target:get('target')?.value}),signal:AbortSignal.timeout?.(8000)})
 const d=await r.json()
 if(d.error){get('note').textContent=d.error;return}
 const diff=d.batch?.amount||0
 const welcome=!prev||returning||d.batch?.count>1
 returning=false
 if(!prev||prev.bal!==d.bal||diff)rollTalent(get('amount'),diff?d.bal-diff:prev?.bal??d.bal,d.bal,' 달란트',diff?4200:op==='give'?2350:0)
 if(!prev||JSON.stringify(prev.users)!==JSON.stringify(d.users)){
  const before=[...document.querySelectorAll('#liveRanks article')].map(el=>el.getBoundingClientRect().top)
  walletRanks(d.users,'달란트',prev?.users,before,role==='receive'?'test':role,diff?4200:op==='give'?2350:0)
 }
 prev=d
 get('note').textContent='연결됨 · 지급 '+d.count+'회'+(d.count?' · 최근 +'+d.latest:'')
 if(op==='give'){award('send',n,'달란트','지급 완료',get('target').value+'님에게 보냈어요');chime()}
 if(role!=='send'&&diff>0){award('receive',diff,'달란트',welcome?'그동안 쌓인 달란트':'달란트 도착!',d.batch.count+'건 수령 · 현재 잔액 '+d.bal+' 달란트',get('amount'));chime()}
 }catch{get('note').textContent='연결을 확인해 주세요. 지급 전 잔액을 확인하세요.'}
 finally{busy=false;if(get('send')){get('send').disabled=!prev;get('target').disabled=false}}
 }
 if(role==='send'){
 get('target').onchange=()=>{prev=null;get('amount').textContent='—';sync()}
 get('give').onsubmit=e=>{e.preventDefault();enable();sync('give')}
 document.querySelectorAll('.row button').forEach(b=>b.onclick=()=>get('qty').value=b.textContent)
 get('reset').onclick=()=>{if(confirm('세 기기의 테스트 기록만 초기화할까요?'))sync('reset')}
 }else get('sound').onclick=()=>{enable();get('sound').textContent='알림음 켜짐'}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)returning=true;else if(role!=='send')sync()})
 sync();if(role!=='send')setInterval(()=>{if(!document.hidden)sync()},2000)
 setTimeout(()=>location.replace('/test/'+role),1800000)
 </script></html>`)
}