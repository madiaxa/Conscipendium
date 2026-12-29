'use strict';
;(function(){
 termSliders([['Angle between the two directions (°)',0,180,5,60]],a=>{
  const p=Math.cos(a*Math.PI/360)**2,r=a*Math.PI/180,x=150+88*Math.sin(r),y=120-88*Math.cos(r),bar=(y,s,v,c)=>svgTag(410,y+27,s,'ink','end')+svgBox(424,y,130,40,'soft','muted')+svgBox(424,y,130*v,40,c)+svgTag(612,y+27,Math.round(100*v)+'%','ink','end')
  const g=svgDot(150,120,96,'none','line')+svgArrow(150,120,150,32,'ink',5)+svgArrow(150,120,x,y,'red',5)+bar(60,'along',p,'red')+bar(130,'against',1-p,'neg')
  termShow(240,'The prepared direction and the measured direction, beside the chances of the two answers',g)
  return 'The spin was prepared straight up and is measured at '+a+'°. The answer is “along” with a chance of '+Math.round(100*p)+'% and “against” with '+Math.round(100*(1-p))+'%. The average is '+round(Math.cos(r),2)+'.'
 })
})()
