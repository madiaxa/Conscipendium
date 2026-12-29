'use strict';
;(function(){
 const S=[1,2,4,3,5,6],N=['{a}','{b}','{c}','{a, b}','{a, c}','{b, c}'];let on=[1,0,0,0,0,1]
 const nm=m=>m===0?'the empty set':m===7?'the whole space':N[S.indexOf(m)]
 const draw=()=>{let g='';[110,310,510].forEach((x,i)=>{g+=svgTag(x,206,'abc'[i],'ink','middle')+svgDot(x,176,7)});const W={1:[80,140,60],2:[280,140,60],4:[480,140,60],3:[70,94,280],6:[270,54,280],5:[50,14,520]};S.forEach((m,i)=>{const [x,y,w]=W[m];g+=svgBox(x,y,w,m===7?0:22,on[i]?'red':'none',on[i]?'red':'line',10)});if(on[4])g+='<rect x="262" y="12" width="96" height="26" fill="var(--paper)"/>'
  termShow(216,'Three points with bars above them for the sets that are open',g)
  const L=[0,7,...S.filter((_,i)=>on[i])];let bad='';for(const p of L)for(const q of L){if(!bad&&!L.includes(p|q))bad='Not a topology. '+nm(p)+' and '+nm(q)+' together give '+nm(p|q)+', which is missing.';if(!bad&&!L.includes(p&q))bad='Not a topology. '+nm(p)+' and '+nm(q)+' have '+nm(p&q)+' in common, which is missing.'}
  termSay(bad||'This is a topology with '+L.length+' open sets. '+(L.length===2?'It cannot tell any two points apart.':L.length===8?'Every set is open. Every point stands alone.':'Three points allow 29 different topologies.'))}
 termButtons(N.map((n,i)=>[n,()=>{on[i]^=1;draw()}]));draw()
})()
