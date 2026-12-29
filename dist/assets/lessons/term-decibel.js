'use strict';
;(function(){
 termSliders([['Level of one machine (dB)',30,90,1,60],['Number of machines',1,100,1,2]],(l,n)=>{
  const t=l+10*Math.log10(n);let g=svgSeg(50,130,590,130,'muted',3)
  ;[[0,'silence'],[30,'whisper'],[60,'talk'],[90,'mower'],[120,'pain']].forEach(([d,s])=>{g+=svgSeg(50+d*4.5,122,50+d*4.5,138,'muted')+svgTag(50+d*4.5,162,d,'muted','middle')+svgTag(50+d*4.5,188,s,'muted','middle')})
  g+=svgDot(50+l*4.5,130,9,'neg')+svgDot(50+t*4.5,130,9,'red')+svgTag(Math.min(560,Math.max(60,50+l*4.5)),104,'one','neg','middle')+svgTag(Math.min(530,Math.max(90,50+t*4.5)),70,'all: '+round(t,1)+' dB','red','middle')
  termShow(200,'A scale from 0 to 120 decibels with one machine and all machines marked',g)
  return commas(n)+(n===1?' machine has ':' machines have ')+commas(n)+' times the power of one. That adds 10 × log₁₀ '+n+' = '+round(10*Math.log10(n),1)+' dB, so the level is '+round(t,1)+' dB.'
 })
})()
