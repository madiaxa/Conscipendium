'use strict';
;(function(){
 const items=[12,25,40,41,60,75]
 termSliders([['limit',0,80,1,40]],limit=>{
  const keep=m=>m>=limit;let g=''
  items.forEach((m,i)=>{const on=keep(m);g+=svgBox(24+i*98,40,82,50,on?'tint':'soft',on?'red':'muted',6)+svgTag(65+i*98,72,m,on?'red':'muted','middle')+svgTag(65+i*98,118,on?'kept':'dropped',on?'red':'muted','middle')})
  termShow(134,'Six prices, each marked as kept or dropped',g)
  return 'items.filter(|m| m >= limit) with limit = '+limit+' keeps '+(items.filter(keep).join(', ')||'nothing')+'. The filter calls the closure '+items.length+' times, and each time it looks into its bag for the limit.'
 })
})()
