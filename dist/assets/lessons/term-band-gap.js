'use strict';
;(function(){
 termSliders([['Wavelength of the light (nm)',400,2000,10,1000],['Band gap (eV)',.3,3.5,.05,1.1]],(l,gap)=>{
  const e=1240/l,Y=v=>220-v*50,x=300
  let g=svgBox(150,220,300,30,'neg')+svgTag(165,242,'filled band','paper')+svgBox(150,Y(gap)-28,300,28,'soft','muted')+svgTag(165,Y(gap)-8,'empty band','muted')
  g+=svgArrow(x,220,x,Y(e),'red',5)+svgTag(x+14,(220+Y(e))/2+6,'light '+round(e,2)+' eV','red')+svgSeg(120,220,120,Y(gap),'ink',2)+svgTag(112,(220+Y(gap))/2+6,'gap '+round(gap,2),'ink','end')
  termShow(256,'Two energy bands with a gap, and an arrow showing the energy of one packet of light',g)
  return 'Light of '+commas(l)+' nm carries 1,240 / '+l+' = '+round(e,2)+' electronvolts. '+(e<gap?'That is less than the gap, so the light passes through.':'It lifts an electron across.'+(e-gap>.05?' The extra '+round(e-gap,2)+' electronvolts soon turn into heat.':' Almost nothing is wasted.'))
 })
})()
