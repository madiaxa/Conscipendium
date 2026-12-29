'use strict';
;(function(){
 termSliders([['Read the input (ms)',0,5,.5,.5],['Update the world (ms)',1,30,.5,8],['Draw (ms)',1,30,.5,6]],(a,b,c)=>{
  const t=a+b+c,F=1000/60,n=Math.ceil(t/F-1e-9),k=560/66.7;let g='',x=30
  ;[[a,'ink'],[b,'neg'],[c,'red']].forEach(([w,q])=>{g+=svgBox(x,50,w*k,46,q);x+=w*k})
  for(let i=0;i<=4;i++)g+=svgSeg(30+i*140,34,30+i*140,112,'muted',2,'5 4')+svgTag(30+i*140,138,Math.round(i*F),'muted','middle')
  g+=svgTag(30,24,'update','neg')+svgTag(110,24,'draw','red')+svgTag(600,24,'dashed: the screen refreshes','muted','end')
  termShow(152,'The work of one round as a bar against the refresh times of the screen',g)
  return 'One round takes '+round(t,1)+' ms. A new picture appears every '+(n===1?'refresh':n+' refreshes')+', so you see '+round(60/n,0)+' frames a second. '+(n===1?round(F-t,1)+' ms are left over.':'The picture just misses a refresh and has to wait for the next, if the game waits for the screen.')
 })
})()
