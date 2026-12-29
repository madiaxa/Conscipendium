'use strict';
;(function(){
 termSliders([['Thickness of the wall (nm)',.1,2,.1,.5],['Missing energy (eV)',.5,4,.5,1]],(w,V)=>{
  const k=Math.sqrt(V/.0381),f=Math.exp(-2*k*w),X0=230,X1=X0+90*w
  // The height of the wave falls by e to the power -kw inside the wall.
  let g=svgBox(X0,40,X1-X0,140,'soft','ink')+svgSeg(20,180,600,180,'ink',2)+svgLine(steps(20,X0,200).map(x=>[x,120-45*Math.cos((X0-x)/9)]),'red',3)+svgLine(steps(0,1,60).map(t=>[X0+t*(X1-X0),120-45*Math.exp(-k*w*t)]),'red',3)+svgLine(steps(X1,600,200).map(x=>[x,120-45*Math.exp(-k*w)*Math.cos((x-X1)/9)]),'red',3)
  g+=svgTag((X0+X1)/2,28,'wall','muted','middle')
  termShow(200,'A wave that meets a wall, shrinks inside it and goes on with a smaller height',g)
  const one=1/f
  return 'The wall lowers the chance by a factor of about '+(one<100?round(one,1):one<1e6?commas(+one.toPrecision(2)):one<1e9?round(one/1e6,0)+' million':one<1e12?round(one/1e9,0)+' billion':'a trillion or more')+'. Each 0.1 nm counts for a factor of '+round(Math.exp(.2*k),1)+'.'
 })
})()
