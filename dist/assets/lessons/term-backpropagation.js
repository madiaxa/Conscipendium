'use strict';
;(function(){
 termSliders([['Input',-4,4,.5,2],['Weight w',-5,5,.5,3]],(x,w)=>{
  const y=2*x*w,r=2*x,a=.5
  let g=''
  const box=(X,t,c='ink')=>{g+=svgBox(X-55,40,110,46,'soft',c,6)+svgTag(X,69,t,c,'middle')}
  box(70,'input '+round(x,1));box(230,'× w = '+round(x*w,1));box(390,'× 2');box(550,round(y,1),'neg')
  for(const X of [125,285,445])g+=svgArrow(X+3,63,X+47,63,'neg',3)
  for(const [X,t] of [[470,'1'],[310,'2'],[150,round(r,1)]])g+=svgArrow(X+25,130,X-25,130,'red',3)+svgTag(X,160,t,'red','middle')
  g+=svgTag(20,200,'rate of the output, collected from right to left','red')
  termShow(214,'Values running forward through two steps and rates running backward',g)
  return 'The output is '+round(y,1)+', and its rate for w is 2 × '+round(x,1)+' = '+round(r,1)+'. Check it: with w larger by 0.5 the output is '+round(2*x*(w+a),1)+', a change of '+round(r*a,2)+'. '+(x===0?'With input 0 the weight has no influence, so it gets no blame.':'The rate depends on the input and not on w.')
 })
})()
