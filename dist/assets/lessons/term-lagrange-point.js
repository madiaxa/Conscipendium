'use strict';
;(function(){
 termSliders([['Distance from Earth toward the Sun (million km)',.5,3,.01,1]],d=>{
  const G=1.327e20,E=3.986e14,R=1.496e11,r=R-d*1e9,sun=G/r/r*1000,ear=E/(d*1e9)**2*1000,need=G/R**3*r*1000,net=sun-ear,D=net-need
  let g='';[['pull of the Sun',sun,'red'],['minus pull of Earth',net,'ink'],['needed for one year',need,'neg']].forEach(([t,v,c],i)=>{g+=svgTag(20,28+i*66,t+': '+round(v,3)+' mm/s²',c)+svgBox(20,40+i*66,580,24,'soft')+svgBox(20,40+i*66,Math.max(0,580*v/7),24,c)})
  termShow(206,'Bars for the pull of the Sun, the net pull and the pull needed',g)
  return Math.abs(D)<.006?'The net pull is almost exactly what a one-year orbit needs. This is L1.':D<0?'Too little pull is left. The probe drifts outward, toward Earth.':'Too much pull is left. The probe falls ahead and inward.'
 })
})()
