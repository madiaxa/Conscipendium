'use strict';
;(function(){
 termSliders([['Courant number',.1,1.3,.05,.5],['Time steps',0,40,1,20]],(c,n)=>{
  const N=80;let u=Array.from({length:N},(_,i)=>i>=8&&i<20?1:0)
  for(let k=0;k<n;k++)u=u.map((v,i)=>v-c*(v-(i?u[i-1]:0)))
  const X=i=>20+i*7.3,Y=v=>170-Math.max(-1.1,Math.min(2,v))*70,at=c*n
  let g=svgSeg(20,170,604,170,'muted')+svgPath('M'+X(8+at-.5)+' 170V100H'+X(20+at-.5)+'V170','neg',2,'none','6 5')+svgLine(u.map((v,i)=>[X(i),Y(v)]),'red',3)+svgTag(20,20,'dashed: the true pulse','neg')
  termShow(258,'A square pulse after '+n+' steps, calculated and true',g)
  const top=Math.max(...u.map(Math.abs))
  return 'The pulse has moved '+round(at,1)+' cells. '+(c>1&&n>0?'The largest value is '+(top>1000?'over 1,000':round(top,2))+', although it should be 1. Above C = 1 the errors grow with every step.':Math.abs(c-1)<.001?'At exactly 1 this method happens to be perfect.':'The method stays stable, but it smears the edges of the pulse.')
 })
})()
