'use strict';
;(function(){
 termSliders([['Price P',1,49,1,30]],p=>{
  const q=100-2*p,e=-2*p/q,X=v=>70+v*4.4,Y=v=>220-v*2;let g=svgBox(70,Y(q),X(q)-70,220-Y(q),'tint','red',0)
  const x=v=>70+v*10,y=v=>220-v*2
  g=svgPath('M70 220V'+y(q)+'H'+x(p)+'V220Z','red',2,'tint')+svgSeg(70,220,600,220,'muted')+svgSeg(70,220,70,14,'muted')+svgSeg(x(0),y(100),x(50),y(0),'ink',4)+svgDot(x(p),y(q),7,'red')+svgTag(600,246,'price','ink','end')+svgTag(80,20+(p<4?14:0)*0,'')+svgTag(300,40,'sold: '+q+', income: '+commas(p*q),'red')
  termShow(256,'Demand line with a rectangle whose area is the income',g)
  return 'The elasticity is '+String(round(e,2)).replace('-','−')+'. '+(Math.abs(e)<.98?'Demand is inelastic here, so a higher price would bring in more.':Math.abs(e)<1.02?'This is the border. The income of 1,250 is as high as it can be.':'Demand is elastic here, so a lower price would bring in more.')
 })
})()
