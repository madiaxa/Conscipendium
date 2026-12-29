'use strict';
;(function(){
 termSliders([['Distance between the nuclei (trillionths of a meter)',40,300,2,74]],d=>{
  const E=x=>436*((1-Math.exp(-.0194*(x-74)))**2-1),e=E(d)
  termPlot('Energy of two hydrogen atoms against their distance',[['',steps(40,300,200).map(x=>[x,E(x)]),'red']],[40,300,-450,150],'Distance (pm)','Energy (kJ/mol)',[[d,e,'','ink']])
  return 'At '+d+' pm the energy is '+Math.round(e).toString().replace('-','−')+' kJ for each mole of molecules. '+(Math.abs(d-74)<4?'This is the lowest point. To separate the atoms you must supply 436.':d<74?'Squeezed too close, the nuclei push each other apart.':d>220?'So far apart, the atoms hardly notice each other.':'The atoms still pull each other together.')
 })
})()
