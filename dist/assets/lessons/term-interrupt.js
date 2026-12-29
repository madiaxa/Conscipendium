'use strict';
;(function(){
 termSliders([['Events each second (thousands)',1,1000,1,10],['Cost of one interrupt (µs)',.5,5,.1,2],['Cost of asking, for all queries in a second (% of time)',1,60,1,30]],(n,c,p)=>{
  const w=n*1000*c/1e6*100;let g=''
  ;[['interrupts',w,'red'],['asking',p,'neg']].forEach(([t,v,k],i)=>{g+=svgTag(20,34+i*76,t+' '+(v>100?'over 100':round(v,1))+'%',k)+svgBox(20,46+i*76,580,30,'soft')+svgBox(20,46+i*76,5.8*Math.min(100,v),30,k)})
  termShow(164,'Share of the processor spent on interrupts and on asking',g)
  return commas(n*1000)+' events a second with '+round(c,1)+' µs each take '+(w>100?'more time than there is.':round(w,1)+'% of the time.')+' '+(w<p?'Interrupts are cheaper here.':'So many signals arrive that asking is cheaper. Fast network cards switch to asking for this reason.')
 })
})()
