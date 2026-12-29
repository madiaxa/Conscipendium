'use strict';
;(function(){
 termSliders([['First number',1,5,.1,2],['Second number',1,10,.1,3]],(a,b)=>{
  b=Math.min(b,10/a);const X=v=>30+560*Math.log10(v);let g=svgBox(20,96,580,50,'soft','ink')
  for(let i=1;i<=10;i++)g+=svgSeg(X(i),96,X(i),112,'ink',2)+svgTag(X(i),136,i,'ink','middle')
  g+=svgSeg(X(1),80,X(a),80,'red',8)+svgSeg(X(a),80,X(a*b),80,'neg',8)+svgSeg(X(a*b),66,X(a*b),112,'red',3)
  g+=svgTag(30,30,'red: log '+round(a,1)+' = '+round(Math.log10(a),3),'red')+svgTag(600,30,'blue: log '+round(b,1)+' = '+round(Math.log10(b),3),'neg','end')
  termShow(156,'Two lengths laid end to end above a logarithmic ruler',g)
  return round(a,1)+' × '+round(b,2)+' = '+round(a*b,2)+'. On the ruler the two lengths add up to '+round(Math.log10(a*b),3)+', the logarithm of the product.'
 })
})()
