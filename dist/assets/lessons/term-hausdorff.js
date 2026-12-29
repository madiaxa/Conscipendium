'use strict';
;(function(){
 termChoice(['Middle third removed','Full line','Koch curve'],(k,s)=>{
  const m=[2,3,4][k],D=Math.log(m)/Math.log(3)
  let g=svgSeg(60,200,600,200,'muted')
  for(let i=0;i<=8;i++){const v=Math.min(2.5,(m/3**s)**i);g+=svgBox(66+i*60,200-v*66,42,v*66,Math.abs(s-D)<.006?'red':'neg')+svgTag(87+i*60,226,i,'muted','middle')}
  g+=svgSeg(60,134,600,134,'ink',2,'6 5')+svgTag(52,139,'1','ink','end')+svgTag(600,20,'total cost by step','muted','end')
  termShow(238,'The total of the diameters raised to s, for each step of refinement',g)
  return 'Each step multiplies the number of pieces by '+m+' and the cost of each by 1/3^'+round(s,2)+', so the total is multiplied by '+round(m/3**s,3)+'. '+(Math.abs(s-D)<.006?'It stays level: the dimension is about '+round(D,2)+'.':s<D?'The total grows, so s is below the dimension.':'The total shrinks to zero, so s is above the dimension.')
 },[['Exponent s',0,2,.01,1]])
})()
