'use strict';
;(function(){
 termSliders([['Strength of the noise',0,5,.1,3],['Measurements averaged',1,200,1,1]],(s,n)=>{
  let k=17;const r=()=>{k=(k*48271)%2147483647;return k/2147483647},z=()=>Math.sqrt(-2*Math.log(r()))*Math.cos(6.283185*r());const f=t=>Math.exp(-(((t-.6)/.05)**2)),N=steps(0,1,200).map(t=>[t,f(t),z()*s/Math.sqrt(n)]),Y=v=>Math.max(4,Math.min(206,115-v*Math.min(90,36/Math.max(.01,s/Math.sqrt(n)))))
  termShow(210,'A pulse with noise, averaged over the chosen number of measurements',svgLine(N.map(p=>[20+580*p[0],Y(p[1]+p[2])]),'red',2)+svgLine(N.map(p=>[20+580*p[0],Y(p[1])]),'neg',2,'6 5'))
  const q=s?n/s/s:Infinity;return s?'At the top of the pulse, signal to noise is '+round(q,q<10?2:0)+' to 1 in power, or '+round(10*Math.log10(q),1).toString().replace('-','−')+' decibels. '+(q<4?'You could not swear that anything is there.':q<25?'The pulse begins to stand out.':'The pulse is clear.')+' The dashed line shows the pulse without noise.':'Without noise a single measurement is enough.'
 })
})()
