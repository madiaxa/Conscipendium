'use strict';
;(function(){
 const plus=(v,d)=>(+v).toFixed(d).replace('-','−')
 termSliders([['Position x (m)',-3,3,.1,2],['Momentum p (kg m/s)',-3,3,.1,1]],(x,p)=>{
  const X=a=>310+a*42,Y=a=>180-a*34,r=Math.hypot(x,p)
  let g=svgSeg(110,Y(0),510,Y(0),'muted',1.5)+svgSeg(X(0),12,X(0),348,'muted',1.5)+svgTag(516,Y(0)+6,'x','muted')+svgTag(X(0)+10,26,'p','muted')
  g+='<ellipse cx="'+X(0)+'" cy="'+Y(0)+'" rx="'+(r*42).toFixed(1)+'" ry="'+(r*34).toFixed(1)+'" fill="none" stroke="var(--line)" stroke-width="3"/>'
  g+=svgArrow(X(x),Y(p),X(x+p*.5),Y(p-x*.5),'red',4)+svgDot(X(x),Y(p),7,'ink')
  termShow(360,'Position and momentum of a mass on a spring, the curve of equal energy and the direction of motion',g)
  return 'H = '+round((x*x+p*p)/2,2)+' J. The mass moves at '+plus(p,1)+' m/s, and its momentum changes by '+plus(-x,1)+' kg m/s in each second. '+(r<.05?'At rest in the middle, nothing changes.':'The arrow runs along the curve, so the energy stays the same.')
 })
})()
