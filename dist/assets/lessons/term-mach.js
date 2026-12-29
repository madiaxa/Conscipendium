'use strict';
;(function(){
 termSliders([['Speed (m/s)',0,700,10,200],['Air temperature (°C)',-60,40,1,15]],(v,t)=>{
  const a=331.3*Math.sqrt(1+t/273.15),M=v/a,S=25,x0=M>1?520:310+Math.min(1,M)*110;let g='<defs><clipPath id="termClip"><rect x="0" y="0" width="620" height="240"/></clipPath></defs><g clip-path="url(#termClip)">'
  for(let i=1;i<=6;i++)g+='<circle cx="'+(x0-M*S*i)+'" cy="120" r="'+S*i+'" fill="none" stroke="var(--neg)" stroke-width="2"/>'
  if(M>1.02){const w=Math.asin(1/M);g+=svgSeg(x0,120,x0-400,120-400*Math.tan(w),'red',4)+svgSeg(x0,120,x0-400,120+400*Math.tan(w),'red',4)}
  g+='</g>'+svgDot(x0,120,8)
  termShow(240,'Circles of sound sent out by a moving object',g)
  return 'Sound travels at '+Math.round(a)+' m/s here, so the object flies at Mach '+round(M,2)+'. '+(M<.98?'The sound runs ahead of it.':M<=1.02?'The waves pile up at its nose.':'All its sound lies inside a cone with a half angle of '+Math.round(Math.asin(1/M)*180/Math.PI)+'°. Outside it, nothing is heard yet.')
 })
})()
