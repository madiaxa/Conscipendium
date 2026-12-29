'use strict';
;(function(){
 termSliders([['Length of the string (m)',.25,1.5,.05,1]],r=>{
  const v=2/r,R=r*70,x=150,y=130
  let g=svgDot(x,y,105,'none','line')+svgDot(x,y,R,'none','muted')+svgSeg(x,y,x+R,y,'ink',3)+svgDot(x,y,5)+svgDot(x+R,y,10,'red')+svgArrow(x+R,y,x+R,y-Math.min(118,v*15),'neg',4)
  ;[['speed',v,8,'neg'],['momentum of turning',2,8,'ink'],['energy',v*v/4,16,'red']].forEach(([n,q,m,c],i)=>{const Y=40+i*76;g+=svgTag(330,Y,n,c)+svgBox(330,Y+10,270,20,'soft')+svgBox(330,Y+10,270*q/m,20,c)})
  termShow(262,'A ball on a string, its speed as an arrow, and bars for speed, angular momentum and energy',g)
  return 'At '+round(r,2)+' m the ball moves at '+round(v,2)+' m/s, and it goes around '+round(v/(2*Math.PI*r),2)+' times a second. Distance times speed stays 2. The energy of motion is '+round(v*v/4,2)+' times what it was at 1 m.'+(r<1?' Your pull supplied the difference.':'')
 })
})()
