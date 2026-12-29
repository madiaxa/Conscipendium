'use strict';
;(function(){
 termSliders([['Speed (m/s)',0,100,1,40],['Density of the air (kg/m³)',.3,1.3,.05,1.2]],(v,d)=>{
  const q=.5*d*v*v
  termPlot('Dynamic pressure against speed',[['',steps(0,100,100).map(x=>[x,.5*d*x*x]),'red']],[0,100,0,7000],'Speed (m/s)','Pressure (Pa)',[[v,q,'','ink']])
  return 'At '+v+' m/s, or '+Math.round(v*3.6)+' km/h, the dynamic pressure is ½ × '+round(d,2)+' × '+v+'² = '+commas(q)+' Pa. On each square meter this presses like '+commas(q/9.8)+' kg. '+(d<.6?'The air is as thin here as at the height where airliners fly.':'')
 })
})()
