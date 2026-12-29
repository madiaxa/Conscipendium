'use strict';
;(function(){
 termSliders([['Side x (m)',1,9,.1,2],['Allowed sum x + y (m)',8,12,.1,10]],(x,s)=>{
  x=Math.min(x,s-.5);const y=s-x,X=v=>60+v*26,Y=v=>320-v*24
  let g=svgSeg(60,320,390,320,'muted')+svgSeg(60,320,60,20,'muted')+svgTag(390,346,'x','ink','end')+svgTag(40,30,'y')
  for(const a of [9,16,s*s/4,36.5])g+=svgLine(steps(a/12.4,12.4,60).map(t=>[X(t),Y(a/t)]),a===s*s/4?'neg':'line',a===s*s/4?3:2)
  g+=svgSeg(X(0),Y(s),X(s),Y(0),'ink',3)+svgLine(steps(x*y/12.4,12.4,60).map(t=>[X(t),Y(x*y/t)]),'red',2,'6 5')+svgDot(X(x),Y(y),7,'red')
  g+=svgArrow(X(x),Y(y),X(x)+y*8,Y(y)-x*8,'red',4)+svgArrow(X(x),Y(y),X(x)+34,Y(y)-34,'ink',3)+svgTag(420,60,'red: area rises','red')+svgTag(420,90,'fastest this way','red')+svgTag(420,150,'black: away from','ink')+svgTag(420,180,'the condition','ink')
  termShow(356,'A straight condition, curves of equal area and two arrows at the chosen point',g)
  return 'The sides '+round(x,1)+' m and '+round(y,1)+' m give '+round(x*y,2)+' m². '+(Math.abs(x-y)<.11?'The arrows lie on one line. This is the best rectangle, with multiplier '+round(s/2,2)+'.':'The arrows point in different directions, so a step toward '+(x<y?'a larger':'a smaller')+' x gains area.')
 })
})()
