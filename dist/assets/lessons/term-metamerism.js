'use strict';
;(function(){
 const G=(x,m,s)=>Math.exp(-.5*((x-m)/s)**2),L=w=>G(w,566,48),M=w=>G(w,541,42)
 const tL=L(580),tM=M(580)
 termSliders([['Red lamp, 630 nm (%)',0,150,1,40],['Green lamp, 535 nm (%)',0,150,1,90]],(r,g0)=>{
  r/=100;g0/=100;const l=r*L(630)+g0*L(535),m=r*M(630)+g0*M(535);let g=''
  ;[['long-wave cones',l,tL,'red'],['medium-wave cones',m,tM,'neg']].forEach(([t,v,q,c],i)=>{const y=i*78;g+=svgTag(20,28+y,t,c)+svgBox(20,40+y,580,28,'soft')+svgBox(20,40+y,Math.min(580,v*400),28,c)+svgSeg(20+q*400,34+y,20+q*400,74+y,'ink',4)})
  termShow(152,'Excitation of two types of cone, with marks for the target',g)
  const e=Math.abs(l-tL)+Math.abs(m-tM)
  return e<.045?'Both bars reach their marks. The mixture looks like the pure yellow, though it contains no light of 580 nm.':'Long-wave cones: '+round(l,2)+' of '+round(tL,2)+'. Medium-wave cones: '+round(m,2)+' of '+round(tM,2)+'. '+(l/m>tL/tM+.03?'The mixture looks too red.':l/m<tL/tM-.03?'The mixture looks too green.':'The color is nearly right, but the brightness is not.')
 })
})()
