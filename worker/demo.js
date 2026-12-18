import {collect} from './receipts.js'
import {effects} from './effects.js'
import {board,summary} from './board.js'

const headers={'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY','X-Robots-Tag':'noindex','Referrer-Policy':'same-origin'}
const html=x=>new Response(x,{headers})
const json=x=>Response.json(x,{headers:{'Cache-Control':'no-store'}})
const roles={send:'지급하기',receive:'test 받기',test2:'test2 받기',test3:'test3 받기',board:'현황판'}
const initial={test:1,test2:5,test3:3}
const style=`<!doctype html><html lang="ko"><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>달란트 테스트</title>
<style>*{box-sizing:border-box}body{background:#f2f5fb;color:#182b49;margin:0;font:16px/1.5 system-ui,sans-serif;letter-spacing:-.03em}main{max-width:520px;margin:5vh auto;padding:16px}header{border-radius:26px 26px 0 0;background:radial-gradient(ellipse at right top,#3e5889,transparent 70%),#102443;color:white;padding:30px}header b{color:#ffdb90;letter-spacing:.12em;font-size:13px}h1{margin:12px 0 3px;font-size:30px}section{background:white;border-radius:0 0 26px 26px;padding:24px;box-shadow:0 12px 40px #172a4510}button,input,select,a{display:block;width:100%;font:inherit;border-radius:12px;padding:13px;margin:6px 0 16px;border:1px solid #dbe1ee;background:white;color:inherit}button,a{background:#163356;color:white;text-align:center;font-weight:700;cursor:pointer;text-decoration:none}button:disabled{opacity:.5}small,p{color:#52627d}footer{text-align:center;padding:15px}footer a{background:none;color:#425677;border:0;margin:0}strong{font-size:36px;color:#ad7012}.row{display:flex;gap:8px}.row button{background:#fff4d4;color:#644306}#note{min-height:24px}
:root{--ink:#162f29;--pine:#105944;--line:#e0e7df;--muted:#5b7069;--paper:#f6f7f1;--gold:#ffda79}
html body{background:var(--paper);color:var(--ink);font-family:Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;word-break:keep-all;letter-spacing:-.035em;font-variant-numeric:tabular-nums}
body h1,body h2{letter-spacing:-.055em;line-height:1.3}body button,body a{transition:background-color .16s,box-shadow .16s,transform .16s}body button:active{transform:scale(.98)}
body button:focus-visible,body a:focus-visible,body input:focus,body select:focus{outline:3px solid #4abb9470;outline-offset:2px}
body input,body select{background:#fbfcf9;color:var(--ink);border:1px solid #d6e1d9;border-radius:13px;padding:14px;min-height:49px;font-size:16px}
body input[type=checkbox]{min-height:0}body input::placeholder{color:#83918a}
body section,body .stats article{background:white;border:1px solid var(--line);border-radius:22px;box-shadow:0 5px 16px #16392d04}
body button{background:var(--pine);color:white;font-weight:700;border-radius:13px}body button:hover:not(:disabled){filter:brightness(1.07)}
body p,body small,body .muted{color:var(--muted);line-height:1.6}
body header{font-weight:800;color:var(--pine)}body header button,body header a,body #refresh{background:white;color:var(--pine);border:1px solid var(--line);border-radius:12px}
body .hero,body aside,body .place[data-r="1"]{background:radial-gradient(ellipse at 95% 10%,#247963,transparent 70%),#0c483c;color:white}
body .hero small,body aside small,body .place[data-r="1"] strong{color:var(--gold)}
body .art{position:absolute;width:190px;right:12px;top:50%;transform:translateY(-50%);pointer-events:none}
body #rankFlash{background:#103f35}
body main{margin:2vh auto}body main header{position:relative;background:#104e40;color:white;overflow:hidden;padding:30px 126px 30px 24px}body header b{color:#ffda79}body header .art{width:120px}body main header h1{font-size:26px}body main>section{border-radius:0 0 22px 22px}body .row button,body main a{background:#e2f3e8;color:#155640}body main footer a{color:#155640}body #amount{color:#125742}body section section{background:#f1f6ed!important}body main button{background:#115c48;color:white}body #liveRanks strong{font-size:17px;color:#155640}body #liveRanks b{font-size:15px}body main footer small{display:block;margin-top:10px}</style><main>`
const end='</section><footer><a href="/test">기기 역할 선택</a><small>테스트 전용 · 실제 지갑과 순위에 반영되지 않아요.</small></footer></main>'
function start(role){return style+'<header><svg class="art" aria-hidden="true" viewBox="0 0 400 320" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gold" x2=".7" y2="1"><stop stop-color="#fff3a7"/><stop offset=".54" stop-color="#ffcc52"/><stop offset="1" stop-color="#f39c30"/></linearGradient><linearGradient id="leather" x2=".4" y2="1"><stop stop-color="#9df1c0"/><stop offset="1" stop-color="#42bd94"/></linearGradient><linearGradient id="edge" x2=".9" y2=".45"><stop stop-color="#e28a24"/><stop offset=".55" stop-color="#ffd969"/><stop offset="1" stop-color="#c96d1a"/></linearGradient><g id="coin"><circle cy="7" r="50" fill="url(#edge)"/><circle r="50" fill="url(#gold)" stroke="#fff0a1" stroke-width="2"/><circle r="40" stroke="#e69323" stroke-width="3"/><circle cy="2" r="38" stroke="#fff3a0" stroke-width="2"/><path id="spark" d="M0-31 Q5-5 28 0 Q5 5 0 31 Q-5 5-28 0 Q-5-5 0-31" fill="#ce7619"/><use href="#spark" y="-4" style="fill:#fff9c8" fill="#fff9c8"/><path d="M0-34 Q5-9 28-4 Q5 1 0 27 Q-5 1-28-4 Q-5-9 0-34" fill="#fff5ac"/></g><path id="glint" d="M0-17Q2-2 13 0Q2 2 0 17Q-2 2-13 0Q-2-2 0-17" fill="#fff1ab"/></defs><ellipse cx="202" cy="289" rx="134" ry="13" fill="#042d25" opacity=".45"/><g transform="rotate(-9 200 210)"><rect x="79" y="114" width="230" height="155" rx="25" fill="#103e33" stroke="#47ac82" stroke-width="5"/><rect x="105" y="109" width="172" height="99" rx="12" fill="#ffe49a" transform="rotate(-12 105 109)"/><rect x="124" y="87" width="163" height="96" rx="14" fill="#1e926f" transform="rotate(9 124 87)"/><use href="#coin" transform="translate(239 100) rotate(23) scale(1.18)"/><rect x="76" y="143" width="246" height="142" rx="25" fill="#238468"/><rect x="76" y="136" width="246" height="141" rx="25" fill="url(#leather)" stroke="#bdf9d0" stroke-width="2"/><rect x="87" y="147" width="224" height="119" rx="18" stroke="#16795e" stroke-opacity=".48" stroke-width="2" stroke-dasharray="5 5"/><rect x="242" y="184" width="86" height="54" rx="19" fill="#23795c"/><rect x="242" y="179" width="86" height="53" rx="19" fill="#125746" stroke="#359a76" stroke-width="2"/><circle cx="269" cy="206" r="11" fill="url(#gold)"/><circle cx="266" cy="203" r="4" fill="#fff1ab"/><path d="M113 234h40m-40 9h23" stroke="#217f63" stroke-width="5" stroke-linecap="round"/></g><use href="#coin" transform="translate(89 83) rotate(-26) scale(.67 .73)"/><use href="#coin" transform="translate(306 261) rotate(16) scale(.82)"/><use href="#glint" transform="translate(157 36)"/><use href="#glint" transform="translate(40 169) scale(.7)"/><use href="#glint" transform="translate(346 109) scale(1.2)"/><use href="#glint" transform="translate(371 207) scale(.52)"/><circle cx="62" cy="238" r="4" fill="#b6f5bf"/><circle cx="317" cy="56" r="5" fill="#b6f5bf"/></svg><b>✦ TALENT TEST</b><h1>'+role+'</h1></header><section>'}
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
 if(!Object.hasOwn(roles,role))return html(start('기기 역할 선택')+Object.entries(roles).map(([id,label],i)=>'<a href="/test/'+id+'">'+(i+1)+'번 · '+label+'</a>').join('')+end)
 const path='/test/'+role,username=['test2','test3'].includes(role)?role:'test'
 if(request.method!=='POST')return html(start(roles[role])+'<form method="post" autocomplete="off"><label>테스트 아이디<input name="user" value="'+username+'"  readonly></label><label>테스트 비밀번호<input name="pass" value="test" readonly></label><button>'+roles[role]+' 시작</button></form>'+end)
 const form=await request.formData()
 if(form.get('user')!==username||form.get('pass')!=='test')return Response.redirect(url.origin+path,303)
 if(role==='board'){
 const template=await(await board(new Request(url.origin+'/board'),{})).text()
 return html(template.replace('✦　달란트 지갑','✦ 테스트 현황판').replace('href="/"','href="/test"').replace('지갑으로 ↗','역할 선택').replace(/const res=await fetch[^\n]+/,"const res=await fetch('/test/api?period='+period,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op:'view',role:'board'})})").replace('5초마다','2초마다').replace('},5000)','},2000)').replace('update();setInterval','setTimeout(()=>location.replace("/test/board"),1800000);update();setInterval'))
 }
 const send=role==='send'
 return html(start(send?'테스트 지급':username+'님의 지갑')+(send?'<label>받는 사람<select id="target"><option>test</option><option>test2</option><option>test3</option></select></label>':'')+'<small>현재 잔액</small><br><strong id="amount">—</strong><p id="note" role="status">연결 중…</p>'+
 (send?'<form id="give"><label>지급 수량<input type=number required min=1 max=999 value=10 id="qty"></label><div class="row"><button type=button>5</button><button type=button>10</button><button type=button>20</button></div><button id="send" disabled>달란트 보내기</button></form><button id="reset" style="background:white;color:#314766">테스트 초기화</button>':'<p>이 화면을 열어 두면 2초마다 확인해요.</p><button id="sound">알림음 켜기</button>')+
 '<small>시작 잔액은 test 1, test2 5, test3 3달란트예요. 30분 뒤 테스트 화면이 종료돼요.</small><h2>테스트 순위</h2><div id="liveRanks"></div><section style="margin-top:18px;background:#edf3ff;border-radius:18px;text-align:center;padding:16px"><b>숫자 효과 미리보기</b><div style="margin:30px 0;font-size:28px;font-weight:800" id="counterSample">10 달란트</div><button type="button" id="previewRoll">10 → 25 → 10 재생</button><small>테스트 잔액은 바뀌지 않아요.</small></section>'+end+effects+`<script>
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