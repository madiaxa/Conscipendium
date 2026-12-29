'use strict';
;(function(){
 termSliders([['Radius (arbitrary units)',.5,3,.1,1]],r=>{
  const q=3/r;let g=svgDot(150,135,r*40,'tint','red')
  for(let i=0;i<12;i++){const a=i*Math.PI/6;g+=svgArrow(150+(r*40-8)*Math.cos(a),135+(r*40-8)*Math.sin(a)*1,150+(r*40+8)*Math.cos(a),135+(r*40+8)*Math.sin(a),'neg',2)}
  ;[['surface',r*r,9,'neg'],['volume',r**3,27,'red'],['surface for each volume',1/r,2,'ink']].forEach(([t,v,m,c],i)=>{const y=44+i*78;g+=svgTag(320,y,t,c)+svgBox(320,y+12,280*v/m,22,c)})
  termShow(270,'A ball with arrows through its surface, and bars for surface, volume and their ratio',g)
  return 'Compared with radius 1, the surface is '+round(r*r,2)+' times and the volume '+round(r**3,2)+' times as large. Each piece of the volume has '+round(1/r,2)+' times as much surface to leak through. '+(r>1?'A smaller share of the neutrons escapes.':r<1?'A larger share escapes.':'')
 })
})()
