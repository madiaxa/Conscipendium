'use strict';
;(function(){
 let sd=5;const rn=()=>{sd=(sd*48271)%2147483647;return sd/2147483647}
 termSliders([['Virtual machines with 4 cores each',2,60,1,20],['How often each is busy (%)',2,80,1,15]],(n,p)=>{
  sd=5;const cap=64,H=steps(0,59,59).map(()=>{let u=0;for(let i=0;i<n;i++)if(rn()*100<p)u+=4;return u}),mx=Math.max(80,...H);let g=svgSeg(20,190,600,190,'muted');H.forEach((u,i)=>{const h=u/mx*170;g+=svgBox(22+i*9.6,190-h,7.6,h,u>cap?'red':'neg')});const y=190-cap/mx*170
  g+=svgSeg(20,y,600,y,'ink',3,'7 5')+svgTag(600,y-7,'64 real cores','ink','end');termShow(200,'Demand for cores in sixty moments, with the limit as a dashed line',g)
  const o=H.filter(u=>u>cap).length;return n*4+' cores are promised and 64 exist. '+(o?'In '+o+' of 60 moments the demand is too high, and all have to wait a little.':'The demand never exceeds the real cores in these 60 moments.')
 })
})()
