'use strict';
;(function(){
 const Q=[[90,60],[250,40],[430,70],[560,150],[410,220],[200,210]]
 termSliders([['Red point, sideways',30,590,5,300],['Red point, up and down',20,240,5,130]],(x,y)=>{
  const P=[[x,y],...Q];let g='',areas=[];P.forEach((p,i)=>{let C=[[0,0],[620,0],[620,260],[0,260]];P.forEach((q,j)=>{if(i===j)return;const a=q[0]-p[0],b=q[1]-p[1],c=(q[0]**2+q[1]**2-p[0]**2-p[1]**2)/2;if(!a&&!b)return;const s=u=>a*u[0]+b*u[1]-c,R=[];C.forEach((u,m)=>{const w=C[(m+1)%C.length],su=s(u),sw=s(w);if(su<=0)R.push(u);if(su*sw<0){const t=su/(su-sw);R.push([u[0]+t*(w[0]-u[0]),u[1]+t*(w[1]-u[1])])}});C=R});areas.push(Math.abs(C.reduce((s,u,m)=>{const w=C[(m+1)%C.length];return s+u[0]*w[1]-w[0]*u[1]},0)/2))
   if(C.length>2)g+=svgPath('M'+C.map(u=>u.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z','ink',2,i?'soft':'tint')})
  termShow(260,'Seven points and the areas that are closest to each',g+P.map((p,i)=>svgDot(p[0],p[1],7,i?'ink':'red',i?'ink':'red')).join(''))
  return 'The red point serves '+round(100*areas[0]/(620*260),1)+'% of the map. An equal share would be 14.3%.'
 })
})()
