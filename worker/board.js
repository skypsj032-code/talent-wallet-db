import {goals} from './goals.js'
import {stats} from './operations.js'
import {effects} from './effects.js'
const day=t=>new Date(t+32400000).toISOString().slice(0,10)
export function summary(d,period,now,privateView,named=false){
 const today=day(now),days=period==='7'?7:30
 const dates=Array.from({length:days},(_,i)=>day(now-(days-1-i)*86400000))
 const start=period==='all'?'':dates[0]
 const members=d.users.slice(1), amounts=new Map(), series=new Map(dates.map(k=>[k,0]))
 let total=0,count=0,daily=0
 for(const x of d.logs){if(x.voided)continue;
  const k=day(x.t)
  if(k<start||k>today)continue
  total+=x.n;count++
  if(k===today)daily+=x.n
  if(series.has(k))series.set(k,series.get(k)+x.n)
  amounts.set(x.id,(amounts.get(x.id)||0)+x.n)
 }
 const result={credited:d.logs.reduce((v,x)=>v+x.n,0),total,count,daily,members:members.length,received:amounts.size,trend:[...series],now}
 const sorted=members.filter(u=>u.bal>0).sort((a,b)=>b.bal-a.bal)
 let rank=0
 result.ranking=sorted.map((u,i)=>{
  if(!i||sorted[i-1].bal!==u.bal)rank=i+1
  return {rank,balance:u.bal,...(named?{name:u.name}:{})}
 })
 result.named=named
 if(privateView)result.people=members.filter(u=>u.bal>0).map(u=>({name:u.name,amount:amounts.get(u.id)||0,balance:u.bal})).sort((a,b)=>b.amount-a.amount)
 return result
}
export async function board(request,env){
 const url=new URL(request.url)
 const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'}
 if(url.pathname!='/board/data')return new Response(page.replace('<script>',()=>effects+goals+'<script>'),{headers:{...headers,'Content-Type':'text/html;charset=UTF-8'}})
 const reply=(data,status=200)=>Response.json(data,{headers,status})
 const privateView=request.method==='POST'
 if(privateView&&request.headers.get('origin')!==url.origin)return reply({},403)
 if(!privateView&&request.method!=='GET')return reply({},405)
 try{
  const row=await env.DB.prepare('SELECT v FROM wallet WHERE k=1').first()
  if(!row)return reply({waiting:true})
  const d=JSON.parse(row.v),now=Date.now()
  if(privateView){
   const key=request.headers.get('Authorization')?.replace(/^Bearer /,'')
   if(!key||d.sid[key]?.id!=='admin'||!(d.sid[key].end>now))return reply({},403)
  }
  const session=d.sid[request.headers.get('Authorization')?.replace(/^Bearer /,'')]
  const named=!!(session?.end>now&&d.users.some(u=>u.id===session.id))
  const result=summary(d,url.searchParams.get('period'),now,privateView,named)
  result.goal=stats(d,now).goal
  if(!named){
   const seed=(request.headers.get('X-Board-View')||'').slice(0,48)
   const rows=d.users.slice(1).filter(u=>u.bal>0).sort((a,b)=>b.bal-a.bal)
   await Promise.all(rows.map(async(u,i)=>{
    const bytes=new TextEncoder().encode(seed+':'+u.id)
    result.ranking[i].track=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)))).slice(0,20)
   }))
  }
  if(!privateView){const token=request.headers.get('Authorization')?.replace(/^Bearer /,'')
  result.admin=!!(token&&d.sid[token]?.id==='admin'&&d.sid[token]?.end>now)}
  return reply(result)
 }catch{return reply({},503)}
}
const page=`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>전도4부 달란트 현황판 · 성탄절 에디션</title>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
:root{--bg:#FAF8F3;--surface:#FFFFFF;--surface-2:#F3F1EC;--line:#E6E3DC;--ink:#17201C;--ink-2:#525B56;--ink-3:#838B86;--pine:#0F5E43;--pine-deep:#0B3D2C;--pine-soft:#E5F4ED;--berry:#D6333B;--berry-soft:#FDECEC;--gold:#D98B0A;--gold-bright:#FFD15C;--gold-soft:#FFF5D6;--gold-ink:#7F4E00}
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;background-color:var(--bg);background-image:radial-gradient(ellipse 65% 45% at 8% 0%,rgba(15,94,67,.09),transparent 65%),radial-gradient(ellipse 60% 42% at 92% 6%,rgba(217,139,10,.08),transparent 65%),radial-gradient(ellipse 65% 45% at 85% 98%,rgba(214,51,59,.07),transparent 65%);color:var(--ink);font:15.5px/1.55 'Pretendard Variable',Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif;letter-spacing:-.025em;font-variant-numeric:tabular-nums;word-break:keep-all}
main{position:relative;z-index:2;max-width:1520px;margin:0 auto;padding:clamp(14px,2.2vw,28px) clamp(14px,3vw,44px) 44px}
a{color:inherit;text-decoration:none}
button,a.btn-link{cursor:pointer;font:inherit;border:none;border-radius:999px;padding:9px 14px;font-weight:700;transition:transform .15s,background-color .18s,filter .18s}
button:active{transform:scale(.98)}
button:focus-visible,a:focus-visible{outline:2.5px solid var(--gold-bright);outline-offset:2px}

/* Top Festive Pine Banner Header */
.board-banner{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:24px 24px 16px;border-radius:26px;background:linear-gradient(122deg,#093626 0%,#0F5E43 52%,#197452 100%);color:#FFFFFF;box-shadow:0 16px 36px -14px rgba(11,61,44,.38);margin-bottom:14px}
.banner-left{display:flex;align-items:center;gap:14px;min-width:0}
.banner-badge{width:58px;height:58px;border-radius:999px;background:rgba(255,255,255,.95);border:2px solid rgba(255,209,92,.62);box-shadow:0 8px 20px rgba(0,0,0,.22);display:grid;place-items:center;flex-shrink:0;overflow:hidden}
.banner-badge img{width:48px;height:48px;object-fit:contain}
.banner-eyebrow{font-size:11px;font-weight:780;letter-spacing:.16em;color:var(--gold-bright);margin-bottom:2px}
.banner-left b{display:block;font-size:clamp(20px,2.3vw,27px);font-weight:830;letter-spacing:-.035em;line-height:1.18}
.banner-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.banner-btn{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);color:#FFFFFF;font-size:13.5px;font-weight:680}
.banner-btn:hover{background:rgba(255,255,255,.24)}
.banner-btn.only-icon{width:36px;padding:0;justify-content:center}
.banner-btn.is-off{opacity:.6}
.banner-btn.is-wallet{background:var(--gold-bright);border-color:var(--gold-bright);color:#17201C;font-weight:780}
.banner-btn.is-wallet:hover{filter:brightness(1.06)}
.banner-btn svg{width:17px;height:17px;flex-shrink:0}

/* Layout Grid */
.layout{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;margin-top:6px}.layout>*{min-width:0}
@media(min-width:980px){.layout{grid-template-columns:minmax(360px,.52fr) minmax(0,1fr)}}
.heading,nav{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 10px;min-height:38px}
.heading h1,nav h2{font-size:clamp(20px,1.9vw,26px);font-weight:820;letter-spacing:-.035em;margin:0;display:inline-flex;align-items:center;gap:8px}
.heading h1 svg,nav h2 svg{width:23px;height:23px;flex-shrink:0}
small,.muted{font-size:13.5px;color:var(--ink-2)}

/* Leaderboard Panel */
section.card,article.kpi{background:var(--surface);border:1px solid var(--line);border-radius:24px;box-shadow:0 1px 2px rgba(23,32,28,.04),0 10px 28px -12px rgba(23,32,28,.08);min-width:0}
.panel{padding:16px}
.panel>small{display:block;padding:10px 4px 2px}
#ranking{overflow:auto;max-height:clamp(260px,54vh,700px);scrollbar-width:thin}
@media(min-width:980px){#ranking{max-height:clamp(420px,56vh,760px)}}
.place{display:grid;grid-template-columns:46px minmax(0,1fr) auto;align-items:center;gap:10px;border-bottom:1px solid var(--line);padding:12px 10px;font-size:clamp(15px,1.15vw,18.5px);border-radius:14px;margin:2px 0}
.place:last-child{border-bottom:none}
.place b{overflow-wrap:anywhere;font-weight:720}
.place strong{font-size:1.1em;font-weight:780;color:var(--gold-ink)}
.place em{font-style:normal;font-weight:800;text-align:center;background:var(--surface-2);color:var(--ink-2);border-radius:999px;padding:5px 0;font-size:13px}
.place[data-r="1"]{background:linear-gradient(122deg,#093626,#0F5E43);color:#FFFFFF;padding:17px 12px;margin-bottom:6px;border:0;box-shadow:0 10px 24px -10px rgba(11,61,44,.42)}
.place[data-r="1"] em{background:var(--gold-bright);color:#17201C}
.place[data-r="1"] strong{color:var(--gold-bright)}
.place[data-r="2"]{background:#EEF8F3;border-bottom-color:transparent}
.place[data-r="2"] em{background:var(--pine);color:#FFFFFF}
.place[data-r="3"]{background:#FDF2F2;border-bottom-color:transparent}
.place[data-r="3"] em{background:var(--berry);color:#FFFFFF}
.empty{padding:36px 12px;text-align:center;color:var(--ink-2);font-size:15px}
.empty:before{content:"";display:block;width:130px;height:130px;margin:0 auto 14px;background:center/contain no-repeat url("/assets/xmas-trophy.webp")}

/* Right Stats Column */
#tabs{display:inline-flex;background:var(--surface-2);border:1px solid var(--line);border-radius:999px;padding:4px;gap:3px;max-width:100%}
#tabs button{background:transparent;color:var(--ink-2);font-size:13.5px;font-weight:680;padding:7px 13px;white-space:nowrap}
#tabs button[aria-pressed=true]{background:var(--pine);color:#FFFFFF;box-shadow:0 2px 8px rgba(15,94,67,.28)}
.grid{display:grid;gap:14px;grid-template-columns:minmax(0,1.28fr) repeat(2,minmax(0,1fr))}
article.kpi{padding:clamp(13px,1.5vw,20px)}
article.kpi b{font-size:13.5px;color:var(--ink-2);font-weight:720}
article.kpi strong{display:block;font-size:clamp(25px,2.3vw,40px);font-weight:840;letter-spacing:-.03em;line-height:1.22;margin:5px 0 3px;overflow-wrap:anywhere}
article.kpi.is-berry{border-top:4px solid var(--berry)}
article.kpi.is-gold{border-top:4px solid var(--gold)}
article.kpi.hero{position:relative;overflow:hidden;background:linear-gradient(125deg,#093626 0%,#0F5E43 58%,#197452 100%);color:#FFFFFF;border:none;box-shadow:0 14px 32px -14px rgba(11,61,44,.42);padding-right:84px}
article.kpi.hero b{color:rgba(255,255,255,.86)}
article.kpi.hero strong{color:#FFFFFF}
article.kpi.hero small{color:var(--gold-bright);font-weight:720}
.hero-coin-art{position:absolute;right:14px;top:50%;transform:translateY(-50%);width:62px;height:62px;object-fit:contain;background:rgba(255,255,255,.94);border:2px solid rgba(255,209,92,.55);border-radius:999px;padding:4px;pointer-events:none}
progress#meter{display:block;width:100%;height:10px;margin:8px 0 4px;appearance:none;-webkit-appearance:none;border:none;border-radius:999px;background:var(--surface-2);overflow:hidden}
progress#meter::-webkit-progress-bar{background:var(--surface-2);border-radius:999px}
progress#meter::-webkit-progress-value{background:linear-gradient(90deg,var(--pine),var(--gold));border-radius:999px}
progress#meter::-moz-progress-bar{background:linear-gradient(90deg,var(--pine),var(--gold));border-radius:999px}

/* Daily Chart */
.chart-card{margin-top:14px;padding:clamp(14px,1.8vw,22px)}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.chart-card h2{margin:0;font-size:17.5px;font-weight:780}
#chart{height:clamp(150px,22vh,250px);display:flex;gap:clamp(3px,.55vw,10px);align-items:end;border-bottom:1.5px solid var(--line);background:repeating-linear-gradient(to top,var(--surface-2) 0 1px,transparent 1px 25%);margin:20px 0 30px}
.bar{flex:1;min-width:0;position:relative;cursor:pointer;background:linear-gradient(180deg,#177E5A,var(--pine));padding:0;border-radius:8px 8px 0 0}
.bar:last-child{background:linear-gradient(180deg,var(--gold-bright),var(--gold))}
.bar:hover,.bar:focus{background:var(--berry)}
.bar span,.bar i{white-space:nowrap;position:absolute;left:50%;transform:translateX(-50%);font-size:12px;color:var(--ink-2);top:calc(100% + 7px);font-style:normal}
.bar i{top:auto;bottom:calc(100% + 4px);font-weight:800;color:var(--pine)}

footer.row{margin-top:22px;padding-top:12px;border-top:1px solid var(--line)}
#status{display:inline-flex;align-items:center;gap:6px;color:var(--pine);font-weight:660}
#status.err{color:var(--berry)}
#refresh{background:var(--surface);border:1px solid var(--line);color:var(--pine);padding:8px 14px;font-size:13.5px}
#refresh:hover{background:var(--pine-soft)}
#detail{margin-top:16px;background:var(--pine);color:#FFFFFF;padding:10px 18px}
#private{margin-top:14px;padding:20px}
table{border-collapse:collapse;width:100%}td,th{text-align:right;border-bottom:1px solid var(--line);padding:12px 6px}td:first-child,th:first-child{text-align:left}

@media(max-width:720px){
 .board-banner{padding:26px 16px 16px}
 .grid{grid-template-columns:1fr 1fr;gap:10px}
 .hero{grid-column:1/-1}
 .banner-badge{width:50px;height:50px}
 .banner-badge img{width:42px;height:42px}
 #tabs{width:100%}#tabs button{flex:1;padding:8px 6px;font-size:12.5px}
 .place{grid-template-columns:40px minmax(0,1fr) auto;padding:12px 8px}
 .bar i{font-size:10px}
}
</style></head><body><main>
<header class="board-banner">
<div class="garland-wrap" aria-hidden="true"><svg class="garland-svg" width="420" height="26" viewBox="0 0 420 26" preserveAspectRatio="xMidYMin slice" fill="none"><path d="M-10 3 Q55 18 120 4 T250 5 T380 4 T430 12" stroke="rgba(255,255,255,.38)" stroke-width="1.4"/><circle class="bulb-a" cx="38" cy="11" r="3.6" fill="#FFD15C"/><circle class="bulb-b" cx="92" cy="9" r="3.3" fill="#FF6B70"/><circle class="bulb-c" cx="152" cy="10" r="3.5" fill="#7BF0BE"/><circle class="bulb-a" cx="212" cy="10" r="3.6" fill="#FFD15C"/><circle class="bulb-b" cx="272" cy="8" r="3.3" fill="#FF6B70"/><circle class="bulb-c" cx="332" cy="10" r="3.5" fill="#7BF0BE"/><circle class="bulb-a" cx="388" cy="8" r="3.6" fill="#FFD15C"/></svg></div>
<div class="banner-left"><div class="banner-badge"><img src="/assets/xmas-trophy.webp" width="54" height="54" alt=""></div><div><div class="banner-eyebrow">CHRISTMAS EDITION</div><b>전도4부 달란트 현황판</b></div></div>
<div class="banner-actions">
<button type="button" id="snowBtn" class="banner-btn only-icon" aria-label="눈 효과 전환" title="눈 효과"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9.5 5.2L12 7.5l2.5-2.3M9.5 18.8L12 16.5l2.5 2.3M5 10.5l2.2-.8-.6-2.3M19 13.5l-2.2.8.6 2.3M19 10.5l-2.2-.8.6-2.3M5 13.5l2.2.8-.6 2.3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<button type="button" id="soundBtn" class="banner-btn only-icon" aria-label="알림음 전환" title="알림음"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4.5 2 6 2 6H4.5s2-1.5 2-6Z" fill="#FFD15C" fill-opacity="0.4" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 19a2 2 0 0 0 4 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
<button type="button" id="full" class="banner-btn">전체 화면</button>
<a href="/" class="banner-btn is-wallet">지갑으로 ↗</a>
</div>
</header>
<div id="goalBox"></div>
<div class="layout">
<div class="leaders">
<div class="heading"><h1><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 5h10v5.5a5 5 0 0 1-10 0V5Z" fill="#FFD15C" fill-opacity="0.55" stroke="#0F5E43" stroke-width="1.85" stroke-linejoin="round"/><path d="M7 7H4.5a2 2 0 0 0-1.9 2.3c.3 1.7 1.7 2.7 4.4 2.7M17 7h2.5a2 2 0 0 1 1.9 2.3c-.3 1.7-1.7 2.7-4.4 2.7" stroke="#0F5E43" stroke-width="1.75" stroke-linecap="round"/><path d="M12 15.5V19M8 20h8" stroke="#0F5E43" stroke-width="1.85" stroke-linecap="round"/></svg>달란트 순위</h1><small>현재 잔액 기준</small></div>
<section class="card panel"><div id="ranking" role="list" aria-label="달란트 순위">순위를 불러오는 중…</div><small id="rankNote"></small></section>
</div>
<div class="stats">
<nav><h2><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2.2" fill="#FDECEC" stroke="#D6333B" stroke-width="1.8"/><rect x="3" y="7" width="18" height="3.8" rx="1.3" fill="#D6333B" fill-opacity="0.22" stroke="#D6333B" stroke-width="1.8"/><path d="M12 7v13" stroke="#D6333B" stroke-width="1.8" stroke-linecap="round"/></svg>전체 지급 현황</h2><div id="tabs"><button data-p="7" aria-pressed="false">최근 7일</button><button data-p="30" aria-pressed="false">최근 30일</button><button data-p="all" aria-pressed="true">전체</button></div></nav>
<div class="grid">
<article class="kpi hero"><img class="hero-coin-art" src="/assets/xmas-coin.webp" width="64" height="64" alt=""><b id="label">누적 지급 달란트</b><strong id="total">—</strong><small id="today">오늘 지급량 확인 중</small></article>
<article class="kpi is-berry"><b>지급 횟수</b><strong id="count">—</strong><small id="average">건당 평균 —</small></article>
<article class="kpi is-gold"><b>받은 부서원</b><strong id="received">—</strong><progress value="0" max="100" id="meter" aria-label="지급받은 부서원 비율"></progress><small id="members">등록 인원 확인 중</small></article>
</div>
<section class="card chart-card"><div class="row"><h2 id="trend">일별 지급량</h2><small id="inspect"></small></div><div id="chart"></div><small id="hint"></small></section>
</div>
</div>
<footer class="row"><small role="status" id="status">집계 중…</small><button id="refresh">↻ 새로고침</button></footer>
<button hidden id="detail">관리자용 개인별 집계 열기</button>
<section class="card" hidden id="private"><h2>개인별 지급 현황</h2><p class="muted">관리자 전용 · 화면 공유 전에 닫아 주세요.</p><table><thead><tr><th>이름</th><th>기간 지급량</th><th>현재 잔액</th></tr></thead><tbody id="rows"></tbody></table></section>
</main>
<script>
const $=id=>document.getElementById(id),num=n=>n.toLocaleString('ko-KR'),put=(id,v)=>$(id).textContent=v
let period='all',detail=false,seq=0
function hide(){detail=false;$('private').hidden=true;$('rows').replaceChildren();put('detail','관리자용 개인별 집계 열기')}
const boardView=crypto.randomUUID()
let prevBoard,prevPeriod
function syncFxButtons(){
 if($('snowBtn'))$('snowBtn').classList.toggle('is-off',!window.xmasSnow?.isOn?.())
 if($('soundBtn'))$('soundBtn').classList.toggle('is-off',!window.xmasSound?.isOn?.())
}
$('snowBtn').onclick=()=>{window.xmasSnow?.toggle?.();syncFxButtons()}
$('soundBtn').onclick=()=>{window.xmasSound?.toggle?.();syncFxButtons()}
syncFxButtons()
function drawRanks(d,old,delta){
 const before=Array.from($('ranking').querySelectorAll('.place'),el=>el.getBoundingClientRect().top)
 const box=$('ranking'),pos=box.scrollTop
 box.replaceChildren()
 if(!d.ranking.length){let msg=document.createElement('div');msg.className='empty';msg.textContent='첫 달란트가 지급되면 순위가 표시돼요.';box.append(msg)}
 for(const u of d.ranking){
  const line=document.createElement('div');line.className='place';line.dataset.r=u.rank;line.setAttribute('role','listitem')
  const badge=document.createElement('em'),name=document.createElement('b'),points=document.createElement('strong')
  badge.textContent=u.rank+'위';name.textContent=u.name||'익명 부서원';points.textContent=num(u.balance)+' 달란트'
  line.append(badge,name,points);box.append(line)
 }
 box.scrollTop=pos
 const lines=Array.from(box.querySelectorAll('.place'))
 if(old){
  moveRanks(lines,before,old.ranking,d.ranking,null,delta>0?1900:0)
  for(const [i,u] of d.ranking.entries()){
   const prior=old.ranking.find(x=>(x.name||x.track)===(u.name||u.track))
   rollTalent(lines[i].querySelector('strong'),prior?.balance||0,u.balance,' 달란트',delta>0?1900:0)
  }
 }
 put('rankNote',d.ranking.length?(d.named?'동점자는 공동 순위로 표시돼요.':'로그인하면 부서원 이름을 볼 수 있어요.'):'')
}
function render(d){goalCard(d.goal);
 const old=prevBoard&&prevBoard.named===d.named?prevBoard:null
 const delta=old?d.credited-old.credited:0
 const same=old&&prevPeriod===period
 const heights=Array.from($('chart').children,b=>b.style.height)
 prevBoard=d;prevPeriod=period
 if(!old||!$('ranking').querySelector('.place')||JSON.stringify(old.ranking)!==JSON.stringify(d.ranking))drawRanks(d,old,delta)
 if(delta>0){award('board',delta,'달란트');window.xmasSound?.chime?.('receive')}
 put('label',period==='all'?'누적 지급 달란트':'최근 '+period+'일 지급 달란트')
 put('total',num(d.total));put('count',num(d.count)+'건');put('today','오늘 +'+num(d.daily)+' 달란트')
 put('average','건당 평균 '+(d.count?num(Math.round(d.total/d.count*10)/10):'0')+' 달란트')
 put('received',num(d.received)+'명');let ratio=d.members?Math.round(d.received*100/d.members):0
 $('meter').value=ratio;put('members','등록 '+num(d.members)+'명 중 '+ratio+'%')
 if(same&&(d.total!==old.total||d.daily!==old.daily||d.count!==old.count||d.received!==old.received)){
  rollTalent($('total'),old.total,d.total,'',delta>0?1900:0)
  for(const [key,suffix] of [['count','건'],['received','명']])if(d[key]!==old[key])rise($(key),old[key],d[key],'',suffix)
  if(d.daily!==old.daily)rise($('today'),old.daily,d.daily,'오늘 +',' 달란트')
  if(!still())$('total').parentElement.animate([{transform:'scale(1)'},{transform:'scale(1.03)',filter:'brightness(1.18)'},{transform:'scale(1)',filter:'brightness(1)'}],1000)
 }
 const long=d.trend.length>7,max=Math.max(1,...d.trend.map(x=>x[1]))
 put('trend','최근 '+d.trend.length+'일 지급량');put('inspect','단위 · 달란트')
 $('chart').replaceChildren()
 d.trend.forEach(([date,n],i)=>{
 const bar=document.createElement('button'),day=date.slice(5).replace('-','/'),desc=day+' · '+num(n)+' 달란트'
 bar.className='bar';bar.style.height=(n?Math.max(3,85*n/max):1.2)+'%';bar.title=desc;bar.setAttribute('aria-label',desc)
 if(!n)bar.style.background='#E6E3DC'
 if(!long||i%7===0&&i<27||i===29){const t=document.createElement('span');t.textContent=day;bar.append(t)}
 if(!long&&n&&n<10000){let t=document.createElement('i');t.textContent=num(n);bar.append(t)}
 bar.onclick=bar.onfocus=bar.onmouseenter=()=>put('inspect',desc);$('chart').append(bar)
 if(!still()&&(!same||heights[i]!==bar.style.height))bar.animate([{height:same?heights[i]||'0%':'0%'},{height:bar.style.height}],{duration:780,delay:same?0:i*13,easing:'ease-out',fill:'backwards'})
 })
 put('hint',d.trend.some(x=>x[1])?'막대를 선택하면 해당 날짜의 지급량이 표시돼요.':'이 기간에는 지급 내역이 없어요.')
 if(detail&&d.people){
 $('rows').replaceChildren()
 if(!d.people.length){const c=$('rows').insertRow().insertCell();c.colSpan=3;c.textContent='아직 달란트를 받은 부서원이 없어요.'}
 for(let u of d.people){let r=$('rows').insertRow();for(let x of [u.name,num(u.amount),num(u.balance)])r.insertCell().textContent=x}
 $('private').hidden=false;put('detail','개인별 집계 닫기')
 }
}
async function update(){
 const id=++seq
 try{
 const res=await fetch('/board/data?period='+period,{cache:'no-store',signal:AbortSignal.timeout?.(10000),method:detail?'POST':'GET',headers:sessionStorage.talentKey?{Authorization:'Bearer '+sessionStorage.talentKey}:{'X-Board-View':boardView}})
 if(id!==seq)return
 if(res.status===403){hide();throw Error('관리자로 다시 로그인해 주세요.')}
 if(!res.ok)throw Error('연결 실패 · 이전 집계가 남아 있을 수 있어요.')
 const d=await res.json();if(id!==seq)return
 if(d.waiting)throw Error('관리자 최초 설정 후 집계가 시작돼요.')
 $('detail').hidden=!d.admin&&!detail;render(d);$('status').className='';put('status','● '+new Date(d.now).toLocaleTimeString('ko-KR',{timeZone:'Asia/Seoul'})+' 기준 · 한국 시간 · 5초마다 갱신')
 }catch(e){if(id===seq){hide();put('ranking','순위를 불러오지 못했어요.');put('rankNote','');$('status').className='err';put('status',e.name==='Error'?e.message:'연결을 확인하고 다시 시도해 주세요.')}}
}
$('tabs').onclick=e=>{if(!e.target.dataset.p)return;period=e.target.dataset.p;for(const b of $('tabs').children)b.setAttribute('aria-pressed',String(b.dataset.p===period));$('private').hidden=true;update()}
$('refresh').onclick=update
$('detail').hidden=true
$('detail').onclick=()=>{if(detail){hide();seq++}else{detail=true;update()}}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=()=>{hide();seq++;if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){hide();seq++}else update()})
window.onpagehide=()=>{seq++;hide();$('ranking').replaceChildren()};window.onpageshow=e=>{if(e.persisted)update()}
update();setInterval(()=>{if(!document.hidden)update()},5000)
</script></body></html>`
