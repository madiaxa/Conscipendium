'use strict';
;(function(){
 const H=[[1/3600,'1 second'],[1/60,'1 minute'],[1/6,'10 minutes'],[1,'1 hour'],[6,'6 hours'],[24,'1 day'],[168,'1 week'],[720,'1 month'],[8766,'1 year']]
 termSliders([['Time since shutdown (step 1 to 9)',1,9,1,4]],k=>{
  const P=h=>3000*.0622*((h*3600)**-.2-((h+8766)*3600)**-.2);let g=svgSeg(30,190,600,190,'muted')
  H.forEach(([h],i)=>{const v=P(h);g+=svgBox(36+i*63,190-v*.85,48,v*.85,i===k-1?'red':'line')+svgTag(60+i*63,214,i+1,i===k-1?'red':'muted','middle')})
  g+=svgTag(600,30,'heat in megawatts, bars to scale','muted','end')
  termShow(226,'Bars for the decay heat at nine moments after shutdown',g)
  const v=P(H[k-1][0]);return H[k-1][1]+' after shutdown the fuel still gives off about '+(v<10?round(v,1):Math.round(v))+' MW, or '+round(v/30,2)+'% of full power. That could boil away about '+round(v*3.6/2.6,v<10?1:0)+' tonnes of hot water each hour.'
 })
})()
