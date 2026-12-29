'use strict';
;(function(){
 termSliders([['Length of the multiplier',.2,1.5,.1,1],['Angle of the multiplier (°)',0,360,5,90]],(r,a)=>{
  const t=a*Math.PI/180,c=r*Math.cos(t),s=r*Math.sin(t),u=3*c-2*s,v=3*s+2*c,cx=310,cy=165,k=25
  let g=svgSeg(130,cy,490,cy,'muted')+svgSeg(cx,10,cx,320,'muted')+svgTag(496,cy+6,'real','muted')+svgTag(cx+10,18,'i','muted')
  for(let i=-6;i<7;i++)g+=svgSeg(cx+i*k,cy-4,cx+i*k,cy+4,'muted',1)+svgSeg(cx-4,cy+i*k*.98,cx+4,cy+i*k*.98,'muted',1)
  g+=svgArrow(cx,cy,cx+3*k,cy-2*k,'neg',4)+svgArrow(cx,cy,cx+u*k,cy-v*k,'red',4)
  g+=svgTag(20,40,'before: 3 + 2i','neg')+svgTag(20,300,'after','red')
  termShow(324,'A plane with the point 3 + 2i and its image after multiplication',g)
  const show=(x,y)=>round(x,2)+(y<-.005?' − ':' + ')+round(Math.abs(y),2)+'i'
  return 'The multiplier is '+show(c,s)+', and the result is '+show(u,v)+'. The point turned by '+a+'° and its distance from the origin was multiplied by '+round(r,1)+'.'+(a===90&&r===1?' This multiplier is i itself.':a===180&&r===1?' This multiplier is −1.':'')
 })
})()
