export const goals=`<style>
.teamgoal{position:relative;overflow:hidden;padding:20px 22px;border-radius:22px;color:#FFFFFF;background:linear-gradient(125deg,#093626 0%,#0F5E43 58%,#197353 100%);border:1px solid rgba(255,209,92,.36);box-shadow:0 14px 32px -14px rgba(11,61,44,.42);margin:0 0 16px;overflow-wrap:anywhere}
.teamgoal-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.teamgoal b{font-size:17.5px;font-weight:780;letter-spacing:-.025em;display:inline-flex;align-items:center;gap:7px;color:#FFFFFF}
.teamgoal i{font-style:normal;background:rgba(255,209,92,.2);border:1px solid rgba(255,209,92,.45);color:#FFD15C;font-weight:800;font-size:13px;padding:3px 10px;border-radius:999px;font-variant-numeric:tabular-nums}
.teamgoal progress{display:block;width:100%;height:11px;margin:13px 0 10px;appearance:none;-webkit-appearance:none;border:none;border-radius:999px;background:rgba(255,255,255,.16);overflow:hidden}
.teamgoal progress::-webkit-progress-bar{background:rgba(255,255,255,.16);border-radius:999px}
.teamgoal progress::-webkit-progress-value{background:linear-gradient(90deg,#FFD15C,#FFE48A);border-radius:999px;transition:width .35s ease}
.teamgoal progress::-moz-progress-bar{background:linear-gradient(90deg,#FFD15C,#FFE48A);border-radius:999px}
.teamgoal small{display:block;font-size:13px;color:#FFF4CF;line-height:1.5;font-weight:550}
</style><script>
function goalCard(g){
 const box=document.getElementById('goalBox')
 if(!box||!g?.target){if(box){box.dataset.value='';box.replaceChildren()}return}
 if(box.dataset.value===JSON.stringify(g)&&box.childElementCount)return
 box.dataset.value=JSON.stringify(g)
 const el=document.createElement('div');el.className='teamgoal'
 const pct=Math.floor(g.total*100/g.target)
 const head=document.createElement('div');head.className='teamgoal-head'
 const title=document.createElement('b');title.textContent='✦ '+Number(g.date.slice(-2))+'월 성탄 공동 목표'
 const pctTag=document.createElement('i');pctTag.textContent=pct+'%'
 head.append(title,pctTag)
 const prog=document.createElement('progress');prog.max=g.target;prog.value=0;prog.setAttribute('aria-label','이번 달 공동 목표 달성률')
 const cap=document.createElement('small')
 cap.textContent=g.total.toLocaleString('ko-KR')+' / '+g.target.toLocaleString('ko-KR')+' 달란트 · '+(pct>=100?'목표 달성!':(g.target-g.total).toLocaleString('ko-KR')+'개 남았어요')+(g.label?' · '+g.label:'')
 el.append(head,prog,cap)
 box.replaceChildren(el)
 let t=performance.now()
 function tick(a){const p=still()?1:Math.min(1,Math.max(0,(a-t)/900));prog.value=g.total*(1-(1-p)**3);if(p<1)requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
 const k='goal-celebration:'+g.date+':'+g.target
 if(pct>=100&&!sessionStorage.getItem(k)){
  sessionStorage.setItem(k,'1')
  function party(){if(!el.isConnected)return;if(document.getElementById('awardFX'))return setTimeout(party,420);award('receive',g.total,'달란트','우리 부서 공동 목표 달성!',g.label||'함께 해냈어요!',el)}
  setTimeout(party,300)
 }
}
</script>`