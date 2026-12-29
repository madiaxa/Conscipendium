'use strict';
;(function(){
 termSliders([['Temperature (°C)',-50,250,5,25],['Added atoms (powers of ten for each cm³)',10,18,.5,14]],(t,d)=>{
  const T=t+273.15,k=8.617e-5,ni=9.7e9*(T/298.15)**1.5*Math.exp(-1.12/(2*k)*(1/T-1/298.15)),N=10**d,n=N/2+Math.sqrt(N*N/4+ni*ni),L=v=>Math.max(3,Math.min(580,(Math.log10(v)-4)*38))
  const w=v=>'10^'+round(Math.log10(v),1);let g=svgTag(20,30,'from the crystal itself','neg')+svgBox(20,42,580,24,'soft')+svgBox(20,42,L(ni),24,'neg')+svgTag(20,100,'all free electrons','red')+svgBox(20,112,580,24,'soft')+svgBox(20,112,L(n),24,'red')
  termShow(148,'Free electrons on a scale of powers of ten',g)
  return 'Each cm³ holds about 10 to the power '+round(Math.log10(n),1)+' free electrons. The crystal itself supplies 10 to the power '+round(Math.log10(ni),1)+'. '+(ni>N*.3?'Heat sets the number here. For pure silicon every 10 °C or so doubles it near room temperature.':'The added atoms set the number, and temperature hardly matters. Devices are made to work in this range.')
 })
})()
