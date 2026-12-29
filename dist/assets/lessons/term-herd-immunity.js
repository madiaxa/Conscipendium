'use strict';
;(function(){
 termSliders([['Infected by each person if nobody is immune (R₀)',1,18,.5,4],['People who are immune (%)',0,100,1,50]],(r,p)=>{
  const R=r*(1-p/100),th=100*(1-1/r);let n=1,g=svgSeg(40,190,600,190,'muted')
  for(let i=0;i<8;i++){const h=Math.min(165,n*(R>1?8:60));g+=svgBox(50+i*68,190-h,46,h,R>1?'red':'neg')+svgTag(73+i*68,216,i+1,'muted','middle')+svgTag(73+i*68,Math.max(20,182-h),h>=165?'':n<9.95?round(n,1):commas(n),'ink','middle');n*=R}
  termShow(228,'New cases in eight rounds of infection, starting from one',g)
  return 'Each case leads to '+round(r,1)+' × '+(100-p)+'% = '+round(R,2)+' others. '+(R>1.005?'Above 1, the outbreak grows.':R>.995?'At exactly 1, it neither grows nor shrinks.':'Below 1, it dies out.')+' The threshold for this disease is '+Math.round(th)+'%.'+(R>1?' Bars that reach the top are cut off.':'')
 })
})()
