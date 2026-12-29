'use strict';
;(function(){
 termSliders([['Cross section (powers of ten, m²)',-4,2,.1,1]],e=>{
  const s=10**e,d=200*(s/16)**.25,t=v=>v>=1?round(v,1)+' m²':v>=.01?round(v*1e4,0)+' cm²':round(v*1e4,1)+' cm²';const X=v=>20+v*1.75
  let g=svgBox(20,60,580,34,'soft','muted')+svgBox(20,60,d*1.75,34,'red')+svgSeg(X(200),50,X(200),104,'ink',3)+svgTag(X(200),40,'16 m²','ink','middle')+svgTag(20,130,'radar','muted')+svgTag(600,130,'330 km','muted','end')
  termShow(144,'Distance from which the radar sees the object',g)
  return 'With '+t(s)+' the object is seen from '+round(d,0)+' km. The distance follows the fourth root, so halving it takes a cross section 16 times smaller.'
 })
})()
