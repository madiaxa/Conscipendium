'use strict';
;(function(){
 termSliders([['Arrivals each hour',2,60,1,30],['Time inside (minutes)',2,60,1,12]],(a,w)=>{
  const n=a*w/60;let g=svgBox(110,20,400,170,'soft','ink',6)+svgArrow(20,105,100,105,'neg',4)+svgArrow(518,105,600,105,'neg',4)
  for(let i=0;i<Math.round(n);i++)g+=svgDot(135+(i%14)*27,44+Math.floor(i/14)*29,9,'red','red')
  termShow(204,'A room with one dot for each person inside',g)
  return a+' × '+w+'/60 = '+round(n,1)+' people inside on average.'+(n>=30?' Is the room large enough?':'')
 })
})()
