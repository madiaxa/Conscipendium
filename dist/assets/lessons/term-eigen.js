'use strict';
;(function(){
 termSliders([['Direction of the blue arrow (°)',0,180,1,20]],a=>{
  const t=a*Math.PI/180,x=Math.cos(t),y=Math.sin(t),u=2*x+y,v=x+2*y,cx=310,cy=165,k=50
  let g=svgSeg(cx-150,cy+150,cx+150,cy-150,'line',2,'5 5')+svgSeg(cx-150,cy-150,cx+150,cy+150,'line',2,'5 5')
  g+=svgArrow(cx,cy,cx+u*k,cy-v*k,'red',4)+svgArrow(cx,cy,cx+x*k,cy-y*k,'neg',6)+svgTag(12,30,'in','neg')+svgTag(12,60,'out','red')
  termShow(330,'An arrow and its image under a matrix, with the two special lines dashed',g)
  let d=(Math.atan2(v,u)-t)*180/Math.PI;const s=Math.hypot(u,v)
  return Math.abs(d)<.6?'Both arrows lie on one line. This direction is an eigenvector, and the arrow became '+round(s,0)+(s<1.5?' times as long, so it did not change.':' times as long.'):'The arrow turned by '+round(Math.abs(d),1)+'° and became '+round(s,2)+' times as long. Keep looking.'
 })
})()
