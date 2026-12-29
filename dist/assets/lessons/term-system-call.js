'use strict';
;(function(){
 termSliders([['Bytes in each call (powers of ten)',0,6,1,0],['Cost of one call (ns)',50,1000,50,200]],(e,c)=>{
  const b=10**e,n=1e6/b,call=n*c/1e6,copy=.1,t=call+copy,L=v=>Math.max(3,Math.min(580,(Math.log10(v)+4)*82));let g=svgTag(20,30,'time for the calls: '+(call<.01?'under 0.01':round(call,2))+' ms','red')+svgBox(20,42,L(call),28,'red')+svgTag(20,106,'time for copying: 0.1 ms','neg')+svgBox(20,118,L(copy),28,'neg')
  termShow(158,'Time for calls and for copying on a scale of factors of ten',g)
  return commas(n)+(n===1?' call':' calls')+' with '+commas(b)+(b===1?' byte':' bytes')+' each. Together '+round(t,2)+' ms. '+(e<2?'Nearly all the time goes into crossing the counter.':e<4?'Larger portions have made it much faster.':'The calls hardly matter anymore.')+' Libraries collect small writes in a buffer for this reason.'
 })
})()
