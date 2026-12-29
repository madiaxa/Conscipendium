'use strict';
;(function(){
 termSliders([['Pressure drop (Pa for each meter)',1,20,1,8],['Width of the channel (mm)',1,6,.2,4],['Viscosity (times that of water)',1,20,1,1]],(p,h,m)=>{
  const mu=m*.001,H=h/1000,v=y=>p/(2*mu)*y*(H-y),V=v(H/2),q=p*H**3/(12*mu),S=60/Math.sqrt(1)*Math.min(8,V*140/60*2);let g='';const y0=110-h*15,y1=110+h*15
  g+=svgBox(20,y0-10,580,10,'muted')+svgBox(20,y1,580,10,'muted');const L=Math.min(520,V*16000)
  for(let i=1;i<10;i++){const f=i/10,y=y0+(y1-y0)*f,l=L*4*f*(1-f);if(l>14)g+=svgArrow(60,y,60+l,y,'neg',2)}
  g+=svgLine(steps(0,1,40).map(f=>[60+L*4*f*(1-f),y0+(y1-y0)*f]),'red',3)
  termShow(220,'Speeds across a narrow channel, drawn as arrows',g)
  return 'The water rests at the walls and moves at '+round(V*100,1)+' cm/s in the middle. '+round(q*1e6,1)+' cm³ pass each second for each meter of depth. '+(L>=520?'The arrows are cut off here.':'Doubling the width makes this flow eight times as large.')
 })
})()
