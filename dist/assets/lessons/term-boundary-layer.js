'use strict';
;(function(){
 termSliders([['Wind (m/s)',1,20,1,5],['Distance from the front edge (m)',.1,2,.1,1]],(u,x)=>{
  const d=5*Math.sqrt(1.5e-5*x/u)*1000,Y=h=>220-h*7
  let g=svgSeg(40,220,600,220,'ink',5),pts=[]
  for(let h=0;h<=27;h+=.5){const s=Math.min(1,Math.sin(Math.PI/2*Math.min(1,h/d)));pts.push([120+s*340,Y(h)])}
  for(let h=1;h<27;h+=3){const s=Math.sin(Math.PI/2*Math.min(1,h/d));if(s>.03)g+=svgArrow(120,Y(h),120+s*340,Y(h),'neg',2)}
  g+=svgLine(pts,'red',4)+svgSeg(60,Y(d),590,Y(d),'ink',2,'7 5')+svgTag(598,Y(d)-8,'edge of the layer','ink','end')+svgTag(40,250,'plate, no motion here','muted')+svgTag(600,250,'speed →','muted','end')
  termShow(262,'Arrows that show the speed of the air at several heights above a plate',g)
  return 'The layer is about '+round(d,1)+' mm thick, and beyond it the air moves at '+u+' m/s. '+(u>=10?'Fast air leaves the slowing little time to spread upward, so the layer is thin.':'Slow air gives the friction more time to spread upward.')
 })
})()
