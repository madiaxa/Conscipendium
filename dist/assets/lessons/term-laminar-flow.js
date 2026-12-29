'use strict';
;(function(){
 const F=[['Water',998,.001],['Olive oil',910,.08],['Honey',1420,10],['Air',1.2,1.8e-5]]
 termChoice(F.map(f=>f[0]),(k,v,d)=>{
  const R=F[k][1]*v*d/1000/F[k][2],X=r=>20+Math.min(580,Math.max(0,(Math.log10(r)+2)*72.5))
  let g=svgBox(20,60,X(2300)-20,34,'neg')+svgBox(X(2300),60,X(4000)-X(2300),34,'muted')+svgBox(X(4000),60,600-X(4000),34,'red')+svgTag(20,122,'laminar','neg')+svgTag(600,122,'turbulent','red','end')+svgPath('M'+X(R)+' 56l-9 -18h18z','ink',1,'ink')
  g+=svgTag(Math.min(520,Math.max(80,X(R))),26,'Re = '+(R>=100?commas(R):round(R,R<1?3:1)),'ink','middle')
  termShow(136,'A scale of Reynolds numbers with a marker',g)
  return F[k][0]+' at '+round(v,2)+' m/s in a pipe '+d+' mm wide: '+(R<2300?'laminar. Friction calms every disturbance.':R<4000?'in between. The flow may switch back and forth.':'turbulent. Disturbances grow into eddies.')
 },[['Speed (m/s)',.05,5,.05,1],['Width of the pipe (mm)',1,100,1,15]])
})()
