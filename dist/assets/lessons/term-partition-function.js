'use strict';
;(function(){
 termSliders([['Thermal energy kT (in steps of the ladder)',.1,5,.1,.5]],T=>{
  const Z=1/(1-Math.exp(-1/T));let g=''
  for(let n=0;n<9;n++){const y=300-n*33,p=Math.exp(-n/T)/Z;g+=svgTag(70,y+6,n,'muted','end')+svgSeg(84,y,540,y,'line',1.5)+svgBox(84,y-10,p*440,20,'red')+(p>=.005?svgTag(92+p*440,y+6,(100*p).toFixed(0)+'%','ink'):'')}
  termShow(330,'Probability of each level of the ladder',g)
  return 'Z = '+Z.toFixed(2)+'. '+(Z<1.05?'Practically only the lowest state is within reach.':'The lowest state holds '+(100/Z).toFixed(0)+'%. '+(T>2?'Several levels are within reach, and Z is a little more than kT.':'The second level begins to fill.'))
 })
})()
