'use strict';
;(function(){
 termSliders([['Distance (km)',1,150,1,30],['Time since the pulse (µs)',0,1000,5,100]],(d,t)=>{
  const T=2*d/.299792,X=v=>70+v*3.3,p=t<=T/2?t*.299792:Math.max(0,2*d-t*.299792),b=t>T/2;let g=svgSeg(40,130,600,130,'muted')+svgPath('M44 130V84M30 66Q44 96 62 72','ink',4,'none')+svgPath('M'+(X(d)-16)+' 70h30l8 -10v24l-8 -8h-30z','neg',2,'neg')
  if(t<=T)g+='<circle cx="'+X(p)+'" cy="72" r="13" fill="none" stroke="var(--red)" stroke-width="4"/>'
  g+=svgTag(40,158,'antenna')+svgTag(600,30,t>T?'echo received':b?'echo on its way back':'pulse on its way out','red','end')
  termShow(168,'A pulse between an antenna and an airplane',g)
  return 'The echo returns after '+round(T,0)+' µs. '+commas(T)+' µs × 0.3 km/µs / 2 = '+d+' km. '+(t>T?'It has arrived.':'')
 })
})()
