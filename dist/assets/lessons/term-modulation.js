'use strict';
;(function(){
 termChoice(['Strength (AM)','Frequency (FM)','Phase'],(k,d,f)=>{
  d/=100;const X=steps(0,1,900),m=t=>k===2?(Math.sin(2*Math.PI*f*t)>=0?1:-1):Math.sin(2*Math.PI*f*t),C=26
  const w=t=>k===0?(1+d*m(t))/2*Math.sin(2*Math.PI*C*t):k===1?Math.sin(2*Math.PI*C*t-d*14/f*Math.cos(2*Math.PI*f*t)):Math.sin(2*Math.PI*C*t+(m(t)>0?0:d*Math.PI))
  termShow(250,'The message above and the modulated carrier below',svgTag(20,18,'message','neg')+svgLine(X.map(t=>[20+t*580,60-26*m(t)]),'neg',3)+svgTag(20,122,'what is sent','red')+svgLine(X.map(t=>[20+t*580,190-48*w(t)]),'red',2))
  return ['The message is the outline of the wave. Noise that changes the strength is heard as crackle.','The waves crowd together where the message is high and spread where it is low. The strength stays the same, which makes FM robust against crackle.','The wave jumps to another point of its swing whenever the message changes. Here the message is a row of ones and zeros.'][k]+(d<.02?' At zero depth nothing of the message is left.':'')
 },[['Depth of the change (%)',0,100,5,80],['Swings of the message',1,4,1,2]])
})()
