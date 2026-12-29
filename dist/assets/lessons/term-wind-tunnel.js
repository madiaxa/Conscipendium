'use strict';
;(function(){
 termSliders([['Size of the model (% of the original)',5,100,5,25],['Speed of the wind (m/s)',10,340,5,60],['Air pressure in the tunnel (bar)',1,10,.5,1]],(s,v,p)=>{
  const q=s/100*v/60*p,need=60/(s/100)/p;let g=svgBox(20,24,580,150,'none','ink')+Array.from({length:5},(_,i)=>svgArrow(36,48+i*26,70+v*.28,48+i*26,'neg',3)).join('')+svgSeg(400,120,400,172,'muted',6)+'<ellipse cx="400" cy="100" rx="'+(12+s*1.3)+'" ry="'+(4+s*.22)+'" fill="var(--red)"/>'
  termShow(186,'A model in a wind tunnel',g)
  return 'The Reynolds number is '+round(100*q,0)+'% of that in flight. '+(Math.abs(q-1)<.06?'It matches.':'It would match at '+commas(need)+' m/s.')+(v>240||need>240&&Math.abs(q-1)>=.06?' So close to the speed of sound, other effects appear and spoil the comparison. Higher pressure helps.':'')
 })
})()
