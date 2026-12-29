'use strict';
;(function(){
 termSliders([['Severe cases at A',10,100,5,100],['Severe cases at B',10,100,5,10]],(a,b)=>{
  const T=110,ra=((T-a)*.9+a*.3)/T,rb=((T-b)*.8+b*.2)/T;let g='';[['mild',.9,.8],['severe',.3,.2],['all patients',ra,rb]].forEach(([t,x,y],i)=>{const u=30+i*200;g+=svgBox(u+20,190-160*x,50,160*x,'red')+svgBox(u+80,190-160*y,50,160*y,'neg')+svgTag(u+45,184-160*x,Math.round(100*x)+'%','red','middle')+svgTag(u+105,184-160*y,Math.round(100*y)+'%','neg','middle')+svgTag(u+75,216,t,'ink','middle')})
  g+=svgSeg(20,190,600,190,'muted');termShow(226,'Cure rates of clinic A in red and clinic B in blue',g)
  return 'Red is A, blue is B. A is 10 points better with mild cases and with severe ones. In the total, '+(ra<rb-.0005?'A looks worse, only because it treats more severe cases.':'A is ahead as well.')+(a===b?' With equal mixtures the total shows the true difference.':'')
 })
})()
