'use strict';
;(function(){
 const S=[['Flat plate',1.2],['Ball',.47],['Car',.25],['Teardrop',.05]]
 termChoice(S.map(s=>s[0]),(i,v,a)=>{
  const F=.6*v*v*S[i][1]*a,shape=['M150 60h14v120h-14Z','M100 120a60 60 0 1 0 120 0a60 60 0 1 0 -120 0Z','M70 160V124Q110 112 130 84H200Q226 116 262 124V160Z','M100 120C100 60 200 80 300 120C200 160 100 180 100 120Z'][i]
  let g=svgPath(shape,'ink',2,'soft');for(const y of [40,80,120,160,200])g+=svgArrow(10,y,52,y,'neg',2)
  const len=Math.min(250,F/12);g+=svgArrow(320,120,320+Math.max(4,len),120,'red',8)+svgTag(330,84,'drag '+commas(F)+' N','red')+svgTag(330,160,F/12>250?'(arrow cut off)':'','muted')
  termShow(222,'A shape in the wind and an arrow for its drag',g)
  return 'At '+v+' m/s, or '+Math.round(v*3.6)+' km/h, the drag is ½ × 1.2 × '+v+'² × '+S[i][1]+' × '+round(a,1)+' = '+commas(F)+' N, like the weight of '+commas(F/9.8)+' kg. At twice the speed it would be four times as much.'
 },[['Speed (m/s)',5,60,1,30],['Frontal area (m²)',.5,5,.1,2.2]])
})()
