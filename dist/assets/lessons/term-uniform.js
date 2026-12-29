'use strict';
;(function(){
 termSliders([['n',1,60,1,5],['Half width of the band',.05,.5,.05,.2],['Right end of the interval',.5,1,.01,1]],(n,e,r)=>{
  const X=x=>50+x*540,Y=y=>220-y*180,S=steps(0,r,300);let g=svgBox(50,Y(e),540*r,Y(-Math.min(e,.15))-Y(e),'tint','red',0)+svgSeg(50,220,590,220,'muted')+svgLine(S.map(x=>[X(x),Y(x**n)]),'neg',4)+svgTag(44,Y(1)+6,'1','muted','end')+svgTag(44,Y(0)+6,'0','muted','end')+svgSeg(X(r),30,X(r),226,'muted',2,'5 5')
  const c=e**(1/n);if(c<r)g+=svgDot(X(c),Y(e),6,'red');termShow(254,'The curve x to the power n with a band around zero',g)
  return r<1?'On [0, '+round(r,2)+'] the largest value is '+round(r**n,3)+'. '+(r**n<=e?'The whole curve lies in the band. ':'It will lie in the band from n = '+Math.ceil(Math.log(e)/Math.log(r))+' on. ')+'Here the convergence is uniform.':'The curve leaves the band at x = '+round(c,3)+'. However large n is, it leaves it somewhere before 1. The convergence is not uniform.'
 })
})()
