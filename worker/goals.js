export const goals=`<style>
.teamgoal{padding:20px 22px;border-radius:20px;color:white;background:linear-gradient(115deg,#154b59,#1c7166);margin:14px 0;overflow-wrap:anywhere}.teamgoal progress{display:block;width:100%;height:12px;margin:12px 0;accent-color:#f9ce6a}.teamgoal small{color:#effbf8}.teamgoal b{font-size:19px}.teamgoal i{font-style:normal;float:right;color:#ffdb89;font-weight:bold}
</style><script>
function goalCard(g){
 const box=document.getElementById('goalBox')
 if(!box||!g?.target){if(box)box.replaceChildren();return}
 if(box.dataset.value===JSON.stringify(g)&&box.childElementCount)return
 box.dataset.value=JSON.stringify(g)
 const el=document.createElement('div');el.className='teamgoal'
 const pct=Math.floor(g.total*100/g.target)
 for(const [tag,value] of [['i',pct+'%'],['b',Number(g.date.slice(-2))+'월 공동 목표'],['progress',''],['small',g.total.toLocaleString()+' / '+g.target.toLocaleString()+' 달란트 · '+(pct>=100?'목표 달성!':(g.target-g.total).toLocaleString()+'개 남았어요')+(g.label?' · '+g.label:'')]]){
 const line=document.createElement(tag);line.textContent=value;el.append(line)
 if(tag==='progress'){line.max=g.target;line.value=0;line.setAttribute('aria-label','이번 달 공동 목표 달성률')
 let t=performance.now();function tick(a){const p=still()?1:Math.min(1,Math.max(0,(a-t)/900));line.value=g.total*(1-(1-p)**3);if(p<1)requestAnimationFrame(tick)}requestAnimationFrame(tick)}
 }
 box.replaceChildren(el)
 const k='goal-celebration:'+g.date+':'+g.target
 if(pct>=100&&!sessionStorage.getItem(k)){
 sessionStorage.setItem(k,'1')
 function party(){if(!el.isConnected)return;if(document.getElementById('awardFX'))return setTimeout(party,420)
 award('receive',g.total,'달란트','우리 부서 공동 목표 달성!',g.label||'함께 해냈어요!',el)}
 setTimeout(party,300)
 }
}
</script>`