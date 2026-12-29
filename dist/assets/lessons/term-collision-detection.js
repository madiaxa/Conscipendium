'use strict';
;(function(){
 termSliders([['Position across',0,16,.5,8],['Position down',0,7,.5,5]],(x,y)=>{
  const X=v=>70+v*28,Y=v=>20+v*22,a=[6,2,10,6],b=[x,y,x+5,y+3],ox=Math.min(a[2],b[2])-Math.max(a[0],b[0]),oy=Math.min(a[3],b[3])-Math.max(a[1],b[1])
  let g=svgBox(X(a[0]),Y(a[1]),112,88,'soft','ink')+svgBox(X(b[0]),Y(b[1]),140,66,'none','red')
  if(ox>0&&oy>0)g+=svgBox(X(Math.max(a[0],b[0])),Y(Math.max(a[1],b[1])),ox*28,oy*22,'red')
  g+=svgBox(X(a[0]),256,112,8,'ink')+svgBox(X(b[0]),270,140,8,'red')+svgBox(34,Y(a[1]),8,88,'ink')+svgBox(48,Y(b[1]),8,66,'red')
  termShow(292,'Two boxes with their shadows on the lower and left edges',g)
  return 'Across: '+(ox>0?'overlap of '+round(ox,1):'no overlap')+'. Down: '+(oy>0?'overlap of '+round(oy,1):'no overlap')+'. '+(ox>0&&oy>0?'Both shadows overlap, so the boxes collide.':ox>0||oy>0?'One axis alone is not enough, so there is no collision.':'There is no collision.')
 })
})()
