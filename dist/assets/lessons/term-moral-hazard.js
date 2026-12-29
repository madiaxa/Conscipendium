'use strict';
;(function(){
 termSliders([['Part of each loss the rider pays',0,400,10,0],['Trouble of locking',0,8,.5,4]],(d,c)=>{
  const lock=c+.002*d,no=.02*d,L=lock<no;let g=''
  ;[['cost for the rider when locking: '+round(lock,2),lock,'neg'],['cost for the rider when not locking: '+round(no,2),no,'red']].forEach(([t,v,q],i)=>{g+=svgTag(20,30+i*72,t,q)+svgBox(20,42+i*72,Math.max(2,v*58),24,q)})
  termShow(150,'Expected costs of the rider with and without locking',g)
  return 'The rider '+(L?'locks':'does not lock')+' the bicycle. The insurer pays '+round((L?.002:.02)*(400-d),2)+' for each trip on average. '+(L?'The incentive works.':c<7.2?'For both together, locking would be cheaper: it saves '+round(.018*400,2)+' and costs '+round(c,1)+'.':'Here the trouble costs more than it saves, so not locking is the sensible choice for both.')
 })
})()
