'use strict';
;(function(){
 termSliders([['Current in the plasma (million A)',.5,15,.5,5]],I=>{
  const q=15/I,P=[];for(let i=0;i<=700;i++){const a=i/700*2*Math.PI*3,t=a/q,r=170+62*Math.cos(t);P.push([310+r*Math.cos(a),130+.36*r*Math.sin(a)-34*Math.sin(t),Math.sin(a)])}
  let g='<ellipse cx="310" cy="130" rx="232" ry="'+(232*.36+14)+'" fill="var(--tint)" stroke="var(--red)" stroke-width="2"/><ellipse cx="310" cy="122" rx="108" ry="24" fill="var(--paper)" stroke="var(--red)" stroke-width="2"/>'
  let s=[P[0]];for(let i=1;i<P.length;i++){s.push(P[i]);if((P[i][2]>=0)!==(P[i-1][2]>=0)||i===P.length-1){g+=svgLine(s.map(p=>[p[0],p[1]]),P[i-1][2]>=0?'neg':'muted',P[i-1][2]>=0?3.5:1.5);s=[P[i]]}}
  termShow(260,'A ring of plasma with one magnetic field line that winds around it',g)
  return 'The line runs '+round(q,1)+' times around the ring while it winds once around the tube. '+(q<2?'Below 2 the plasma becomes unstable and can break out in milliseconds.':q>8?'The twist is weak, and heat is poorly held.':'In this range tokamaks are usually run.')
 })
})()
