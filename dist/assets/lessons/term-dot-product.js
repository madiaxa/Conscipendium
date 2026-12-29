'use strict';
;(function(){
 termSliders([['Direction of the second arrow (°)',0,360,1,27],['Its length',.5,5,.1,2.2]],(a,l)=>{
  const t=a*Math.PI/180,x=l*Math.cos(t),y=l*Math.sin(t),d=3*x+4*y,cx=310,cy=150,k=27,p=d/25
  let g=svgSeg(150,cy,470,cy,'line')+svgSeg(cx,8,cx,292,'line')+svgSeg(cx-3*k*1.8,cy+4*k*1.3*1.38,cx+3*k*1.8,cy-4*k*1.3*1.38,'line',1,'4 4')
  g+=svgSeg(cx+x*k,cy-y*k,cx+3*p*k,cy-4*p*k,'muted',2,'5 4')+svgSeg(cx,cy,cx+3*p*k,cy-4*p*k,'ink',8)+svgArrow(cx,cy,cx+3*k,cy-4*k,'neg',4)+svgArrow(cx,cy,cx+x*k,cy-y*k,'red',4)
  g+=svgTag(12,30,'(3, 4)','neg')+svgTag(12,290,'('+round(x,1)+', '+round(y,1)+')','red')+svgTag(608,290,'thick: the shadow','ink','end')
  termShow(302,'Two arrows from one point, with the shadow of the second on the first',g)
  return '3 × '+round(x,2)+' + 4 × '+round(y,2)+' = '+round(d,2)+'. '+(Math.abs(d)<.3?'Nearly zero: the arrows stand at a right angle.':d>0?'Positive: they point more or less the same way.':'Negative: they point apart.')+' It equals the length 5 times the length of the shadow.'
 })
})()
