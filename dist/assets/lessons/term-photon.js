'use strict';
;(function(){
 termSliders([['Wavelength (nm)',250,750,10,650],['Brightness (photons each moment)',1,12,1,4],['Energy to free an electron (eV)',1.8,4.5,.1,2.3]],(l,n,w)=>{
  const E=1239.8/l,ok=E>=w,c=l<450?'neg':l>590?'red':'ink';let g=svgBox(20,170,580,40,'soft','muted')+svgTag(310,196,'metal','muted','middle')
  for(let i=0;i<n;i++){const x=40+i*46;g+=svgPath('M'+x+' 20q8 9 0 18t0 18t0 18t0 18t0 18t0 18t0 18','' +c,Math.min(5,E),'none')+(ok?svgDot(x+20,170-22-Math.min(110,(E-w)*45),6,'ink'):'')}
  termShow(220,'Photons falling on a metal; freed electrons rise as dots',g)
  return 'Each photon carries '+round(E,2)+' eV. '+(ok?'That is enough. '+n+(n===1?' electron leaves':' electrons leave')+' the metal, each with up to '+round(E-w,2)+' eV to spare. More light frees more electrons, but not faster ones.':'That is less than '+round(w,1)+' eV, so no electron leaves, however bright the light.')
 })
})()
