'use strict';
;(function(){
 termChoice(['Medium wave, 1 MHz','FM radio, 100 MHz','Aircraft radio, 125 MHz','Wi-Fi, 2,400 MHz'],i=>{
  const f=[1,100,125,2400][i],w=300/f,q=w/4,say=m=>m>=1?round(m,m<10?2:0)+' m':round(m*100,1)+' cm'
  let g=svgSeg(20,200,600,200,'muted',3)+svgSeg(110,200,110,70,'red',7)+svgSeg(110,200,110,330,'line',5,'8 6')
  g+=svgLine(steps(110,590,160).map(x=>[x,135-60*Math.cos((x-110)/480*2*Math.PI)]),'neg',3)
  g+=svgTag(128,60,'rod '+say(q),'red')+svgTag(596,62,'one wave '+say(w),'neg','end')+svgTag(128,300,'mirror image in the ground','muted')
  termShow(340,'A rod on the ground, its mirror image, and one wavelength drawn to the same scale',g)
  return 'At '+commas(f)+' MHz a wave is 300 / '+commas(f)+' = '+say(w)+' long, so a rod on the ground should be about '+say(q)+'. '+['A mast of that height is a tall building project, which is why such stations use whole towers.','The whip on an old car roof has about this length.','A little shorter than for FM radio.','The antenna fits inside the plastic case.'][i]
 })
})()
