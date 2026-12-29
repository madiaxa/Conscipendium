'use strict';
;(function(){
 termSliders([['Half angle of the cone in degrees',0,180,5,30]],d=>{
  const t=d*Math.PI/180,p=180*(1-Math.cos(t)),R=105,x=160,y=145,w=R*Math.sin(t),h=y-R*Math.cos(t)*.94,a=-p*Math.PI/180
  let g=svgTag(x,24,'Path of the field','muted','middle')+svgDot(x,y,R,'node','muted')+'<ellipse cx="'+x+'" cy="'+h.toFixed(1)+'" rx="'+w.toFixed(1)+'" ry="'+(w*.34).toFixed(1)+'" fill="none" stroke="var(--red)" stroke-width="4"/>'+svgArrow(x,y,x+w*.94,h+w*.34*.34,'ink',3)
  g+=svgTag(460,24,'Phase','muted','middle')+svgDot(460,145,90,'node','muted')+svgSeg(460,145,550,145,'muted',2,'5 5')+svgArrow(460,145,460+90*Math.cos(a),145-90*Math.sin(a),'red',5)
  termShow(265,'A cone on a sphere and the phase as an arrow on a circle',g)
  return 'The size of the Berry phase is '+round(p,1)+'°. '+(d===0||d===180?'The wave returns as it was.':d===90?'The wave returns upside down.':'The dashed line shows the phase without the trip.')
 })
})()
