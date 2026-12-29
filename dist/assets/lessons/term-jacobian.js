'use strict';
;(function(){
 termSliders([['Position x',-1.5,1.5,.05,1],['Position y',-1.5,1.5,.05,.5]],(x,y)=>{
  const F=(a,b)=>[a*a-b*b,2*a*b],h=.24,A=(a,b)=>[140+a*78,150-b*78],B=([u,v])=>[455+u*32,150-v*27],E=[[0,0],[h,0],[h,h],[0,h],[0,0]]
  const edge=E.slice(0,4).flatMap((e,i)=>steps(0,1,8).map(t=>[x+e[0]+(E[i+1][0]-e[0])*t,y+e[1]+(E[i+1][1]-e[1])*t]))
  let g=svgSeg(10,150,272,150,'line')+svgSeg(140,16,140,284,'line')+svgSeg(318,150,612,150,'line')+svgSeg(455,16,455,284,'line')
  g+=svgPath('M'+edge.map(([a,b])=>A(a,b).map(q=>q.toFixed(1)).join(' ')).join('L')+'Z','neg',3,'tint')+svgPath('M'+edge.map(([a,b])=>B(F(a,b)).map(q=>q.toFixed(1)).join(' ')).join('L')+'Z','red',3,'tint')+svgTag(10,24,'before','neg')+svgTag(612,24,'after','red','end')
  termShow(300,'A small square and its image under the transformation',g)
  const d=4*(x*x+y*y);return 'The matrix has the rows ('+round(2*x,2)+', '+round(-2*y,2)+') and ('+round(2*y,2)+', '+round(2*x,2)+'). Its determinant is '+round(d,2)+', so a tiny patch at the corner becomes about '+round(d,2)+' times as large in area.'+(d<.05?' Here areas are crushed almost to nothing.':'')
 })
})()
