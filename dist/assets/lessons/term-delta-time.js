'use strict';
;(function(){
 termChoice(['Use delta time','Move 2 pixels each frame'],(k,a,b)=>{
  let g='';const D=f=>k?2*f*3:360
  ;[a,b].forEach((f,i)=>{const y=50+i*80,x=20+D(f)*.62;g+=svgTag(20,y-20,f+' frames a second',i?'red':'neg')+svgSeg(20,y+20,600,y+20,'line',3);const n=Math.min(60,Math.round(f*3/4));for(let j=0;j<=n;j++)g+=svgSeg(20+(x-20)*j/n,y+12,20+(x-20)*j/n,y+28,'muted',1);g+=svgDot(x,y+20,10,i?'red':'neg')})
  termShow(176,'Two tracks with the distance each hero has covered; one tick for every four frames',g)
  return k?'After 3 seconds the heroes have run '+D(a)+' and '+D(b)+' pixels. '+(a===b?'They agree only because the computers are equally fast.':'The faster computer wins an unfair race.'):'Both have run 360 pixels. One takes steps of '+round(120/a,1)+' pixels and the other of '+round(120/b,1)+'.'
 },[['First computer (frames a second)',15,144,1,60],['Second computer (frames a second)',15,144,1,30]])
})()
