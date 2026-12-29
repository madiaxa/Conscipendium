'use strict';
;(function(){
 termSliders([['Pressure difference (hPa)',1,10,1,4],['Distance between the lines (km)',100,800,20,400],['Latitude (°)',10,85,1,45]],(p,d,l)=>{
  const f=2*7.292e-5*Math.sin(l*Math.PI/180),v=p*100/(1.2*f*d*1000),gap=d*.2,y=100
  let g=svgSeg(30,y-gap/2,590,y-gap/2,'neg',3)+svgSeg(30,y+gap/2,590,y+gap/2,'neg',3)+svgTag(30,y-gap/2-8<20?y-gap/2+22:y-gap/2-8,'low side','neg')+svgArrow(120,y,120+Math.min(470,20+v*8),y,'red',7)
  termShow(200,'Two lines of equal pressure with an arrow for the wind between them',g)
  return 'The balance gives '+round(v,1)+' m/s, or '+Math.round(v*3.6)+' km/h. '+(l<20?'So near the equator the balance is unreliable, and real winds do not follow it well.':v>50?'That is a storm at height.':v>17?'Strong wind.':'A moderate wind.')
 })
})()
