'use strict';
;(function(){
 termSliders([['Temperature at the ground (°C)',0,35,1,20],['Temperature at 1 km (°C)',-10,35,.5,14]],(a,b)=>{
  const p=a-9.8,th=b+9.8,X=t=>40+(t+15)*10,up=p>b+.15,eq=Math.abs(p-b)<=.15;let g=svgSeg(40,210,520,210,'muted')+svgSeg(40,50,520,50,'line')+svgTag(600,215,'ground','muted','end')+svgTag(600,55,'1 km','muted','end')
  g+=svgSeg(X(a),210,X(b),50,'neg',4)+svgSeg(X(a),210,X(p),50,'red',4,'8 6')+svgDot(X(p),50,9,'red')+(eq?'':up?svgArrow(X(p),38,X(p),6,'red',4):svgArrow(X(p),62,X(p),100,'red',4))+svgDot(X(b),50,6,'neg')
  g+=svgTag(40,240,'blue: surroundings','neg')+svgTag(560,240,'red: lifted parcel','red','end')
  termShow(250,'Temperature against height for the surroundings and a lifted parcel',g)
  return 'The lifted parcel cools to '+round(p,1)+' °C and finds '+round(b,1)+' °C around it. The potential temperature is '+a+' °C at the ground and about '+round(th,1)+' °C at 1 km. '+(eq?'They agree, so the parcel stays where it is put.':up?'It falls with height, so the parcel is warmer than its surroundings and rises on. The air overturns.':'It rises with height, so the parcel sinks back. The air is stable.')
 })
})()
