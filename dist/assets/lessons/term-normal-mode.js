'use strict';
;(function(){
 termChoice(['Both the same way','Mirror images','Only the first'],(i,k)=>{
  const w=2*Math.PI,u=w*Math.sqrt(1+k),c=[[1,0],[0,1],[.5,.5]][i],X=t=>40+t*54,at=(t,s)=>c[0]*Math.cos(w*t)+s*c[1]*Math.cos(u*t)
  let g=''
  ;[[1,85,'red','First pendulum'],[-1,235,'ink','Second pendulum']].forEach(([s,y,col,name])=>{g+=svgSeg(40,y,580,y,'line',1.5)+svgLine(steps(0,10,500).map(t=>[X(t),y-at(t,s)*46]),col,2.5)+svgTag(40,y-56,name,col)})
  for(let t=0;t<=10;t+=2)g+=svgTag(X(t),312,t+' s','muted','middle')
  termShow(325,'Swing of both pendulums against time',g)
  const d=Math.sqrt(1+k)-1
  return ['Both swing in step, once each second. The spring does nothing.','They stay mirror images and swing '+round(1+d,2)+' times each second. The spring helps to pull them back.','This start mixes both modes. The motion passes to the other pendulum after about '+round(.5/d,1)+' s and then returns.'][i]
 },[['Stiffness of the spring (share of the pull of gravity)',.05,.4,.01,.2]])
})()
