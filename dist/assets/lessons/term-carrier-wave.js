'use strict';
;(function(){
 termChoice(['AM: change the height','FM: change the frequency'],(k,s)=>{
  const X=steps(0,1,900),m=x=>Math.sin(2*Math.PI*2*x)
  let g=svgTag(20,24,'message','neg')+svgLine(X.map(x=>[20+x*580,64-s/100*26*m(x)]),'neg',3)+svgTag(20,124,'wave that is sent','red')
  g+=svgLine(X.map(x=>[20+x*580,k?196-44*Math.sin(2*Math.PI*30*x-s/100*8*Math.cos(4*Math.PI*x)):196-30*(1+s/100*.9*m(x))*Math.sin(2*Math.PI*30*x)]),'red',2)
  termShow(262,'A slow message above and the fast carrier that has been changed by it below',g)
  return s===0?'Without a message, only the steady carrier is left. The receiver hears silence, not noise.':k?'The height stays the same. The waves crowd together where the message is high and spread out where it is low.':'The frequency stays the same. The outline of the wave follows the message.'
 },[['Loudness of the message (%)',0,100,5,70]])
})()
