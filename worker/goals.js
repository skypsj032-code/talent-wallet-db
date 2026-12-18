export const goals=`<style>
.teamgoal{position:relative;padding:16px 18px;border-radius:18px;color:#141C19;background:#FFF9E6;border:1.5px solid #E5C874;box-shadow:0 1px 2px rgba(20,28,25,.04),0 8px 20px -12px rgba(138,83,0,.18);margin:0 0 14px;overflow-wrap:anywhere}
.teamgoal-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.teamgoal b{font-size:15.5px;font-weight:820;letter-spacing:-.025em;display:inline-flex;align-items:center;gap:6px;color:#141C19}
.teamgoal b:before{content:'✦';color:#E0353B;font-size:14px}
.teamgoal i{font-style:normal;background:#141C19;color:#FFD447;font-weight:820;font-size:12.5px;padding:3px 9px;border-radius:8px;font-variant-numeric:tabular-nums}
.teamgoal progress{display:block;width:100%;height:10px;margin:11px 0 9px;appearance:none;-webkit-appearance:none;border:none;border-radius:6px;background:#EFE4C4;overflow:hidden}
.teamgoal progress::-webkit-progress-bar{background:#EFE4C4;border-radius:6px}
.teamgoal progress::-webkit-progress-value{background:linear-gradient(90deg,#E0353B,#F4B41A);border-radius:6px;transition:width .35s ease}
.teamgoal progress::-moz-progress-bar{background:linear-gradient(90deg,#E0353B,#F4B41A);border-radius:6px}
.teamgoal small{display:block;font-size:13px;color:#515C56;line-height:1.5;font-weight:600}
</style><script>
function goalCard(g,unit='달란트'){
 const box=document.getElementById('goalBox')
 if(!box||!g?.target){if(box){box.dataset.value='';box.replaceChildren()}return}
 const keyVal=JSON.stringify([g,unit])
 if(box.dataset.value===keyVal&&box.childElementCount)return
 box.dataset.value=keyVal
 const el=document.createElement('div');el.className='teamgoal'
 const pct=Math.floor(g.total*100/g.target)
 const head=document.createElement('div');head.className='teamgoal-head'
 const title=document.createElement('b');title.textContent=Number(g.date.slice(-2))+'월 성탄 공동 목표'
 const pctTag=document.createElement('i');pctTag.textContent=pct+'%'
 head.append(title,pctTag)
 const prog=document.createElement('progress');prog.max=g.target;prog.value=0;prog.setAttribute('aria-label','이번 달 공동 목표 달성률')
 const cap=document.createElement('small')
 cap.textContent=g.total.toLocaleString('ko-KR')+' / '+g.target.toLocaleString('ko-KR')+' '+unit+' · '+(pct>=100?'목표 달성!':(g.target-g.total).toLocaleString('ko-KR')+'개 남았어요')+(g.label?' · '+g.label:'')
 el.append(head,prog,cap)
 box.replaceChildren(el)
 let t=performance.now()
 function tick(a){const p=still()?1:Math.min(1,Math.max(0,(a-t)/900));prog.value=g.total*(1-(1-p)**3);if(p<1)requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
 const k='goal-celebration:'+g.date+':'+g.target
 if(pct>=100&&!sessionStorage.getItem(k)){
  sessionStorage.setItem(k,'1')
  function party(){if(!el.isConnected)return;if(document.getElementById('awardFX'))return setTimeout(party,420);award('receive',g.total,unit,'우리 부서 공동 목표 달성!',g.label||'함께 해냈어요!',el)}
  setTimeout(party,300)
 }
}
</script>`