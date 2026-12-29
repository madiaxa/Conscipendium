'use strict';
;(function(){
 termSliders([['Position x',-1.5,1.5,.05,0]],x=>{
  const k=2/(1+4*x*x)**1.5,R=1/k,n=Math.hypot(1,2*x),cx=x-2*x/n*R,cy=x*x+R/n,u=95,X=v=>310+v*u,Y=v=>270-v*u
  let g='<defs><clipPath id="termClip"><rect x="0" y="0" width="620" height="290"/></clipPath></defs><g clip-path="url(#termClip)">'+svgSeg(0,270,620,270,'line')+svgSeg(310,0,310,290,'line')+svgDot(X(cx),Y(cy),R*u,'none','neg')+svgLine(steps(-1.72,1.72,120).map(t=>[X(t),Y(t*t)]),'red',4)+svgDot(X(x),Y(x*x),7)+'</g>'
  termShow(290,'A parabola with the circle that fits it best at one point',g)
  return 'At x = '+round(x,2)+' the fitting circle has the radius '+round(R,2)+', so the curvature is '+round(k,2)+'. '+(x===0?'The bottom is the sharpest place of the parabola.':'Away from the bottom, the curve straightens out.')
 })
})()
