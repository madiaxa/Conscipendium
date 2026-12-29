'use strict';
;(function(){
 termSliders([['Distance of the weights from the axis (m)',.1,1,.05,.5],['Mass of each weight (kg)',.5,5,.5,2]],(r,m)=>{
  const I=x=>.2+2*m*x*x,w=I(.5)/I(r);let g='<ellipse cx="310" cy="110" rx="'+r*270+'" ry="'+r*80+'" fill="none" stroke="var(--line)" stroke-width="2"/>'+svgSeg(310-r*270,110,310+r*270,110,'ink',5)+svgSeg(310,60,310,180,'muted',4)+svgDot(310-r*270,110,8+m*2.4,'red')+svgDot(310+r*270,110,8+m*2.4,'red')
  termShow(200,'Two weights on a turning rod',g)
  return 'The moment of inertia is '+round(I(r),2)+' kg m². The platform makes '+round(w,2)+' turns a second. '+(r<.5?'The weights have moved in, and it turns faster.':r>.5?'The weights have moved out, and it turns more slowly.':'This is the starting position.')
 })
})()
