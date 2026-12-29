'use strict';
;(function(){
 termSliders([['Wind speed (% of the critical speed)',40,120,1,80]],v=>{
  const d=(v-100)/100*1.6,f=t=>.12*Math.exp(d*t)*Math.sin(2*Math.PI*2*t),broke=v>100
  termPlot('Movement of the wing tip after a tap',[['',steps(0,5,600).map(t=>[t,f(t)]),'red']],[0,5,-.6,.6],'Time (s)','Bend')
  return v<100?'The air takes energy out of the motion. After '+round(Math.log(10)/-d,1)+' s the shake has shrunk to a tenth.':v===100?'The shake neither grows nor fades. The smallest gust more, and it will grow.':'The wind feeds the motion. The shake doubles every '+round(Math.log(2)/d,1)+' s until something breaks.'
 })
})()
