'use strict';
;(function(){
 termSliders([['Interval begins at',1,10,.5,1],['Interval ends at',1.5,20,.5,4],['Multiply by',.5,10,.5,3]],(a,b,m)=>{
  if(b<=a)b=a+.5;const X=v=>20+v*2.9,Z=v=>20+(Math.log10(v)+.31)*220;let g=svgTag(20,24,'ordinary ruler','muted')+svgSeg(20,70,600,70,'muted')+svgBox(X(a),40,Math.max(2,X(b)-X(a)),12,'neg')+svgBox(X(a*m),56,Math.max(2,X(b*m)-X(a*m)),12,'red')
  g+=svgTag(20,122,'ruler for multiplication','muted')+svgSeg(20,170,600,170,'muted')+svgBox(Z(a),138,Z(b)-Z(a),12,'neg')+svgBox(Z(a*m),154,Z(b*m)-Z(a*m),12,'red');for(const v of [1,10,100])g+=svgSeg(Z(v),170,Z(v),178,'muted')+svgTag(Z(v),200,v,'muted','middle')
  termShow(210,'An interval in blue and its multiple in red, on two rulers',g)
  return 'Ordinary length: '+round(b-a,1)+' before and '+round((b-a)*m,1)+' after. Fair for multiplication, the natural logarithm of the end divided by the beginning: '+round(Math.log(b/a),3)+' before and '+round(Math.log(b/a),3)+' after.'
 })
})()
