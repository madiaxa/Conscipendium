'use strict';
;(function(){
 termSliders([['Stretch (%)',0,2,.01,.1],['Yield strength (N/mm²)',150,600,10,250]],(e,y)=>{
  const E=2000,ey=y/E,H=60,f=x=>x<=ey?E*x:y+H*(x-ey),s=f(e),r=Math.max(0,e-s/E)
  termPlot('Stress against stretch',[['pulling',[[0,0],[ey,y],[2,f(2)]],'red'],['letting go',[[e,s],[r,0]],'neg']],[0,2,0,800],'Stretch (%)','Stress (N/mm²)',[[e,s,'','ink']])
  return 'At a stretch of '+round(e,2)+'% the stress is '+commas(s)+' N/mm². '+(r<.0005?'The rod springs back completely.':'The rod has yielded. After you let go, '+round(r,2)+'% remains, '+round(r*10,1)+' mm for each meter.')
 })
})()
