'use strict';
;(function(){
 termSliders([['First start (distance from 0)',.2,1.8,.01,.9],['Gap to the neighbor',.01,.2,.01,.05]],(r,e)=>{
  const X=v=>40+Math.min(2.6,v)*210;let g='',a=r,b=r+e
  for(let i=0;i<=5;i++){const y=30+i*36;g+=svgSeg(40,y,586,y,'line',1)+svgDot(X(a),y,7,'red')+svgDot(X(b),y,7,'neg');a*=a;b*=b}
  g+=svgSeg(X(1),12,X(1),226,'ink',2,'5 5')+svgTag(X(1),246,'1','ink','middle')+svgTag(40,246,'0','muted','middle')+svgTag(586,246,'beyond 2.6','muted','end')
  termShow(258,'Two starting values followed through five squarings, one line for each step',g)
  const same=(r<1&&r+e<1)||(r>1);return same?'Both go to '+(r>1?'infinity':'0')+'. Neighbors this close share their fate, so nothing dramatic happens here. This is the Fatou set.':r===1?'The first start stays at 1 while its neighbor runs away. The point 1 lies in the Julia set.':'One goes to 0 and the other to infinity. Between them lies the value 1, a point of the Julia set.'
 })
})()
