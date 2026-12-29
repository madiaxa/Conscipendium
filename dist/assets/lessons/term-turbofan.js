'use strict';
;(function(){
 termSliders([['Bypass ratio',0,15,.5,1],['Speed of the airplane (m/s)',100,260,10,240]],(b,v)=>{
  const m=40*(1+b),dv=60000/m,e=2/(2+dv/v);let g=svgTag(20,30,'moves the airplane: '+Math.round(100*e)+'%','neg')+svgTag(600,30,'left in the air: '+Math.round(100-100*e)+'%','red','end')+svgBox(20,46,580,40,'red')+svgBox(20,46,580*e,40,'neg')
  termShow(100,'Energy of the stream, divided into useful work and waste',g)
  return 'For 60 kN of push, '+commas(m)+' kg of air each second must be made '+Math.round(dv)+' m/s faster. '+(b<2?'A thin, fast stream wastes much energy.':b>8?'A broad, gentle stream wastes little. The fan is large, though, and so are its weight and drag.':'')
 })
})()
