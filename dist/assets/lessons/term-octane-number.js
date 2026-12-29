'use strict';
;(function(){
 termSliders([['Compression ratio',7,14,.1,10],['Octane number of the fuel',80,102,1,95]],(r,o)=>{
  const need=60+3.4*r,e=100*(1-r**-.4);let g='';[['needed: about '+Math.round(need),need,'red'],['in the tank: '+o,o,'neg']].forEach(([t,v,c],i)=>{g+=svgTag(20,30+i*70,t,c)+svgBox(20,42+i*70,580,24,'soft')+svgBox(20,42+i*70,580*(v-70)/42,24,c)})
  termShow(146,'Needed and available octane number',g)
  return (o<need?'The mixture ignites too early, and the engine knocks. A modern engine notices this and reduces its power.':o>need+6?'The fuel resists more than necessary. It brings no advantage here.':'The fuel suits the engine.')+' The ideal efficiency at this ratio is '+Math.round(e)+'%.'
 })
})()
