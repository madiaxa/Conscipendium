'use strict';
;(function(){
 const names=['Clay floc','Dissolved sodium','Virus']
 const steps=['Settling tank','Rapid sand','Germicidal UV','Reverse osmosis']
 const fates=[
  ['Dense floc can reach the sludge. Check the overflow for slow particles.','Some attaches within the bed. Look in the wash water and check for breakthrough.','Still present. A floc can shield organisms from light.','It can foul the feed face. Remove it upstream to protect the membrane.'],
  ['Sodium ions leave with the water over the weir.','Dissolved sodium follows water around the grains.','Light does not separate this ion. Check conductivity again.','Most stays with balancing negative ions in the concentrate. Measure salt passage into the product.'],
  ['A free virus is unlikely to settle. One attached to floc may be captured.','Attachment can help, but a free virus may pass. Verify further barriers.','Adequate exposure can block replication. The particle may still be present.','An intact membrane can retain it on the feed side. Check for leaks and later recontamination.']
 ]
 let traveler=0,step=0
 function trace(){$('#wpFate').textContent=names[traveler]+' · '+steps[step]+'. '+fates[traveler][step]}
 bank('#wpParticle',names,i=>{traveler=i;trace()})
 bank('#wpGate',steps,i=>{step=i;trace()})
 sliders('#wpTank',[['Flow (m³/h)',60,240,20,120],['Area (m²)',30,150,10,60],['Depth (m)',1,6,1,3],['Fall speed (m/h)',0.5,4,0.5,1]],(q,a,d,v)=>{
  const ratio=v*a/q
  let g='<path d="M34 36H506V166H34Z" fill="var(--soft)" stroke="var(--muted)"/><g font-size="18" fill="var(--ink)"><text x="34" y="25">Inlet</text><text x="506" y="25" text-anchor="end">Outlet →</text><text x="270" y="190" text-anchor="middle">Sludge</text></g>'
  for(let i=0;i<10;i++){
   const h=(i+.5)/10,x=34+472*Math.min(1,h/ratio),y=166-130*Math.max(0,h-ratio)
   g+='<path d="M34 '+(166-130*h)+'L'+x+' '+y+'" fill="none" stroke="var(--neg)" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="var(--'+(ratio>=h?'red':'ink')+')"/>'
  }
  $('#wpBasin').innerHTML=g
  $('#wpCapture').textContent='Transit '+round(a*d/q,2)+' h · full fall '+round(d/v,2)+' h · overflow '+round(q/a,2)+' m/h. About '+round(100*Math.min(1,ratio),1)+'% captured. Tracks show ten sample heights in a fixed-size diagram.'
 })
 sliders('#wpPush',[['Salt (g/L)',5,50,5,35],['Extra pressure on salty side (bar)',0,80,2,0]],(s,p)=>{
  const net=p-.8*s
  $('#wpDirection').textContent='Osmotic difference '+round(.8*s,1)+' bar · net drive '+round(net,1)+' bar. '+(net>0?'Reverse osmosis. Net water flow toward fresh water.':net<0?'Osmosis. Net water flow toward the salty side.':'Balance. Equal movement in both directions.')
 })
 sliders('#wpSplit',[['Feed concentration (g/L)',5,45,5,35],['Recovery (%)',10,80,5,40],['Rejection (%)',90,100,0.5,99]],(s,r,j)=>{
  const c=s*(100-j)/100,m=c*r,b=100*s-m
  $('#wpVolumes').innerHTML=bars(['Product','Brine'],[r,100-r])
  $('#wpBudget').textContent='Feed '+100*s+' g of salt. Product '+r+' L carries '+round(m,2)+' g at '+round(c,3)+' g/L. Brine '+(100-r)+' L carries '+round(b,2)+' g at '+round(b/(100-r),2)+' g/L.'
 })
 bank('#wpHeat',['Multiple effects','Flash stages','Vapor compression'],i=>{
  $('#wpHeatRead').textContent=['Vapor condenses → heat crosses a wall → a lower pressure lets the next pool boil with that heat.','Hot liquid enters lower pressure → part flashes into vapor → condensation warms incoming feed inside tubes.','A compressor does work on vapor → its condensation temperature rises → it can release heat back to the same evaporator.'][i]
 })
 sliders('#wpLeak',[['Removal (logs)',0,4,1,2],['Inactivation (logs)',0,4,1,2],['Bypass (%)',0,1,0.1,0]],(a,b,p)=>{
  const bypass=10000*p,through=(1e6-bypass)*10**(-a-b)
  $('#wpLoad').textContent='Through barriers '+round(through,2)+' · around them '+round(bypass,0)+' · total '+round(through+bypass,2)+' expected active units. Fractional values are averages over repeated trials.'
 })
})();
