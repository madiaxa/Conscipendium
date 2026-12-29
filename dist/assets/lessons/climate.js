'use strict';
;(function(){
 const lab=(id,rows,calc)=>sliders('#cl'+id,rows,(...x)=>$('#cl'+id+'Read').textContent=calc(...x))
 lab('Balance',[['Planetary albedo (%)',20,40,1,30],['Outgoing infrared (W/m²)',210,260,1,238]],(a,o)=>{
  const f=1361*(1-a/100)/4
  return 'Absorbed '+round(f,2)+' W/m² · balance '+round(f-o,2)+' W/m² · '+(f>o?'gaining heat':f<o?'losing heat':'steady')
 })
 lab('Force',[['Carbon dioxide (ppm)',140,1120,10,560],['Restoring response (W/m² per °C)',.5,4,.1,1.3]],(c,l)=>{
  const f=5.35*Math.log(c/280)
  return 'Relative to 280 ppm · forcing '+round(f,2)+' W/m² · equilibrium change '+round(f/l,2)+' °C.'
 })
 lab('Ocean',[['Exchange (W/m² per °C)',0,3,.1,.8],['Years shown',10,500,10,200]],(g,n)=>{
  let t=0,d=0
  const surface=[[0,0]],deep=[[0,0]]
  for(let j=1;j<=n*4;j++){
   const transfer=g*(t-d)
   t+=(4-1.3*t-transfer)/32;d+=transfer/400
   if(j%4===0){surface.push([j/4,t]);deep.push([j/4,d])}
  }
  graph('#clLag',[['Surface',surface,'red'],['Deep',deep,'neg']],[0,n,0,3.2],'Years','Warming (°C)')
  return 'Surface after 10 years '+round(surface[10][1],2)+' °C. Year '+n+' · surface '+round(t,2)+' °C, deep '+round(d,2)+' °C, net uptake '+round(4-1.3*t,2)+' W/m².'
 })
 lab('Budget',[['Fossil (GtC/year)',0,15,.5,10],['Land use (GtC/year)',0,4,.5,1],['Ocean sink (GtC/year)',0,6,.5,3],['Land sink (GtC/year)',0,6,.5,3]],(f,u,o,l)=>{
  const net=f+u-o-l
  return 'Air changes by '+round(net,1)+' GtC in one year, equivalent to '+round(net*44/12,2)+' billion metric tons of CO₂.'
 })
 lab('Pulse',[['Elapsed years',0,1000,1,40]],t=>{
  const parts=[20,30*Math.exp(-t/4),30*Math.exp(-t/40),20*Math.exp(-t/400)]
  return 'Remaining parts · '+parts.map(x=>round(x,2)).join(' + ')+' ≈ '+round(parts.reduce((a,b)=>a+b),2)+' units of the original 100.'
 })
 bank('#clEvidence',['Brighter Sun','Ocean redistribution','Greenhouse forcing','Volcanic aerosol'],i=>{
  $('#clEvidenceRead').textContent=['Look for a sustained rise in incoming sunlight. Check satellite irradiance against the timing of warming.','Look for warming in one reservoir balanced by cooling elsewhere. A gain in total heat requires another explanation.','Check infrared bands, lower-air warming and upper-air cooling together. Account for ozone changes too.','Look for extra reflected sunlight and a temporary cooling after a large eruption.'][i]
 })
 lab('Harbor',[['Global change (cm)',0,120,5,45],['Regional departure (cm)',-20,20,1,5],['Land motion (mm/year)',-6,6,.5,-2]],(g,r,v)=>{
  const h=g+r-6*v
  return 'Local mean change '+round(h,1)+' cm · '+(h<=75?'path is '+round(75-h,1)+' cm above or at the mean.':'mean is '+round(h-75,1)+' cm above the path.')+' Tides and storms excluded.'
 })
})();
