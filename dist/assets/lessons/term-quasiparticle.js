'use strict';
;(function(){
 termSliders([['Electrons that have moved',0,7,1,0]],n=>{
  let g=svgSeg(40,120,580,120,'muted',2);for(let i=0;i<8;i++){const x=72+68*i;g+=i===n?svgDot(x,82,22,'none','red')+svgTag(x,88,'+','red','middle'):svgDot(x,82,22,i<n?'red':'ink')}
  if(n)g+=svgArrow(72,34,72+68*n,34,'red',3)
  g+=svgTag(40,156,n?'The gap has moved '+n+' place'+(n>1?'s':'')+' to the right.':'The gap is at the left end.','muted')
  termShow(176,'Eight places with seven electrons and one gap',g)
  return n?'Each of '+(n>1?n+' electrons':'one electron')+' has moved one place to the left. Following the gap takes a single number.':'Move the first electron into the gap.'
 })
})()
