'use strict';
;(function(){
 const plus=(v,d)=>(+v).toFixed(d).replace('-','−')
 const T=v=>-v/Math.sqrt(1-v*v)*300/299.792458
 termSliders([['Speed of the train (share of the speed of light)',-.95,.95,.01,.1]],v=>{
  termPlot('Time of the second flash on the train against the speed of the train',[['',steps(-.95,.95,200).map(x=>[x,T(x)]),'red']],[-1,1,-3.2,3.2],'Speed (share of c)','Microseconds',[[v,T(v),'','ink']])
  return Math.abs(v)<.005?'At rest the passenger agrees with you. Both lamps flash together.':'At '+plus(v,2)+' c, γ is '+round(1/Math.sqrt(1-v*v),2)+'. On the train the second lamp flashes '+Math.abs(T(v)).toFixed(2)+' microseconds '+(v>0?'before':'after')+' the first. '+(Math.abs(v)<.35?'At low speed the difference is nearly in proportion to the speed.':'Now γ makes it grow faster than the speed.')
 })
})()
