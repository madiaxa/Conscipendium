'use strict';
;(function(){
 termSliders([['Speed of the siren (m/s)',0,330,5,25]],v=>{
  const f=700,c=343,m=v/c;let g='<defs><clipPath id="termClip"><rect width="620" height="240"/></clipPath></defs><g clip-path="url(#termClip)">';const x=330
  for(let i=1;i<=8;i++)g+=svgDot(x-m*i*30,120,i*30,'none',i%2?'neg':'muted')
  g+='</g>'+svgDot(x,120,9,'red')+(v?svgArrow(x+12,120,x+20+m*70,120,'red',4):'')+svgTag(612,30,'ahead','ink','end')+svgTag(10,30,'behind','ink')
  termShow(240,'Circular wave crests around a moving siren, crowded in front and spread out behind',g)
  return 'A siren of 700 Hz is heard at '+commas(f*c/(c-v))+' Hz ahead and at '+commas(f*c/(c+v))+' Hz behind. '+(v>250?'The crests in front almost pile up into one wall. At the speed of sound this becomes a shock wave.':v===0?'At rest, both listeners hear the same.':'')
 })
})()
