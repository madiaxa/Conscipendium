'use strict';
;(function(){
 termSliders([['Mach number',1,5,.1,2]],M=>{
  const p=1+2.8/2.4*(M*M-1),r=2.4*M*M/(.4*M*M+2),T=p/r;let g='';[['pressure',p,'red'],['density',r,'neg'],['temperature',T,'ink']].forEach(([t,v,c],i)=>{g+=svgTag(20,34+i*58,t+' × '+round(v,2),c)+svgBox(210,16+i*58,Math.max(2,v*13),26,c)})
  termShow(178,'Factors by which pressure, density and temperature rise in the shock',g)
  return M<1.05?'At Mach 1 the shock has vanished. The factors are 1.':'Air at 15 °C becomes '+Math.round(288.15*T-273.15)+' °C hot. The pressure grows with the square of the Mach number, while the density never rises beyond a factor of 6.'
 })
})()
