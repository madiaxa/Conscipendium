'use strict';
;(function(){
 termSliders([['Depth (m)',0,200,5,5],['Speed of the water past the blade (m/s)',2,60,1,15]],(d,v)=>{
  const p=101+9.8*d*1.025,dyn=.5*1.025*v*v,low=p-dyn,lim=Math.sqrt((p-2.3)/(.5*1.025)),m=Math.max(p,200)
  let g=svgTag(20,40,'pressure of the still water','neg')+svgBox(20,50,580*p/m,30,'neg')+svgTag(20,120,'drop caused by the speed','red')+svgBox(20,130,Math.min(580,580*dyn/m),30,'red')+svgSeg(20+580*p/m,44,20+580*p/m,170,'ink',2,'6 5')
  termShow(180,'Two bars: the pressure at this depth and the drop caused by the moving water',g)
  return 'At '+d+' m the water presses with '+commas(p)+' kPa. The speed takes away about '+commas(dyn)+' kPa. '+(low<2.3?'Not enough pressure is left, so vapor bubbles form.':'Enough is left, so the water stays liquid.')+' Here the limit is about '+Math.round(lim)+' m/s.'
 })
})()
