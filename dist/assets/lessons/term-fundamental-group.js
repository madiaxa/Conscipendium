'use strict';
;(function(){
 termSliders([['Times around the point (negative: other way)',-3,3,1,1],['How far it is pulled in (%)',0,100,1,0]],(n,s)=>{
  const q=s/100,P=steps(0,1,500).map(t=>{const w=1-q,a=2*Math.PI*n*t,base=[430,125];if(n===0){const r=48*w;return [base[0]-r+r*Math.cos(2*Math.PI*t)-0,base[1]+r*.8*Math.sin(2*Math.PI*t)]}const wob=1+.16*w*Math.sin(5*Math.PI*2*t)+.22*w*Math.sin(Math.PI*t)*t;const r=(120-60*q*Math.min(1,Math.min(t,1-t)*12))*(1-(1-1/(1))*0)*(Math.abs(n)>1?(1-.45*Math.sin(Math.PI*t)*Math.sin(Math.PI*t)*(.6+.4*Math.sin(2*Math.PI*t))):1)*(1+(wob-1)*Math.sin(Math.PI*t));return [310+r*Math.cos(a),125-r*.82*Math.sin(a)]})
  const g=svgPath('M302 117l16 16M318 117l-16 16','ink',4)+svgLine(P,'red',4)+svgDot(430,125,7,'neg','neg')+svgTag(444,131,'start','neg');termShow(250,'A loop that begins and ends at the marked point, near a missing point',g)
  return n===0?(s>97?'The loop has shrunk to its starting point. It is the neutral element of the group.':'This loop does not go around the missing point. It can be pulled in completely.'):'The loop goes around '+(Math.abs(n)===1?'once':Math.abs(n)+' times')+(n<0?' the other way':'')+'. '+(s>97?'It is tight around the missing point and cannot get over it.':'Pull it in.')+' Walking this loop and then one that goes around twice gives '+String(n+2).replace('-','−')+'. Here the group is that of the whole numbers with addition.'
 })
})()
