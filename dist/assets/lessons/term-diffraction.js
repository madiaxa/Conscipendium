'use strict';
;(function(){
 termSliders([['Width of the opening (in wavelengths)',.5,12,.5,3]],a=>{
  const I=t=>{const u=Math.PI*a*Math.sin(t);return Math.abs(u)<1e-6?1:(Math.sin(u)/u)**2}
  let g='';const cx=250,cy=140,w=a*7
  for(let i=0;i<9;i++)g+=svgSeg(cx-20-i*20,30,cx-20-i*20,250,'line',3)
  g+=svgSeg(cx,14,cx,cy-w/2,'ink',7)+svgSeg(cx,cy+w/2,cx,266,'ink',7)
  g+=svgPath('M'+cx+' '+cy+steps(-Math.PI/2,Math.PI/2,240).map(t=>'L'+(cx+300*Math.sqrt(I(t))*Math.cos(t)).toFixed(1)+' '+(cy+126*Math.sqrt(I(t))*Math.sin(t)*(1)).toFixed(1)).join('')+'Z','red',2,'tint')
  g+=svgTag(20,20,'arriving waves','muted')+svgTag(600,20,'strength by direction','red','end')
  termShow(280,'Waves arriving at an opening and a lobe that shows how strongly they leave in each direction',g)
  return a<=1?'The opening is no wider than one wave. The waves spread over the whole space behind it.':'The main beam reaches '+round(Math.asin(1/a)*180/Math.PI,1)+'° to each side. A narrower opening makes it wider.'
 })
})()
