const day=t=>new Date(t+32400000).toISOString().slice(0,10)
export function summary(d,period,now,privateView){
 const today=day(now),days=period==='7'?7:30
 const dates=Array.from({length:days},(_,i)=>day(now-(days-1-i)*86400000))
 const start=period==='all'?'':dates[0]
 const members=d.users.slice(1), amounts=new Map(), series=new Map(dates.map(k=>[k,0]))
 let total=0,count=0,daily=0
 for(const x of d.logs){
  const k=day(x.t)
  if(k<start||k>today)continue
  total+=x.n;count++
  if(k===today)daily+=x.n
  if(series.has(k))series.set(k,series.get(k)+x.n)
  amounts.set(x.id,(amounts.get(x.id)||0)+x.n)
 }
 const result={total,count,daily,members:members.length,received:amounts.size,trend:[...series],now}
 if(privateView)result.people=members.filter(u=>u.bal>0).map(u=>({name:u.name,amount:amounts.get(u.id)||0,balance:u.bal})).sort((a,b)=>b.amount-a.amount)
 return result
}
export async function board(request,env){
 const url=new URL(request.url)
 const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'}
 if(url.pathname!='/board/data')return new Response(page,{headers:{...headers,'Content-Type':'text/html;charset=UTF-8'}})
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
  const result=summary(d,url.searchParams.get('period'),now,privateView)
  if(!privateView){const token=request.headers.get('Authorization')?.replace(/^Bearer /,'')
  result.admin=!!(token&&d.sid[token]?.id==='admin'&&d.sid[token]?.end>now)}
  return reply(result)
 }catch{return reply({},503)}
}
const page=`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>달란트 현황판</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f3f5f9;color:#162641;font:16px/1.5 Pretendard,system-ui,sans-serif;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
main{max-width:1200px;margin:auto;padding:30px 4%}header,nav,.row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}a{color:inherit;text-decoration:none}b{font-weight:750}button,a{cursor:pointer;font:inherit;border:none;border-radius:10px;background:white;padding:9px 14px;color:#314462}button[aria-pressed=true]{background:#172e51;color:white}button:focus-visible,a:focus-visible{outline:3px solid #cf8514}
h1{font-size:clamp(26px,4vw,42px);margin:4px 0}h2{font-size:19px;margin:0}small,.muted{font-size:14px;color:#586b86}nav{margin:26px 0 18px}nav div{background:white;border-radius:13px;padding:4px}
.grid{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:16px}
section,article{background:white;border:1px solid #e4e9f2;border-radius:22px;padding:clamp(16px,2.5vw,30px);min-width:0}
section{margin-top:16px}article strong{display:block;font-size:clamp(30px,4vw,52px);line-height:1.45;overflow-wrap:anywhere}
.hero{background:radial-gradient(ellipse at right top,#355786,transparent 65%),#102546;color:white;border:none}.hero small{color:#ffda8f}
progress{width:100%;height:12px;accent-color:#177b68}#chart{height:235px;display:flex;gap:clamp(2px,1vw,16px);align-items:end;border-bottom:1px solid #d7dfeb;background:repeating-linear-gradient(to top,#edf1f6 0 1px,transparent 1px 25%);margin:28px 0 38px}
.bar{flex:1;min-width:0;position:relative;cursor:pointer;background:#31598c;padding:0;border-radius:7px 7px 0 0}.bar:last-child{background:#d79933}.bar:hover,.bar:focus{background:#168575}.bar span,.bar i{white-space:nowrap;position:absolute;left:50%;transform:translateX(-50%);font:13px system-ui;color:#50647e;top:calc(100% + 6px)}.bar i{top:auto;bottom:calc(100% + 3px);font-weight:bold}
table{border-collapse:collapse;width:100%}td,th{text-align:right;border-bottom:1px solid #edf1f6;padding:12px 4px}td:first-child,th:first-child{text-align:left}
footer{margin:20px 0}#status{color:#116854}#status.err{color:#a43928}
@media(max-width:720px){main{padding:18px 4%}.grid{grid-template-columns:1fr 1fr;gap:10px}.hero{grid-column:1/-1}.row{gap:6px}button,a{font-size:14px;padding:9px 10px}#chart{height:160px;gap:3px}.bar i{font-size:11px}small{font-size:13px}nav{margin:16px 0}article strong{font-size:28px}.hero strong{font-size:40px}}
</style>
<main>
<header><b>✦　달란트 지갑</b><div><button id="full">전체 화면</button> <a href="/">지갑으로 ↗</a></div></header>
<nav><h1>전체 지급 현황</h1><div id="tabs"><button data-p="7" aria-pressed="false">최근 7일</button><button data-p="30" aria-pressed="false">최근 30일</button><button data-p="all" aria-pressed="true">전체</button></div></nav>
<div class="grid">
<article class="hero"><b id="label">누적 지급 달란트</b><strong id="total">—</strong><small id="today">오늘 지급량 확인 중</small></article>
<article><b>지급 횟수</b><strong id="count">—</strong><small id="average">건당 평균 —</small></article>
<article><b>받은 부서원</b><strong id="received">—</strong><progress value="0" max="100" id="meter" aria-label="지급받은 부서원 비율"></progress><br><small id="members">등록 인원 확인 중</small></article>
</div>
<section><div class="row"><h2 id="trend">일별 지급량</h2><small id="inspect"></small></div><div id="chart"></div><small id="hint"></small></section>
<footer class="row"><small role="status" id="status">집계 중…</small><button id="refresh">↻ 새로고침</button></footer>
<button hidden id="detail">관리자용 개인별 집계 열기</button>
<section hidden id="private"><h2>개인별 지급 현황</h2><p class="muted">관리자 전용 · 화면 공유 전에 닫아 주세요.</p><table><thead><tr><th>이름</th><th>기간 지급량</th><th>현재 잔액</th></tr></thead><tbody id="rows"></tbody></table></section>
</main>
<script>
const $=id=>document.getElementById(id),num=n=>n.toLocaleString('ko-KR'),put=(id,v)=>$(id).textContent=v
let period='all',detail=false,seq=0
function hide(){detail=false;$('private').hidden=true;$('rows').replaceChildren();put('detail','관리자용 개인별 집계 열기')}
function render(d){
 put('label',period==='all'?'누적 지급 달란트':'최근 '+period+'일 지급 달란트')
 put('total',num(d.total));put('count',num(d.count)+'건');put('today','오늘 +'+num(d.daily)+' 달란트')
 put('average','건당 평균 '+(d.count?num(Math.round(d.total/d.count*10)/10):'0')+' 달란트')
 put('received',num(d.received)+'명');let ratio=d.members?Math.round(d.received*100/d.members):0
 $('meter').value=ratio;put('members','등록 '+num(d.members)+'명 중 '+ratio+'%')
 const long=d.trend.length>7,max=Math.max(1,...d.trend.map(x=>x[1]))
 put('trend','최근 '+d.trend.length+'일 지급량');put('inspect','단위 · 달란트')
 $('chart').replaceChildren()
 d.trend.forEach(([date,n],i)=>{
 const bar=document.createElement('button'),day=date.slice(5).replace('-','/'),desc=day+' · '+num(n)+' 달란트'
 bar.className='bar';bar.style.height=(n?Math.max(3,85*n/max):1.2)+'%';bar.title=desc;bar.setAttribute('aria-label',desc)
 if(!n)bar.style.background='#dce4ef'
 if(!long||i%7===0&&i<27||i===29){const t=document.createElement('span');t.textContent=day;bar.append(t)}
 if(!long&&n&&n<10000){let t=document.createElement('i');t.textContent=num(n);bar.append(t)}
 bar.onclick=bar.onfocus=bar.onmouseenter=()=>put('inspect',desc);$('chart').append(bar)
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
 const res=await fetch('/board/data?period='+period,{cache:'no-store',signal:AbortSignal.timeout?.(10000),method:detail?'POST':'GET',headers:sessionStorage.talentKey?{Authorization:'Bearer '+sessionStorage.talentKey}:{}})
 if(id!==seq)return
 if(res.status===403){hide();throw Error('관리자로 다시 로그인해 주세요.')}
 if(!res.ok)throw Error('연결 실패 · 이전 집계가 남아 있을 수 있어요.')
 const d=await res.json();if(id!==seq)return
 if(d.waiting)throw Error('관리자 최초 설정 후 집계가 시작돼요.')
 $('detail').hidden=!d.admin&&!detail;render(d);$('status').className='';put('status','● '+new Date(d.now).toLocaleTimeString('ko-KR',{timeZone:'Asia/Seoul'})+' 기준 · 한국 시간 · 30초마다 갱신')
 }catch(e){if(id===seq){hide();$('status').className='err';put('status',e.name==='Error'?e.message:'연결을 확인하고 다시 시도해 주세요.')}}
}
$('tabs').onclick=e=>{if(!e.target.dataset.p)return;period=e.target.dataset.p;for(const b of $('tabs').children)b.setAttribute('aria-pressed',String(b.dataset.p===period));$('private').hidden=true;update()}
$('refresh').onclick=update
$('detail').hidden=true
$('detail').onclick=()=>{if(detail){hide();seq++}else{detail=true;update()}}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=()=>{hide();seq++;if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){hide();seq++}else update()})
window.onpagehide=()=>{seq++;hide()}
update();setInterval(()=>{if(!document.hidden)update()},30000)
</script></html>`
