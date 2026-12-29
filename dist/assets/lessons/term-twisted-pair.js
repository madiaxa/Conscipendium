'use strict';
;(function(){
 termSliders([['Strength of the noise',0,1.5,.1,.8],['How evenly it hits both wires (%)',0,100,5,100]],(s,e)=>{
  const B=[1,0,1,1,0,0,1,0],X=steps(0,1,400),d=t=>B[Math.min(7,Math.floor(t*8))]?.5:-.5,z=t=>s*(.5*Math.sin(41*t)+.35*Math.sin(97*t+1)+.25*Math.sin(173*t+2)),m=e/100
  const a=t=>d(t)+z(t),b=t=>-d(t)+z(t)*m,L=(f,y,k)=>X.map(t=>[20+580*t,y-k*f(t)]);let g=svgTag(20,18,'the two wires','muted')+svgLine(L(a,86,36),'red',2)+svgLine(L(b,86,36),'neg',2)+svgTag(20,168,'the difference','muted')+svgLine(L(t=>a(t)-b(t),220,32),'ink',3)
  let bad=0;for(let i=0;i<8;i++){const t=(i+.5)/8;if((a(t)-b(t)>0)!==!!B[i])bad++}
  termShow(268,'Voltages on two wires and their difference',g)
  return (e===100?'Both wires receive the same noise, and the difference is clean however strong it is.':'The wires receive unequal noise, and a part of it remains in the difference.')+' '+(bad?bad+' of 8 bits would be read wrongly.':'All 8 bits are read correctly.')
 })
})()
