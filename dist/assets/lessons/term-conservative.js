'use strict';
;(function(){
 const routes={'Straight':t=>[t,2*t],'Right, then up':t=>t<.5?[2*t,0]:[1,4*t-2],'Up, then right':t=>t<.5?[0,4*t]:[2*t-1,2],'Curved':t=>[t*t,2*t]}
 const work=(F,p)=>{let w=0;const n=4000;for(let i=0;i<n;i++){const a=p(i/n),b=p((i+1)/n),f=F((a[0]+b[0])/2,(a[1]+b[1])/2);w+=f[0]*(b[0]-a[0])+f[1]*(b[1]-a[1])}return w}
 termChoice(['Field (2x, y)','Swirling field (−y, x)'],i=>{
  const F=i?(x,y)=>[-y,x]:(x,y)=>[2*x,y],X=x=>60+x*170,Y=y=>250-y*110;let g='',k=0
  for(let a=0;a<=4;a++)for(let b=0;b<=6;b++){const x=a/3,y=b/3,[u,v]=F(x,y);g+=svgArrow(X(x),Y(y),X(x)+u*16,Y(y)-v*16,'line',2)}
  const cols=['red','neg','ink','muted'],out=[]
  for(const [n,p] of Object.entries(routes)){const w=work(F,p);out.push(w);g+=svgLine(steps(0,1,80).map(t=>{const q=p(t);return [X(q[0]),Y(q[1])]}),cols[k],3,k===3?'6 5':'')+svgTag(340,60+k*44,n+': '+round(w,2),cols[k]);k++}
  g+=svgDot(X(0),Y(0),7)+svgDot(X(1),Y(2),7)
  termShow(270,'Four routes through a field of arrows and the work along each',g)
  return i?'The work differs from route to route, so this field has no potential. A closed loop can gain or lose energy.':'Every route gives 3, the difference of the potential x² + y²/2 between the two ends.'
 })
})()
