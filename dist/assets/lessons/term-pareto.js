'use strict';
;(function(){
 termSliders([['How well off Kim is',0,100,1,35],['How well off Lee is',0,100,1,40]],(a,b)=>{
  const L=x=>Math.sqrt(Math.max(0,1e4-x*x)),r=Math.hypot(a,b);if(r>100){a*=100/r;b*=100/r}const X=v=>180+v*2.6,Y=v=>280-v*2.6
  let g=svgPath('M180 280L'+steps(0,100,60).map(x=>X(x).toFixed(1)+' '+Y(L(x)).toFixed(1)).join('L')+'Z','none',0,'soft')
  const T=steps(a,Math.max(a,L(b)),30);g+=svgPath('M'+X(a)+' '+Y(b)+'L'+T.map(x=>X(x).toFixed(1)+' '+Y(Math.max(b,L(x))).toFixed(1)).join('L')+'Z','none',0,'red')
  g+=svgLine(steps(0,100,60).map(x=>[X(x),Y(L(x))]),'ink',3)+svgSeg(180,280,460,280,'muted')+svgSeg(180,280,180,10,'muted')+svgTag(470,306,'Kim','ink','end')+svgTag(168,24,'Lee','ink','end')+svgDot(X(a),Y(b),7)
  termShow(314,'Possible situations for two people, with the improvements over the chosen one filled',g)
  return Math.hypot(a,b)>99.4?'This situation lies on the limit. It is efficient: neither can gain without a loss for the other.'+(Math.min(a,b)<10?' It is hardly fair, though.':''):'Every point in the red area is at least as good for both. From here nobody needs to lose.'
 })
})()
