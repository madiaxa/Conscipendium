'use strict';
;(function(){
 const plus=(v,d)=>(+v).toFixed(d).replace('-','−')
 termSliders([['Transfer a (V/m)',-5,10,.5,0]],a=>{
  const one=5-a,two=a,Y=v=>200-v*17
  let g=svgSeg(40,Y(0),590,Y(0),'muted',2)
  ;[[120,one,'neg','slope of φ'],[310,two,'muted','change of A'],[500,5,'red','electric field']].forEach(([x,v,c,name])=>{g+=svgBox(x-45,Math.min(Y(0),Y(v)),90,Math.abs(v)*17,c)+svgTag(x,v<0?Y(v)+24:Y(v)-10,plus(v,1),'ink','middle')+svgTag(x,326,name,'ink','middle')})
  termShow(340,'Share of the electric field from each potential, and their sum',g)
  return 'φ = '+(one?plus(-one,1)+' x':'0')+' and A = '+(two?plus(-two,1)+' t':'0')+'. The parts are '+plus(one,1)+' and '+plus(two,1)+' V/m, and together they give 5.0 V/m. A test charge feels only the sum.'
 })
})()
