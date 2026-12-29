'use strict';
;(function(){
 termSliders([['Temperature (thousand K)',4,30,.5,10],['Density (powers of ten, atoms per m³)',16,26,1,20]],(t,d)=>{
  const T=t*1000,q=2.415e21*T**1.5*Math.exp(-157890/T)/10**d,x=q>1e6?1:(-q+Math.sqrt(q*q+4*q))/2;let g=svgBox(20,10,580,190,'soft','muted'),s=3;const r=()=>{s=(s*48271)%2147483647;return s/2147483647}
  for(let i=0;i<40;i++){const X=48+(i%10)*58+r()*14,Y=38+Math.floor(i/10)*44+r()*8,on=(i*17%40+.5)/40<x;g+=svgDot(X,Y,8,'red','red')+(on?svgDot(X+13+r()*16,Y-18+r()*30,4,'neg','neg'):'<circle cx="'+X+'" cy="'+Y+'" r="13" fill="none" stroke="var(--neg)" stroke-width="2"/>')}
  termShow(210,'Forty hydrogen atoms, some of which have lost their electron',g)
  return 'At '+commas(T)+' K, '+(x<.0005?'fewer than 0.1':round(100*x,1))+'% of the atoms are split. '+(x<.01?'It is still an ordinary gas.':x<.95?'It is partly a plasma.':'It is practically all plasma.')+' In a thinner gas a lower temperature is enough, because electrons rarely find an ion again.'
 })
})()
