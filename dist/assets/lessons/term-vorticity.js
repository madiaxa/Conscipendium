'use strict';
;(function(){
 termChoice(['River near its bank','Turning plate','Whirl around a drain'],(k,t)=>{
  let g='';const W=(x,y,a)=>{let s=svgDot(x,y,20,'paper','red');for(let i=0;i<2;i++)s+=svgSeg(x-20*Math.cos(a+i*Math.PI/2),y-20*Math.sin(a+i*Math.PI/2),x+20*Math.cos(a+i*Math.PI/2),y+20*Math.sin(a+i*Math.PI/2),i?'ink':'red',i?2:4);return s}
  if(k===0){g+=svgBox(10,206,600,20,'muted','muted',0);for(let i=0;i<6;i++)g+=svgArrow(20,40+i*30,40+(6-i)*46,40+i*30,'neg',2);const u=60+t*4.6;g+=W(u,130,t*.045)}
  else{for(const r of [40,75,110])g+='<circle cx="310" cy="125" r="'+r+'" fill="none" stroke="var(--neg)" stroke-width="2"/>';const a=t/100*2*Math.PI;g+=svgDot(310,125,4)+W(310+92*Math.cos(a-Math.PI/2),125+92*Math.sin(a-Math.PI/2),k===1?a:0)}
  termShow(250,'A small wheel with a cross carried by a flow',g)
  return ['The path is straight, but the water is faster on one side of the wheel. It spins, so there is vorticity.','The water turns like a solid plate. During one round the wheel also turns once around itself. The vorticity is twice the turning rate.','The wheel goes around the drain, but its cross keeps pointing the same way. Outside the core the vorticity is zero.'][k]
 },[['Time',0,100,1,20]])
})()
