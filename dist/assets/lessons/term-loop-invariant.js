'use strict';
;(function(){
 termSliders([['Largest number',1,8,1,5],['Finished rounds',0,8,1,2]],(n,r)=>{
  const k=Math.min(r,n),total=n*(n+1)/2,left=(n-k)*(n-k+1)/2,sum=total-left,w=540/total
  let g=svgTag(40,28,'sum so far','red')+svgTag(580,28,'still to add','neg','end')
  g+=svgBox(40,42,sum*w,54,'node','red')+svgBox(40+sum*w,42,left*w,54,'soft','neg')
  if(sum)g+=svgTag(40+sum*w/2,75,sum,'ink','middle')
  if(left)g+=svgTag(40+(sum+left/2)*w,75,left,'ink','middle')
  g+=svgSeg(40,116,580,116,'ink',2)+svgSeg(40,108,40,124,'ink',2)+svgSeg(580,108,580,124,'ink',2)+svgTag(310,146,'together '+total,'ink','middle')
  termShow(158,'A bar divided into the sum so far and the part still to add',g)
  return sum+' + '+left+' = '+total+'. '+(k===n?'Nothing is left to add, so the sum is the answer.':'The next round moves '+(n-k)+' from the right part to the left.')+(r>n?' The loop ended after round '+n+'.':'')
 })
})()
