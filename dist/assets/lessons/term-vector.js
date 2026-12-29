'use strict';
;(function(){
 termSliders([['Your speed toward the other bank (m/s)',.2,2,.1,1],['Speed of the current (m/s)',-2,2,.1,.8]],(v,c)=>{
  const S=80,x=310;let g=svgBox(10,30,600,180,'soft','muted')+svgArrow(x,206,x,206-v*S,'neg',5)+(Math.abs(c)>.04?svgArrow(x,206-v*S,x+c*S,206-v*S,'ink',4)+svgArrow(x,206,x+c*S,206-v*S,'red',5):'')+svgTag(20,24,'other bank','muted')+svgTag(20,234,'start','muted')
  termShow(244,'Two arrows laid end to end and their sum',g)
  const m=Math.hypot(v,c);return '('+round(c,1).toString().replace('-','−')+', '+round(v,1)+') has the length '+round(m,2)+' m/s. Crossing a river of 50 m takes '+round(50/v,0)+' s, with or without a current. It carries you '+round(Math.abs(50*c/v),0)+' m '+(c<0?'to the left.':c>0?'to the right.':'nowhere.')
 })
})()
