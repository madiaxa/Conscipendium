'use strict';
;(function(){
 termSliders([['Second harmonic, 220 Hz (%)',0,100,5,50],['Third harmonic, 330 Hz (%)',0,100,5,0],['Fourth harmonic, 440 Hz (%)',0,100,5,0]],(b,c,d)=>{
  const A=[1,b/100,c/100,d/100],top=A.reduce((x,y)=>x+y,0),X=t=>30+t*280,w=t=>A.reduce((s,a,i)=>s+a*Math.sin(2*Math.PI*(i+1)*t),0)
  let g=svgSeg(30,90,590,90,'line')+svgLine(steps(0,2,400).map(t=>[X(t),90-w(t)/top*76]),'red',4)
  for(let i=0;i<=2;i++)g+=svgSeg(X(i),12,X(i),170,'muted',1.5,'5 5')
  A.forEach((a,i)=>{g+=svgBox(80+i*130,262-a*60,60,a*60,i?'neg':'ink')+svgTag(110+i*130,286,(i+1)*110,'muted','middle')});g+=svgTag(600,286,'Hz','muted','end')
  termShow(296,'The mixed wave over two periods, and bars for the strength of each harmonic',g)
  return 'The wave repeats 110 times a second whatever you add, because each harmonic fits a whole number of times into one period. '+(b+c+d===0?'A single harmonic is a pure and rather dull tone.':'The shape changes, and with it the color of the sound.')
 })
})()
