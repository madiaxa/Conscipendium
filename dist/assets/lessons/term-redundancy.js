'use strict';
;(function(){
 termSliders([['One part fails (%)',1,50,1,10],['Number of parts',1,5,1,2],['A shared cause stops all (%)',0,5,.1,0]],(p,n,c)=>{
  const a=(p/100)**n,q=c/100+(1-c/100)*a,L=v=>Math.max(3,Math.min(580,(Math.log10(Math.max(v,1e-9))+9)*64.4));let g=svgTag(20,30,'without a shared cause','neg')+svgBox(20,42,580,24,'soft')+svgBox(20,42,L(a),24,'neg')+svgTag(20,100,'with it','red')+svgBox(20,112,580,24,'soft')+svgBox(20,112,L(q),24,'red')+svgTag(20,164,'each ninth of the width: ten times as likely','muted')
  termShow(174,'Chance that everything fails, on a scale of factors of ten',g)
  const one=v=>'1 in '+commas(Number((1/v).toPrecision(2)));return 'All '+(n===1?'(one part)':n)+' fail together in '+one(a)+' cases. '+(c?'With the shared cause it is '+one(q)+'. '+(c/100>a?'The shared cause now decides, and more spares hardly help.':''):'')
 })
})()
