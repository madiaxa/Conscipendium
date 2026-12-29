'use strict';
;(function(){
 termSliders([['Nose above the horizon (°)',-15,25,1,6],['Path above the horizon (°)',-20,20,1,0]],(nose,path)=>{
  const a=nose-path,r=Math.PI/180,x=310,y=130,N=[Math.cos(nose*r),-Math.sin(nose*r)],P=[Math.cos(path*r),-Math.sin(path*r)]
  let g=svgSeg(20,y,600,y,'line',2,'5 5')+svgTag(24,y-8,'horizon','muted')
  g+=svgSeg(x-N[0]*110,y-N[1]*110,x+N[0]*110,y+N[1]*110,'ink',12)+svgSeg(x-N[0]*110,y-N[1]*110,x-N[0]*110-N[1]*-34,y-N[1]*110-N[0]*34,'ink',9)
  g+=svgArrow(x,y,x+N[0]*230,y+N[1]*230,'red',3)+svgArrow(x,y,x+P[0]*230,y+P[1]*230,'neg',3)
  g+=svgTag(24,250,'red: where the nose points','red')+svgTag(596,250,'blue: where it travels','neg','end')
  termShow(262,'A simplified airplane with one arrow along its nose and one along its path',g)
  return 'Angle of attack '+a+'°. '+(a>15?'Most wings would have stalled here, at any speed.':a>10?'High, as in slow flight just before landing.':a>=0?'An ordinary angle for flying.':'The air meets the upper side of the wing, so an ordinary wing pushes down.')
 })
})()
