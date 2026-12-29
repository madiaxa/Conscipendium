'use strict';
;(function(){
 termSliders([['Bits for each value',1,8,1,3]],b=>{
  const n=2**b,X=steps(0,1,600),f=t=>Math.sin(2*Math.PI*t*1.5)*.6+Math.sin(2*Math.PI*t*4)*.3,q=v=>(Math.min(n-1,Math.floor((v+1)/2*n))+.5)/n*2-1
  let g=svgLine(X.map(t=>[20+580*t,100-88*f(t)]),'neg',3)+svgLine(X.map(t=>[20+580*t,100-88*q(f(t))]),'red',2.5);termShow(200,'A smooth curve and its rounded copy',g)
  return n+' levels. The error is at most '+round(100/n,b>5?2:1)+'% of the largest value. One thousand values take '+commas(125*b)+' bytes instead of 4,000 at 32 bits. Each further bit halves the error.'
 })
})()
