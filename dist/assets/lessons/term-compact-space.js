'use strict';
;(function(){
 termChoice(['Without the point 0','With the point 0'],(k,n)=>{
  const X=v=>40+v*540;let g=svgSeg(X(0),180,X(1),180,'ink',4)+svgDot(X(0),180,7,k?'ink':'paper','ink')+svgDot(X(1),180,7)+svgTag(X(0),212,'0','ink','middle')+svgTag(X(1),212,'1','ink','middle')
  for(let i=1;i<=n;i++)g+=svgSeg(X(1/(i+1)),160-i*(130/n),600,160-i*(130/n),'neg',Math.max(2,6-n/6))
  if(k)g+=svgSeg(20,170,X(.04),170,'red',7)
  const gap=!k||1/(n+1)>=.04;if(gap)g+=svgSeg(X(k?.04:0)+8,180,X(1/(n+1)),180,'red',7)
  termShow(226,'An interval with a number of covering pieces above it. What is still uncovered is red on the line',g)
  return n+(n===1?' piece reaches':' pieces reach')+' down to 1/'+(n+1)+'. '+(!k?'The points below are uncovered. More pieces make the red part shorter and never remove it. The set is not compact.':gap?'Some piece must cover the point 0, here the short red one above it, and it also covers the points near 0. A gap is left for now.':'The piece that covers 0 also covers everything near it, so finitely many are enough.')
 },[['Pieces used',1,40,1,3]])
})()
