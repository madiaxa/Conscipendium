'use strict';
;(function(){
 termSliders([['Tosses',10,60,2,20],['Heads',0,60,1,15]],(n,h)=>{
  h=Math.min(h,n);let c=1,P=[];for(let k=0;k<=n;k++){P.push(c/2**n);c=c*(n-k)/(k+1)}const d=Math.abs(h-n/2),mx=Math.max(...P),w=570/(n+1);let p=0,g=svgSeg(20,180,600,180,'muted')
  P.forEach((q,k)=>{const on=Math.abs(k-n/2)>=d-1e-9;if(on)p+=q;g+=svgBox(25+k*w,180-160*q/mx,Math.max(2,w-3),160*q/mx,on?'red':'line')})
  g+=svgTag(25,206,'0 heads','muted')+svgTag(595,206,n+' heads','muted','end')
  termShow(216,'Chances of each number of heads for a fair coin, with the results at least as extreme filled',g)
  p=Math.min(1,p);return h+' heads in '+n+' tosses. A fair coin does at least as extreme as this, in either direction, with probability '+(p<.0001?'below 0.0001':round(p,4))+'. '+(p<.05?'That is below 0.05, so luck is a poor explanation.':'That is not unusual for a fair coin. It does not prove that the coin is fair.')
 })
})()
