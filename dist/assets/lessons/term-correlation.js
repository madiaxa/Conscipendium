'use strict';
;(function(){
 let s=5;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647},nrm=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(2*Math.PI*rnd())
 let P=Array.from({length:120},()=>[nrm(),nrm()])
 const fix=k=>{const m=P.reduce((q,p)=>q+p[k],0)/120;P.forEach(p=>p[k]-=m);const d=Math.sqrt(P.reduce((q,p)=>q+p[k]**2,0)/120);P.forEach(p=>p[k]/=d)}
 fix(0);fix(1);const c=P.reduce((q,p)=>q+p[0]*p[1],0)/120;P.forEach(p=>p[1]-=c*p[0]);fix(1)
 termSliders([['Correlation r',-1,1,.05,.5]],r=>{
  let g=svgBox(150,10,320,270,'soft')+svgTag(310,306,'first quantity →','muted','middle')+svgTag(140,30,'second ↑','muted','end')
  P.forEach(([x,z])=>{const y=r*x+Math.sqrt(Math.max(0,1-r*r))*z;g+=svgDot(310+Math.max(-3,Math.min(3,x))*50,145-Math.max(-3,Math.min(3,y))*42,5,'red')})
  termShow(318,'A cloud of 120 dots with the chosen correlation',g)
  return 'r = '+round(r,2)+'. '+(Math.abs(r)<.05?'Knowing one quantity tells you nothing about the other along a line.':'Knowing one quantity removes '+Math.round(r*r*100)+'% of the variation in the other, if you predict along the best line.')+(Math.abs(r)===1?' All dots lie on a line.':'')
 })
})()
