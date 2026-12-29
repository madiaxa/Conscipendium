'use strict';
;(function(){
 termSliders([['Direction of your step (° from east)',0,360,1,0]],a=>{
  const t=a*Math.PI/180,s=2*Math.cos(t)+3*Math.sin(t),cx=310,cy=150;let g=''
  for(let i=-6;i<=6;i++){const o=i*28,nx=2/Math.sqrt(13),ny=-3/Math.sqrt(13),x=cx+nx*o,y=cy+ny*o,h=Math.sqrt(Math.max(0,140*140-o*o));g+=h>5?svgSeg(x-ny*h,y+nx*h,x+ny*h,y-nx*h,i===0?'muted':'line',i===0?2.5:1.5):''}
  g+=svgArrow(cx,cy,cx+2*34,cy-3*34,'red',5)+svgArrow(cx,cy,cx+100*Math.cos(t),cy-100*Math.sin(t),'neg',5)+svgDot(cx,cy,6)+svgTag(20,30,'red: the gradient','red')+svgTag(20,286,'blue: your step','neg')+svgTag(600,286,'lines: equal height','muted','end')
  termShow(300,'Contour lines, the gradient across them and the chosen direction',g)
  return 'In this direction the ground '+(Math.abs(s)<.06?'stays level. You walk along a contour line.':s>0?'rises '+round(s,2)+' units for each unit you walk.':'falls '+round(-s,2)+' units for each unit you walk.')+(s>3.6?' This is the steepest way up, the direction of the gradient.':s<-3.6?' This is the steepest way down.':' The steepest ascent is 3.61.')
 })
})()
