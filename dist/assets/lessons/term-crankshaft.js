'use strict';
;(function(){
 termSliders([['Angle of the crank (°)',0,360,5,60],['Offset of the pin (mm)',20,60,1,43]],(a,r)=>{
  const t=a*Math.PI/180,L=145,y=r*Math.cos(t)+Math.sqrt(L*L-(r*Math.sin(t))**2),down=r+L-y,cx=250,cy=235,k=1
  const px=cx+r*Math.sin(t),py=cy-r*Math.cos(t),top=cy-y
  let g=svgPath('M208 0V150M292 0V150','muted',5)+svgBox(212,top-16,76,34,'red')+svgSeg(cx,top,px,py,'ink',8)+svgDot(cx,cy,r,'none','line')+svgSeg(cx,cy,px,py,'neg',10)+svgDot(cx,cy,9)+svgDot(px,py,8,'ink')
  g+=svgTag(330,top+8<20?26:top+8,'piston','red')+svgTag(330,cy+6,'shaft','neg')
  termShow(304,'A piston joined by a rod to the pin of a crankshaft',g)
  return 'The piston is '+round(down,1)+' mm below its highest point. The full stroke is 2 × '+r+' = '+2*r+' mm. '+(a%180===0?'The rod points straight at the shaft, so pushing the piston does not turn it.':a===90||a===270?'After a quarter turn the piston has passed the middle, because the slanted rod reaches less far.':'The piston can turn the shaft in this position.')
 })
})()
