'use strict';
;(function(){
 termSliders([['Painting (days)',1,10,1,3],['Wiring (days)',1,10,1,5],['Moving in (days)',1,5,1,2]],(p,w,m)=>{
  const s=Math.max(p,w),end=s+m,k=36,X=d=>90+d*k;let g=''
  ;[['painting',0,p,p>=w],['wiring',0,w,w>=p],['moving',s,m,true]].forEach(([t,a,d,c],i)=>{g+=svgTag(82,48+i*50,t,c?'red':'ink','end')+svgBox(X(a),26+i*50,d*k,34,c?'red':'neg')})
  if(p!==w)g+=svgBox(X(Math.min(p,w)),26+(p<w?0:50),Math.abs(p-w)*k,34,'none','muted')
  for(let d=0;d<=14;d+=2)g+=svgSeg(X(d),172,X(d),180,'muted')+svgTag(X(d),200,d,'muted','middle')
  g+=svgSeg(X(0),172,X(14),172,'muted')
  termShow(212,'A bar chart of three tasks over the days, with the critical ones in red and spare time as an empty box',g)
  return 'The project takes '+end+' days. '+(p===w?'Both first tasks are critical, so a delay in either one delays the end.':(p>w?'Painting':'Wiring')+' is critical, and '+(p>w?'wiring':'painting')+' has '+Math.abs(p-w)+(Math.abs(p-w)===1?' day':' days')+' to spare.')
 })
})()
