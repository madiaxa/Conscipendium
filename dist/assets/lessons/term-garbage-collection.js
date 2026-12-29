'use strict';
;(function(){
 const P={A:[240,50],B:[380,50],C:[520,50],D:[240,170],E:[380,170],F:[520,170]},R={A:['B'],B:['C'],C:[],D:['E'],E:['B','F'],F:['E']}
 termChoice(['Both names','Without b','Without a','Neither'],i=>{
  const roots=[['a','A'],['b','D']].filter((_,k)=>[[1,1],[1,0],[0,1],[0,0]][i][k]),seen=new Set(),go=x=>{if(!seen.has(x)){seen.add(x);R[x].forEach(go)}};roots.forEach(r=>go(r[1]))
  let g='';roots.forEach(([n,t])=>{const y=P[t][1];g+=svgBox(40,y-22,60,44,'tint','red',6)+svgTag(70,y+6,n,'red','middle')+svgArrow(104,y,212,y,'red',3)})
  for(const s in R)for(const t of R[s]){const [x,y]=P[s],[u,v]=P[t],d=Math.hypot(u-x,v-y),a=(u-x)/d,b=(v-y)/d,o=s==='F'?12:t==='F'?-12:0;g+=svgArrow(x+a*28,y+b*28+o,u-a*30,v-b*30+o,seen.has(s)?'ink':'line',2.5)}
  for(const k in P){const on=seen.has(k);g+=svgDot(...P[k],24,on?'soft':'paper',on?'ink':'line')+svgTag(P[k][0],P[k][1]+6,k,on?'ink':'muted','middle')}
  termShow(210,'Six objects with their references. Those that can be reached from a name are dark',g)
  const out=Object.keys(P).filter(k=>!seen.has(k));return out.length?'Recycled: '+out.join(', ')+'. '+(out.includes('E')&&out.includes('F')?'E and F still refer to each other, but no name leads to them, so they go too.':'Everything else can still be reached.'):'Everything can be reached, so nothing is recycled.'
 })
})()
