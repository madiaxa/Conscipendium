'use strict';
;(function(){
 termSliders([['Weight on the left (kg)',5,100,5,20],['Weight on the right (kg)',5,100,5,60]],(a,b)=>{
  const x=4*b/(a+b),X=80+x*115,s=q=>16+Math.sqrt(q)*5
  let g=svgSeg(70,150,550,150,'ink',8)+svgBox(80-s(a)/2,146-s(a),s(a),s(a),'neg')+svgBox(540-s(b)/2,146-s(b),s(b),s(b),'neg')
  g+=svgPath('M'+X+' 156L'+(X-20)+' 192H'+(X+20)+'Z','red',2,'red')+svgTag(80,70,a+' kg','ink','middle')+svgTag(540,70,b+' kg','ink','middle')+svgTag((80+X)/2,226,round(x,2)+' m','muted','middle')+svgTag((540+X)/2,254,round(4-x,2)+' m','muted','middle')+svgSeg(80,206,X,206,'muted')+svgSeg(X,234,540,234,'muted')
  termShow(266,'A plank with a weight at each end and a support at the balance point',g)
  return a+' × '+round(x,2)+' = '+b+' × '+round(4-x,2)+'. The balance point is '+round(x,2)+' m from the left weight. '+(a===b?'Equal weights balance in the middle.':'It lies nearer the heavier side.')
 })
})()
