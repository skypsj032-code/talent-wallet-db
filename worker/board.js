import {goals} from './goals.js'
import {stats,visibleData} from './operations.js'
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
 const result={credited:d.logs.reduce((v,x)=>v+x.n,0),...(d.team?{team:d.team}:{}),unit:d.unit||'달란트',total,count,daily,members:members.length,received:amounts.size,trend:[...series],now}
 const sorted=members.filter(u=>u.bal>0).sort((a,b)=>b.bal-a.bal)
 let rank=0
 result.ranking=sorted.map((u,i)=>{
  if(!i||sorted[i-1].bal!==u.bal)rank=i+1
  return {rank,balance:u.bal,...(named?{name:u.name}:{})}
 })
 result.named=named
 if(privateView)result.people=members.filter(u=>u.bal>0||(amounts.get(u.id)||0)>0).map(u=>({name:u.name,amount:amounts.get(u.id)||0,balance:u.bal})).sort((a,b)=>b.amount-a.amount)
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
  let row
  try{row=await env.DB.prepare('SELECT v FROM wallet WHERE k=1').first()}catch(e){if(!String(e).includes('no such table'))throw e}
  if(!row)return reply({waiting:true})
  const d=JSON.parse(row.v),now=Date.now()
  if(privateView){
   const key=request.headers.get('Authorization')?.replace(/^Bearer /,'')
   if(!key||d.sid[key]?.id!=='admin'||!(d.sid[key].end>now))return reply({},403)
  }
  const session=d.sid[request.headers.get('Authorization')?.replace(/^Bearer /,'')]
  const viewer=session?.end>now?d.users.find(u=>u.id===session.id):null
  const named=Boolean(d.publicNames||viewer),view=visibleData(d,viewer)
  const result=summary(view,url.searchParams.get('period'),now,privateView,named)
  result.goal=stats(view,now).goal
  result.publicNames=Boolean(d.publicNames)
  if(!named){
   const seed=(request.headers.get('X-Board-View')||'').slice(0,48)
   const rows=view.users.slice(1).filter(u=>u.bal>0).sort((a,b)=>b.bal-a.bal)
   await Promise.all(rows.map(async(u,i)=>{
    const bytes=new TextEncoder().encode(seed+':'+u.id)
    result.ranking[i].track=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)))).slice(0,20)
   }))
  }
  result.admin=viewer?.id==='admin'
  return reply(result)
 }catch{return reply({},503)}
}
const page=`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>전도4부 달란트 현황판 · 성탄절 에디션</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='28' fill='%230F5E43' stroke='%2317201C' stroke-width='2.5'/%3E%3Ccircle cx='32' cy='32' r='21' fill='%23FFD15C' stroke='%2317201C' stroke-width='2'/%3E%3Cpath d='M32 13l3.6 13.4L49 32l-13.4 3.6L32 51l-3.6-15.4L15 32l13.4-5.6z' fill='%23FFFDF6' stroke='%2317201C' stroke-width='2' stroke-linejoin='round'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
:root{--paper:#FFFDF8;--card:#FFFFFF;--tint:#F6F3EC;--rule:#E4DFD4;--ink:#141C19;--ink-2:#515C56;--ink-3:#8A948E;--red:#E0353B;--red-hero:#D63936;--red-wash:#FFF1F0;--green:#0E6B4B;--green-deep:#0F3D2E;--green-wash:#EAF6F0;--cobalt:#2254C5;--cobalt-wash:#EEF3FF;--gold:#E6A419;--gold-bright:#FFD447;--gold-wash:#FFF8DF;--gold-ink:#8A5300}
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;background-color:var(--paper);background-image:radial-gradient(ellipse 60% 42% at 6% 0%,rgba(14,107,75,.06),transparent 65%),radial-gradient(ellipse 55% 40% at 94% 6%,rgba(34,84,197,.05),transparent 65%),radial-gradient(ellipse 60% 42% at 88% 96%,rgba(224,53,59,.05),transparent 65%);color:var(--ink);font:15.5px/1.55 'Pretendard Variable',Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif;letter-spacing:-.025em;font-variant-numeric:tabular-nums;word-break:keep-all}
main{position:relative;z-index:2;max-width:1440px;margin:0 auto;padding:clamp(14px,2.2vw,26px) clamp(14px,3vw,42px) 44px}
a{color:inherit;text-decoration:none}
button,a.banner-btn{cursor:pointer;font:inherit;border:none;border-radius:10px;padding:8px 14px;font-weight:720;transition:transform .14s,background-color .16s,border-color .16s}
button:active{transform:scale(.98)}
button:focus-visible,a:focus-visible{outline:2.5px solid var(--cobalt);outline-offset:2px}

/* Luminous Snow-Paper Broadcast Header */
.board-banner{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:12px 18px;border-radius:20px;background:var(--card);border:1.5px solid var(--rule);box-shadow:0 1px 2px rgba(20,28,25,.04),0 10px 26px -14px rgba(20,28,25,.07);margin-bottom:14px}
.banner-left{display:flex;align-items:center;gap:14px;min-width:0}
.banner-art{width:58px;height:58px;object-fit:contain;flex-shrink:0}
.banner-eyebrow{font-size:11px;font-weight:800;letter-spacing:.16em;color:var(--red);margin-bottom:2px}
.banner-left b{display:block;font-size:clamp(20px,2.3vw,26px);font-weight:860;letter-spacing:-.035em;line-height:1.15;color:var(--ink)}
.banner-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.banner-btn{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 13px;border-radius:10px;background:var(--tint);border:1px solid var(--rule);color:var(--ink);font-size:13px;font-weight:720;white-space:nowrap}
.banner-btn:hover{background:#EDE8DC;border-color:#CEC7B8}
.banner-btn.only-icon{width:36px;padding:0;justify-content:center}
.banner-btn.is-off{color:var(--ink-3);opacity:.7}
.banner-btn.is-public{background:var(--green-wash);border-color:rgba(14,107,75,.28);color:var(--green)}
.banner-btn.is-wallet{background:var(--ink);border-color:var(--ink);color:#FFFFFF;font-weight:760}
.banner-btn.is-wallet:hover{background:#26332D}
.banner-btn svg{width:16px;height:16px;flex-shrink:0}

/* Stretched Widescreen 2-Column Layout */
.layout{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;margin-top:6px;align-items:stretch}.layout>*{min-width:0}
@media(min-width:980px){.layout{grid-template-columns:minmax(360px,.48fr) minmax(0,1fr)}}
.leaders{display:flex;flex-direction:column}
.stats{display:flex;flex-direction:column}
.heading,nav{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 10px;min-height:38px}
.heading h1,nav h2{font-size:clamp(19px,1.8vw,24px);font-weight:840;letter-spacing:-.035em;margin:0;display:inline-flex;align-items:center;gap:8px}
.heading h1 svg,nav h2 svg{width:22px;height:22px;flex-shrink:0}
small,.muted{font-size:13px;color:var(--ink-2)}

/* Leaderboard Card (Stretches Full Column Height) */
section.card,article.kpi{background:var(--card);border:1.5px solid var(--rule);border-radius:20px;box-shadow:0 1px 2px rgba(20,28,25,.04),0 10px 26px -14px rgba(20,28,25,.08);min-width:0}
.panel{padding:16px;flex:1;display:flex;flex-direction:column}
.panel>small{display:block;padding:10px 4px 2px}
#ranking{overflow:auto;max-height:clamp(260px,54vh,680px);scrollbar-width:thin}
@media(min-width:980px){#ranking{max-height:clamp(420px,56vh,720px)}}
.place{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:10px;border-bottom:1px solid var(--rule);padding:12px 10px;font-size:clamp(15px,1.15vw,18px);border-radius:12px;margin:2px 0}
.place:last-child{border-bottom:none}
.place b{overflow-wrap:anywhere;font-weight:730}
.place strong{font-size:1.08em;font-weight:800;color:var(--gold-ink);white-space:nowrap}
.place em{font-style:normal;font-weight:820;text-align:center;background:var(--tint);color:var(--ink-2);border-radius:8px;padding:4px 0;font-size:12.5px}
.place[data-r="1"]{background:var(--green-deep);color:#FFFFFF;padding:16px 12px;margin-bottom:6px;border:0;box-shadow:0 8px 20px -10px rgba(15,61,46,.38)}
.place[data-r="1"] em{background:var(--gold-bright);color:#141C19}
.place[data-r="1"] strong{color:var(--gold-bright)}
.place[data-r="2"]{background:var(--cobalt-wash);border-bottom-color:transparent}
.place[data-r="2"] b{color:#142B66}
.place[data-r="2"] em{background:var(--cobalt);color:#FFFFFF}
.place[data-r="3"]{background:var(--red-wash);border-bottom-color:transparent}
.place[data-r="3"] b{color:#7A191F}
.place[data-r="3"] em{background:var(--red);color:#FFFFFF}
.empty{padding:36px 12px;text-align:center;color:var(--ink-2);font-size:15px}
.empty:before{content:"";display:block;width:142px;height:142px;margin:0 auto 14px;background:center/contain no-repeat url("/assets/xmas-trophy.webp")}
.board-cheer-pad{margin-top:auto;padding:12px 14px;border-radius:12px;background:var(--paper);border:1.5px dashed #D8D1C2;color:var(--ink-2);font-size:12.5px;font-weight:620;display:flex;align-items:center;justify-content:space-between;gap:8px}
.board-cheer-pad b{color:var(--red)}

/* Right Stats Column */
#tabs{display:inline-flex;background:var(--tint);border:1px solid var(--rule);border-radius:11px;padding:3px;gap:3px;max-width:100%}
#tabs button{background:transparent;color:var(--ink-2);font-size:13px;font-weight:680;padding:7px 12px;border-radius:8px;white-space:nowrap}
#tabs button[aria-pressed=true]{background:var(--ink);color:#FFFFFF}
.grid{display:grid;gap:14px;grid-template-columns:minmax(0,1.38fr) repeat(2,minmax(0,1fr))}
article.kpi{padding:16px 18px}
.kpi-head-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.kpi-stamp{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;flex-shrink:0}
.kpi-stamp svg{width:16px;height:16px}
.kpi-stamp.is-cobalt{background:var(--cobalt-wash);color:var(--cobalt)}
.kpi-stamp.is-green{background:var(--green-wash);color:var(--green)}
article.kpi b{font-size:13.5px;color:var(--ink-2);font-weight:740}
article.kpi strong{display:block;font-size:clamp(25px,2.3vw,38px);font-weight:850;letter-spacing:-.035em;line-height:1.18;margin:6px 0 4px;overflow-wrap:anywhere}
article.kpi.hero{padding:0;overflow:hidden;border-color:#D2B9B4;display:grid;grid-template-columns:minmax(0,1fr) 96px;align-items:stretch}
.kpi-main{background:var(--red-hero);color:#FFFFFF;padding:16px 16px 15px;min-width:0}
article.kpi.hero .kpi-main b{color:rgba(255,255,255,.94)}
article.kpi.hero .kpi-main strong{color:#FFFFFF}
article.kpi.hero .kpi-main small{display:inline-block;padding:2px 8px;border-radius:6px;background:rgba(255,255,255,.18);color:var(--gold-bright);font-size:12.5px;font-weight:760}
.kpi-stub{position:relative;background:#FFF9EC;border-left:1.5px dashed rgba(20,28,25,.18);display:grid;place-items:center;padding:8px}
.kpi-stub:before,.kpi-stub:after{content:'';position:absolute;left:-7px;width:12px;height:12px;border-radius:999px;background:var(--paper)}
.kpi-stub:before{top:-7px}
.kpi-stub:after{bottom:-7px}
.kpi-stub img{width:74px;height:74px;object-fit:contain;pointer-events:none}
progress#meter{display:block;width:100%;height:9px;margin:8px 0 5px;appearance:none;-webkit-appearance:none;border:none;border-radius:6px;background:var(--tint);overflow:hidden}
progress#meter::-webkit-progress-bar{background:var(--tint);border-radius:6px}
progress#meter::-webkit-progress-value{background:linear-gradient(90deg,var(--cobalt),var(--green));border-radius:6px}
progress#meter::-moz-progress-bar{background:linear-gradient(90deg,var(--cobalt),var(--green));border-radius:6px}

/* Daily Chart with Y-Axis Scale */
.chart-card{margin-top:14px;padding:clamp(16px,2vw,22px);flex:1;display:flex;flex-direction:column}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.chart-card h2{margin:0;font-size:17px;font-weight:820}
#inspect{padding:3px 9px;border-radius:7px;background:var(--tint);color:var(--ink-2);font-size:12.5px;font-weight:720}
.chart-stage{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:stretch;margin:20px 0 30px}
#chartY{height:clamp(155px,22vh,250px);display:flex;flex-direction:column;justify-content:space-between;text-align:right;font-size:11px;font-weight:660;color:var(--ink-3);padding-right:2px;user-select:none}
#chart{height:clamp(155px,22vh,250px);display:flex;gap:clamp(3px,.55vw,10px);align-items:end;border-bottom:1.5px solid var(--rule);background:repeating-linear-gradient(to top,var(--tint) 0 1px,transparent 1px 25%)}
.bar{flex:1;min-width:0;position:relative;cursor:pointer;background:var(--cobalt);padding:0;border-radius:6px 6px 0 0}
.bar:last-child{background:var(--red)}
.bar:hover,.bar:focus{background:var(--green)}
.bar span,.bar i{white-space:nowrap;position:absolute;left:50%;transform:translateX(-50%);font-size:11.5px;color:var(--ink-2);top:calc(100% + 7px);font-style:normal}
.bar i{top:auto;bottom:calc(100% + 4px);font-weight:800;color:var(--ink)}

footer.row{margin-top:20px;padding-top:12px;border-top:1px solid var(--rule)}
#status{display:inline-flex;align-items:center;gap:6px;color:var(--green);font-weight:680}
#status.err{color:var(--red)}
#refresh{background:var(--card);border:1px solid var(--rule);color:var(--ink);padding:8px 14px;font-size:13px}
#refresh:hover{background:var(--tint)}
#detail{margin-top:16px;background:var(--ink);color:#FFFFFF;padding:10px 18px}
#private{margin-top:14px;padding:20px}
table{border-collapse:collapse;width:100%}td,th{text-align:right;border-bottom:1px solid var(--rule);padding:12px 6px}td:first-child,th:first-child{text-align:left}

@media(max-width:720px){
 .board-banner{padding:12px 14px}
 .banner-art{width:46px;height:46px}
 .grid{grid-template-columns:1fr 1fr;gap:10px}
 article.kpi.hero{grid-column:1/-1}
 #tabs{width:100%}#tabs button{flex:1;padding:7px 6px;font-size:12.5px}
 .place{grid-template-columns:40px minmax(0,1fr) auto;padding:11px 8px}
 .bar i{font-size:10px}
}
</style></head><body><main>
<header class="board-banner">
<div class="banner-left"><img class="banner-art" src="/assets/xmas-trophy.webp" width="58" height="58" alt=""><div><div class="banner-eyebrow">2026 CHRISTMAS LIVE BOARD</div><b id="boardTitle">전도4부 달란트 현황판</b></div></div>
<div class="banner-actions">
<button type="button" id="anonBtn" class="banner-btn" hidden>익명 모드</button>
<button type="button" id="snowBtn" class="banner-btn only-icon" aria-label="눈 효과 전환" title="눈 효과"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9.5 5.2L12 7.5l2.5-2.3M9.5 18.8L12 16.5l2.5 2.3M5 10.5l2.2-.8-.6-2.3M19 13.5l-2.2.8.6 2.3M19 10.5l-2.2-.8.6-2.3M5 13.5l2.2.8-.6 2.3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<button type="button" id="soundBtn" class="banner-btn only-icon" aria-label="알림음 전환" title="알림음"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4.5 2 6 2 6H4.5s2-1.5 2-6Z" fill="#FFD447" fill-opacity="0.5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 19a2 2 0 0 0 4 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
<button type="button" id="full" class="banner-btn">전체 화면</button>
<a href="/" class="banner-btn is-wallet">지갑으로 ↗</a>
</div>
</header>
<div id="goalBox"></div>
<div class="layout">
<div class="leaders">
<div class="heading"><h1><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 5h10v5.5a5 5 0 0 1-10 0V5Z" fill="#FFD447" fill-opacity="0.55" stroke="#0E6B4B" stroke-width="1.85" stroke-linejoin="round"/><path d="M7 7H4.5a2 2 0 0 0-1.9 2.3c.3 1.7 1.7 2.7 4.4 2.7M17 7h2.5a2 2 0 0 1 1.9 2.3c-.3 1.7-1.7 2.7-4.4 2.7" stroke="#0E6B4B" stroke-width="1.75" stroke-linecap="round"/><path d="M12 15.5V19M8 20h8" stroke="#0E6B4B" stroke-width="1.85" stroke-linecap="round"/></svg>달란트 순위</h1><small>현재 잔액 기준</small></div>
<section class="card panel"><div id="ranking" role="list" aria-label="달란트 순위">순위를 불러오는 중…</div><small id="rankNote"></small><div class="board-cheer-pad" id="rankPad" hidden><span><b>✦</b> 달란트를 받으면 실시간으로 순위가 올라가요</span><span id="rankMembersBadge"></span></div></section>
</div>
<div class="stats">
<nav><h2><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2.2" fill="#FFF1F0" stroke="#E0353B" stroke-width="1.85"/><rect x="3" y="7" width="18" height="3.8" rx="1.2" fill="#FFD447" fill-opacity="0.45" stroke="#E0353B" stroke-width="1.85"/><path d="M12 7v13" stroke="#E0353B" stroke-width="1.85" stroke-linecap="round"/></svg>전체 지급 현황</h2><div id="tabs"><button data-p="7" aria-pressed="false">최근 7일</button><button data-p="30" aria-pressed="false">최근 30일</button><button data-p="all" aria-pressed="true">전체</button></div></nav>
<div class="grid">
<article class="kpi hero"><div class="kpi-main"><b id="label">누적 지급 달란트</b><strong id="total">—</strong><small id="today">오늘 지급량 확인 중</small></div><div class="kpi-stub"><img src="/assets/xmas-coin.webp" width="74" height="74" alt=""></div></article>
<article class="kpi"><div class="kpi-head-row"><b>지급 횟수</b><span class="kpi-stamp is-cobalt" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M11 3l1.7 5.3L18 10l-5.3 1.7L11 17l-1.7-5.3L4 10l5.3-1.7L11 3Z" fill="#FFD447" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></span></div><strong id="count">—</strong><small id="average">건당 평균 —</small></article>
<article class="kpi"><div class="kpi-head-row"><b>받은 부서원</b><span class="kpi-stamp is-green" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="10" cy="8.5" r="3.2" stroke="currentColor" stroke-width="1.8"/><path d="M4 19c.6-3 2.8-4.7 6-4.7s5.4 1.7 6 4.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span></div><strong id="received">—</strong><progress value="0" max="100" id="meter" aria-label="지급받은 부서원 비율"></progress><small id="members">등록 인원 확인 중</small></article>
</div>
<section class="card chart-card"><div class="row"><h2 id="trend">일별 지급량</h2><small id="inspect"></small></div><div class="chart-stage"><div id="chartY" aria-hidden="true"><span>—</span><span>—</span><span>0</span></div><div id="chart"></div></div><small id="hint"></small></section>
</div>
</div>
<footer class="row"><small role="status" id="status">집계 중…</small><button id="refresh">↻ 새로고침</button></footer>
<button hidden id="detail">관리자용 개인별 집계 열기</button>
<section class="card" hidden id="private"><h2>개인별 지급 현황</h2><p class="muted">관리자 전용 · 화면 공유 전에 닫아 주세요.</p><table><thead><tr><th>이름</th><th>기간 지급량</th><th>현재 잔액</th></tr></thead><tbody id="rows"></tbody></table></section>
</main>
<script>
const $=id=>document.getElementById(id),num=n=>n.toLocaleString('ko-KR'),put=(id,v)=>$(id).textContent=v
let period='all',detail=false,seq=0,localMask=false,anonBusy=false
function hide(){detail=false;$('private').hidden=true;$('rows').replaceChildren();put('detail','관리자용 개인별 집계 열기')}
const boardView=crypto.randomUUID()
let prevBoard,prevPeriod
function syncFxButtons(){
 if($('snowBtn'))$('snowBtn').classList.toggle('is-off',!window.xmasSnow?.isOn?.())
 if($('soundBtn'))$('soundBtn').classList.toggle('is-off',!window.xmasSound?.isOn?.())
}
function syncAnonBtn(d){
 const b=$('anonBtn');if(!b||!d){if(b)b.hidden=true;return}
 b.hidden=false
 if(d.admin){
  b.textContent=d.publicNames?'익명 켜기':'익명 끄기'
  b.classList.toggle('is-public',Boolean(d.publicNames))
  b.title=''
 }else if(d.named){
  b.textContent=localMask?'실명 보기':'익명 보기'
  b.classList.toggle('is-public',!localMask)
  b.title=''
 }else{
  b.textContent='익명 모드'
  b.classList.remove('is-public')
  b.title='로그인하면 실명을 볼 수 있어요'
 }
}
$('snowBtn').onclick=()=>{window.xmasSnow?.toggle?.();syncFxButtons()}
$('soundBtn').onclick=()=>{window.xmasSound?.toggle?.();syncFxButtons()}
syncFxButtons()
$('anonBtn').onclick=async()=>{
 if(!prevBoard||anonBusy)return
 if(prevBoard.admin&&sessionStorage.talentKey){
  anonBusy=true;$('anonBtn').disabled=true
  try{
   const next=!prevBoard.publicNames
   const out=await(await fetch('/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op:'boardPublic',key:sessionStorage.talentKey,token:crypto.randomUUID(),publicNames:next})})).json()
   if(out.error){$('status').className='err';put('status',out.error);return}
   await update()
  }finally{anonBusy=false;$('anonBtn').disabled=false}
 }else if(prevBoard.named){
  localMask=!localMask
  drawRanks(prevBoard,null,0)
  syncAnonBtn(prevBoard)
 }else{
  const noteMsg='익명 모드예요 · 지갑에서 로그인하면 실명을 볼 수 있고, 관리자는 익명을 끌 수 있어요.'
  put('rankNote',noteMsg);$('status').className='';put('status',noteMsg)
 }
}
function drawRanks(d,old,delta){
 const before=Array.from($('ranking').querySelectorAll('.place'),el=>el.getBoundingClientRect().top)
 const box=$('ranking'),pos=box.scrollTop,masked=d.admin?!d.publicNames:localMask,unit=d.unit||'달란트'
 box.replaceChildren()
 if(!d.ranking.length){let msg=document.createElement('div');msg.className='empty';msg.textContent='첫 '+unit+'가 지급되면 순위가 표시돼요.';box.append(msg)}
 for(const u of d.ranking){
  const line=document.createElement('div');line.className='place';line.dataset.r=u.rank;line.setAttribute('role','listitem')
  const badge=document.createElement('em'),name=document.createElement('b'),points=document.createElement('strong')
  badge.textContent=u.rank+'위';name.textContent=(!masked&&u.name)?u.name:'익명 부서원';points.textContent=num(u.balance)+' '+unit
  line.append(badge,name,points);box.append(line)
 }
 box.scrollTop=pos
 const lines=Array.from(box.querySelectorAll('.place'))
 if(old){
  moveRanks(lines,before,old.ranking,d.ranking,null,delta>0?1900:0)
  for(const [i,u] of d.ranking.entries()){
   const prior=old.ranking.find(x=>(x.name||x.track)===(u.name||u.track))
   rollTalent(lines[i].querySelector('strong'),prior?.balance||0,u.balance,' '+unit,delta>0?1900:0)
  }
 }
 put('rankNote',d.ranking.length?(masked?(d.admin?'익명 모드가 켜져 있어요. 상단 "익명 끄기"로 실명을 공개할 수 있어요.':'익명 모드가 켜져 있어요.'):d.named?'동점자는 공동 순위로 표시돼요.':'로그인하면 부서원 이름을 볼 수 있어요.'):'')
 const pad=$('rankPad')
 if(pad){pad.hidden=d.ranking.length>4||!d.ranking.length;put('rankMembersBadge',num(d.members)+'명 중 '+num(d.ranking.length)+'명')}
}
function render(d){
 const unit=d.unit||'달란트'
 if(d.team&&$('boardTitle'))put('boardTitle',d.team+' '+unit+' 현황판')
 goalCard(d.goal,unit);syncAnonBtn(d);
 const old=prevBoard&&prevBoard.named===d.named&&prevBoard.publicNames===d.publicNames?prevBoard:null
 const delta=old?d.credited-old.credited:0
 const same=old&&prevPeriod===period
 const heights=Array.from($('chart').children,b=>b.style.height)
 prevBoard=d;prevPeriod=period
 if(!old||old.publicNames!==d.publicNames||old.unit!==d.unit||!$('ranking').querySelector('.place')||JSON.stringify(old.ranking)!==JSON.stringify(d.ranking))drawRanks(d,old,delta)
 if(delta>0){award('board',delta,unit);window.xmasSound?.chime?.('receive')}
 put('label',period==='all'?'누적 지급 '+unit:'최근 '+period+'일 지급 '+unit)
 put('total',num(d.total));put('count',num(d.count)+'건');put('today','오늘 +'+num(d.daily)+' '+unit)
 put('average','건당 평균 '+(d.count?num(Math.round(d.total/d.count*10)/10):'0')+' '+unit)
 put('received',num(d.received)+'명');let ratio=d.members?Math.round(d.received*100/d.members):0
 $('meter').value=ratio;put('members','등록 '+num(d.members)+'명 중 '+ratio+'%')
 if(same&&(d.total!==old.total||d.daily!==old.daily||d.count!==old.count||d.received!==old.received)){
  rollTalent($('total'),old.total,d.total,'',delta>0?1900:0)
  for(const [key,suffix] of [['count','건'],['received','명']])if(d[key]!==old[key])rise($(key),old[key],d[key],'',suffix)
  if(d.daily!==old.daily)rise($('today'),old.daily,d.daily,'오늘 +',' '+unit)
  if(!still())$('total').parentElement.animate([{transform:'scale(1)'},{transform:'scale(1.03)',filter:'brightness(1.12)'},{transform:'scale(1)',filter:'brightness(1)'}],1000)
 }
 const long=d.trend.length>7,rawMax=Math.max(0,...d.trend.map(x=>x[1])),max=Math.max(1,rawMax),ceil=long?96:84
 put('trend','최근 '+d.trend.length+'일 지급량');put('inspect','단위 · '+unit)
 const yBox=$('chartY')
 if(yBox){yBox.replaceChildren();for(const val of (rawMax===0?['—','','0']:rawMax===1?['1','','0']:[num(rawMax),num(Math.round(rawMax/2)),'0'])){const s=document.createElement('span');s.textContent=val;yBox.append(s)}}
 $('chart').replaceChildren()
 d.trend.forEach(([date,n],i)=>{
 const bar=document.createElement('button'),day=date.slice(5).replace('-','/'),desc=day+' · '+num(n)+' '+unit
 bar.className='bar';bar.style.height=(n?Math.max(4,ceil*n/max):1.5)+'%';bar.title=desc;bar.setAttribute('aria-label',desc)
 if(!n)bar.style.background='#EAE4D7'
 if(!long||i%7===0&&i<27||i===29){const t=document.createElement('span');t.textContent=day;bar.append(t)}
 if(!long&&n&&n<10000){let t=document.createElement('i');t.textContent=num(n);bar.append(t)}
 bar.onclick=bar.onfocus=bar.onmouseenter=()=>put('inspect',desc);$('chart').append(bar)
 if(!still()&&(!same||heights[i]!==bar.style.height))bar.animate([{height:same?heights[i]||'0%':'0%'},{height:bar.style.height}],{duration:780,delay:same?0:i*13,easing:'ease-out',fill:'backwards'})
 })
 put('hint',d.trend.some(x=>x[1])?'막대를 선택하면 해당 날짜의 지급량이 표시돼요.':'이 기간에는 지급 내역이 없어요.')
 if(detail&&d.people){
 $('rows').replaceChildren()
 if(!d.people.length){const c=$('rows').insertRow().insertCell();c.colSpan=3;c.textContent='아직 '+unit+'를 받은 부서원이 없어요.'}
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
