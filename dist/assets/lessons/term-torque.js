'use strict';
;(function(){
 termSliders([['Force (N)',10,300,5,100],['Length of the wrench (m)',.1,.8,.05,.2],['Angle between wrench and push (°)',0,180,5,90]],(F,l,a)=>{
  const T=F*l*Math.sin(a*Math.PI/180),ok=T>=40,X=70+l*480,r=a*Math.PI/180,L=30+F*.3,dx=Math.cos(r),dy=Math.sin(r);let g=svgSeg(70,150,X,150,'muted',14)+svgDot(70,150,24,ok?'red':'soft','ink')+svgArrow(X-dx*L*-1*-1,150-dy*L*1,X,143,'neg',5)
  g+=svgTag(600,30,round(T,1)+' N·m',ok?'red':'ink','end')+svgTag(40,196,'bolt','muted');termShow(208,'A wrench on a bolt with an arrow for the push at its end',g)
  return F+' N × '+round(l,2)+' m × sin '+a+'° = '+round(T,1)+' N·m. '+(ok?'The bolt turns.':a<10||a>170?'You push along the wrench, and nothing turns.':'Not enough. A longer wrench or a push at a right angle helps.')
 })
})()
