'use strict';
;(function(){
 const D=[[1,0],[1.5,0],[2,0],[2.5,1],[3,0],[3.5,0],[4,1],[4.5,0],[5,1],[5.5,1],[6,1],[7,1],[8,1]]
 termSliders([['Weight of an hour of study',0,4,.05,.4],['Hours needed for a chance of 50%',1,9,.1,6]],(w,m)=>{
  const p=x=>1/(1+Math.exp(-w*(x-m))),X=x=>60+x*54,Y=v=>200-v*160;let g=svgSeg(60,200,600,200,'line')+svgSeg(60,120,600,120,'line')+svgSeg(60,40,600,40,'line')+svgTag(50,206,'0','muted','end')+svgTag(50,46,'1','muted','end')
  for(const h of [0,2,4,6,8,10])g+=svgTag(X(h),232,h,'muted','middle')
  g+=svgLine(steps(0,10,100).map(x=>[X(x),Y(p(x))]),'red',4)+D.map(([x,y])=>svgDot(X(x),Y(y),7,y?'neg':'ink')).join('')
  termShow(240,'Chance of passing against hours of study, with observed students as dots',g)
  const L=-D.reduce((s,[x,y])=>s+Math.log(Math.max(1e-12,y?p(x):1-p(x))),0)/D.length
  return 'After 5 hours the model gives '+Math.round(p(5)*100)+'%. The average error score is '+round(L,3)+'. '+(L<.4?'This is about as good as it gets for these students.':L>.7?'Guessing 50% every time would be as good or better, at 0.693.':'There is room for improvement.')
 })
})()
