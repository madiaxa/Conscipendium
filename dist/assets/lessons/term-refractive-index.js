'use strict';
;(function(){
 const M=[['Air to water',1,1.33],['Air to diamond',1,2.42],['Glass to air',1.5,1]]
 termChoice(M.map(m=>m[0]),(k,a)=>{
  const [,n1,n2]=M[k],s=n1*Math.sin(a*Math.PI/180)/n2,r=a*Math.PI/180;let g=svgBox(20,130,580,120,'tint')+svgBox(20,10,580,120,'soft')+svgSeg(20,130,600,130,'ink',2)+svgSeg(310,14,310,246,'muted',2,'6 6')
  g+=svgArrow(310-110*Math.sin(r),130-110*Math.cos(r),310,130,'red',4)
  if(s<1){const b=Math.asin(s);g+=svgArrow(310,130,310+110*Math.sin(b),130+110*Math.cos(b),'neg',4)}else g+=svgArrow(310,130,310+110*Math.sin(r),130-110*Math.cos(r),'red',4)
  const [A,B]=M[k][0].split(' to ');g+=svgTag(590,34,A.toLowerCase(),'ink','end')+svgTag(590,240,B,'ink','end')
  termShow(260,'A ray at the border between two materials',g)
  return s<1?'The ray arrives at '+a+'° and continues at '+round(Math.asin(s)*180/Math.PI,1)+'°. '+(a===0?'It arrives straight on and does not bend.':n2>n1?'It bends toward the upright line, because light is slower below.':'It bends away from the upright line.'):'No light leaves. The whole ray is reflected. This is called total internal reflection, and it keeps light inside a glass fiber.'
 },[['Angle of the ray (°)',0,85,1,45]])
})()
