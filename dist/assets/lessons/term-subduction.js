'use strict';
;(function(){
 termSliders([['Speed of the plate (cm a year)',2,10,.5,7],['Angle of the dive (°)',15,80,1,40]],(v,a)=>{
  const L=100/Math.sin(a*Math.PI/180),t=L*1e5/v,d=100/Math.tan(a*Math.PI/180),s=1.3,x=60+d*s;let g=svgSeg(20,30,600,30,'ink',3)+svgSeg(60,30,Math.min(600,60+d*s*1.25),30+100*s*1.25*(60+d*s*1.25>600?540/(d*s*1.25):1),'neg',8)+svgSeg(x,30,x,30+100*s,'red',3,'6 5')+svgPath('M'+x+' 6l-18 24h36z','red',2,'red')+svgTag(Math.min(520,x+10),90,'100 km','red')+svgTag(60,20,'trench','ink','middle')
  termShow(204,'A plate that dives from the trench, with a volcano above the point at 100 km depth',g)
  return 'The way is '+Math.round(L)+' km long and takes '+round(t/1e6,1)+' million years. The volcanoes stand about '+Math.round(d)+' km from the trench. A steep dive brings them close to the coast.'
 })
})()
