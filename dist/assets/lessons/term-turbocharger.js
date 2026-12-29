'use strict';
;(function(){
 termSliders([['Pressure after the compressor (bar)',1,3,.1,2],['Share of the heating removed by the cooler (%)',0,90,5,0]],(p,c)=>{
  const T1=293,T2=T1*(1+(p**(.4/1.4)-1)/.75),T3=T2-(T2-T1)*c/100,d=p*T1/T3;let g='';[['air in the cylinder: '+round(d,2)+' times as much',d,'neg'],['without a compressor: 1',1,'ink']].forEach(([t,v,q],i)=>{g+=svgTag(20,30+i*74,t,q)+svgBox(20,42+i*74,v*190,28,q)})
  termShow(154,'Amount of air in the cylinder with and without the turbocharger',g)
  return 'Compressing heats the air from 20 to '+Math.round(T2-273)+' °C'+(c?', and the cooler brings it to '+Math.round(T3-273)+' °C':'')+'. The cylinder receives '+round(d,2)+' times as much air, so it can burn about as much more fuel.'
 })
})()
