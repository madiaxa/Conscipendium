'use strict';
;(function(){
 termSliders([['Vanishing point, sideways',60,560,5,310],['Height of the horizon in the picture',40,180,5,100]],(x,y)=>{
  let g=svgSeg(10,y,610,y,'neg',2)+svgPath('M110 250L'+x+' '+y+'L510 250Z','ink',2,'soft');for(let i=1;i<12;i++){const d=1+i*.55,Y=y+(250-y)/d,h=70/d*1.4;for(const s of [60,560]){const X=x+(s-x)/d;g+=svgSeg(X,Y,X,Y-h,'red',Math.max(1.2,6/d))}}
  g+=svgLine([[60,250],[x,y]],'line',2)+svgLine([[560,250],[x,y]],'line',2)+svgDot(x,y,6,'neg','neg');termShow(256,'A road with posts that all lead to one point on the horizon',g)
  return 'All edges aim at one point on the horizon. '+(y<80?'The horizon is high, as if you looked from a tower.':y>140?'The horizon is low, as if you lay on the ground.':'The horizon lies at the height of your eyes.')+(Math.abs(x-310)>100?' The road now turns away to the side.':'')
 })
})()
