'use strict';
;(function(){
 termSliders([['Spread of the position (nm)',.05,1,.05,.3]],s=>{
  const v=57.88/s,bell=(x0,w,c)=>svgLine(steps(-125,125,120).map(x=>[x0+x,170-110*Math.exp(-x*x/2/w/w)]),c,4)
  // The two widths are drawn on fixed scales, so one shrinks as the other grows.
  const g=svgTag(160,28,'position','ink','middle')+svgTag(460,28,'velocity','ink','middle')+svgSeg(25,170,295,170,'muted',2)+svgSeg(325,170,595,170,'muted',2)+bell(160,Math.max(2,55*s),'red')+bell(460,Math.max(2,55*v/579),'neg')+svgTag(160,204,'± '+round(s,2)+' nm','red','middle')+svgTag(460,204,'± '+round(v,0)+' km/s','neg','middle')
  termShow(220,'Two bell curves for the scatter of position and velocity of an electron',g)
  return 'The position scatters by '+round(s,2)+' nm and the velocity by at least '+round(v,0)+' km/s. The product stays the same. Curves of this bell shape are the only ones that reach the limit.'
 })
})()
