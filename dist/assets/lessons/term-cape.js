'use strict';
;(function(){
 termSliders([['CAPE (J/kg)',0,5000,100,2000]],c=>{
  const v=Math.sqrt(2*c)
  termPlot('Updraft speed against CAPE, for the ideal case and for half of it',[['ideal',steps(0,5000,100).map(x=>[x,Math.sqrt(2*x)]),'red'],['typical',steps(0,5000,100).map(x=>[x,Math.sqrt(2*x)/2]),'neg']],[0,5000,0,110],'CAPE (J/kg)','Updraft (m/s)',[[c,v,'','ink'],[c,v/2,'','ink']])
  return 'The upper limit is '+Math.round(v)+' m/s, and a real updraft reaches roughly '+Math.round(v/2)+' m/s, or '+Math.round(v/2*3.6)+' km/h. '+(c<500?'Little energy: small showers at most.':c<2500?'Enough for thunderstorms, if something lifts the air.':'Strong storms with large hail are possible.')+' Four times the energy gives twice the speed.'
 })
})()
