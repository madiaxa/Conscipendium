'use strict';
;(function(){
 termSliders([['Delayed neutrons (in 10,000)',0,100,5,65],['Seconds that pass',1,60,1,10]],(d,t)=>{
  const T=(1-d/1e4)*1e-4+d/1e4*10,e=.001*t/T,shown=e<13?(e<.7?round(Math.exp(e),2):commas(Math.exp(e))):null
  const g=svgTag(20,34,'average time between generations','muted')+svgBox(20,48,Math.max(3,T*5600),34,'red')+svgTag(Math.max(3,T*5600)>400?500:34+T*5600,110,T<.001?round(T*1000,1)+' ms':Math.round(T*1000)+' ms','red')
  termShow(126,'A bar for the average time between two generations of fissions',g)
  return 'In '+t+(t===1?' second':' seconds')+' the power grows by a factor of about '+(shown||'e to the power '+Math.round(e)+', which would destroy the reactor long before')+'. '+(d===0?'Nothing mechanical could react in time.':'The operators and the control system have time to act.')
 })
})()
