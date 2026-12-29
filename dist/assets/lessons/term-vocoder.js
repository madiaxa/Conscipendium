'use strict';
;(function(){
 termSliders([['Start of the second overtone (°)',0,360,10,0],['Start of the third overtone (°)',0,360,10,0]],(a,b)=>{
  const A=[1,.7,.5,.3],F=[0,a,b,0].map(x=>x*Math.PI/180),X=steps(0,1,500);let g=svgTag(20,20,'strength','neg');A.forEach((v,i)=>{g+=svgBox(24+i*34,130-v*90,24,v*90,'neg')});g+=svgSeg(20,130,160,130,'muted')+svgTag(200,20,'wave','red')+svgLine(X.map(t=>[200+400*t,92-23*A.reduce((s,v,i)=>s+v*Math.cos(2*Math.PI*2*(i+1)*t+F[i]),0)]),'red',3)
  termShow(172,'Strengths of four overtones and the wave that they add up to',g)
  return a%360||b%360?'The wave has changed its shape, but the bars on the left are the same. A spectrogram shows only the bars.':'All overtones start together, and the wave has sharp peaks.'
 })
})()
