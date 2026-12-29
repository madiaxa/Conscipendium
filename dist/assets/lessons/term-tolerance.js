'use strict';
;(function(){
 termSliders([['Pin (mm)',19.5,20.5,.05,20],['Hole (mm)',19.8,21,.05,20.3],['Tolerance of both (± mm)',0,.4,.02,.1]],(p,h,b)=>{
  const a=b,X=v=>30+(v-19)*225,g0=h-b-p-a,g1=h+b-p+a;let g=svgSeg(30,150,600,150,'muted');for(const v of [19,19.5,20,20.5,21,21.5])g+=svgSeg(X(v),150,X(v),158,'muted')+svgTag(X(v),182,v+'','muted',v===19?'start':v===21.5?'end':'middle')
  g+=svgBox(X(p-a),92,Math.max(3,X(p+a)-X(p-a)),34,'neg')+svgBox(X(h-b),36,Math.max(3,X(h+b)-X(h-b)),34,'red')+svgTag(30,60,'hole','red')+svgTag(30,116,'pin','neg')
  termShow(192,'Permitted ranges of the pin and the hole in millimeters',g)
  return 'The gap lies between '+round(g0,2).toString().replace('-','−')+' and '+round(g1,2)+' mm. '+(g0>=0?'Every pin fits every hole.':g1<=0?'No pin fits any hole.':'Some pairs jam, because the largest pins are thicker than the smallest holes.')
 })
})()
