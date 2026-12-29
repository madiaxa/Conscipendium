'use strict';
;(function(){
 termSliders([['Year of publication',1880,2026,1,1925],['Year in which the author died',1880,2026,1,1950]],(p,d)=>{
  const f=d+71,X=y=>20+(y-1880)*580/220;let g=svgBox(20,70,580,30,'soft','muted')+svgBox(X(Math.min(p,f)),70,Math.max(0,X(f)-X(Math.min(p,f))),30,'red')+svgSeg(X(d),58,X(d),112,'ink',3)+svgSeg(X(2026),58,X(2026),112,'neg',3)
  g+=svgTag(20,126+10,'1880','muted')+svgTag(600,136,'2100','muted','end')+svgTag(Math.max(60,X(d)),46,'death','ink','middle')+(Math.abs(X(d)-X(2026))>70?svgTag(X(2026),46,'2026','neg','middle'):'')
  termShow(150,'A line of time with the protected years filled',g)
  return (p>d?'The work appeared after the death of its author. Some countries have special rules for this. ':'')+'Under this rule the work is free from January 1, '+f+'. '+(f<=2026?'It is in the public domain in 2026.':'In 2026 it is still protected.')
 })
})()
