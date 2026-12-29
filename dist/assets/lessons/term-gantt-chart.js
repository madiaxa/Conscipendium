'use strict';
;(function(){
 termSliders([['Digging (days)',1,6,1,3],['Planting (days)',1,5,1,2],['Fence (days)',1,8,1,4]],(d,p,f)=>{
  const T=[['digging',0,d],['planting',d,p],['watering',d+p,2],['fence',0,f]],end=Math.max(d+p+2,f),k=36,X=v=>104+v*k;let g=''
  for(let i=0;i<=14;i++)g+=svgSeg(X(i),14,X(i),196,'line',1)+(i%2===0&&i<14?svgTag(X(i)+k/2,220,i+1,'muted','middle'):'')
  T.forEach(([n,s,w],i)=>{g+=svgTag(96,42+i*46,n,'ink','end')+svgBox(X(s),20+i*46,w*k-3,32,i===3?'neg':'red','',4);if(i&&i<3)g+=svgPath('M'+(X(s)-3)+' '+(52+(i-1)*46)+'V'+(20+i*46),'ink',2)})
  g+=svgSeg(X(end),8,X(end),200,'ink',3)
  termShow(232,'Four tasks as bars over fourteen days',g)
  return 'The work ends after day '+end+'. '+(d+p+2>f?'The chain of digging, planting and watering decides this. The fence has '+(end-f)+' days to spare.':d+p+2===f?'The fence and the chain of three tasks end together.':'The fence now takes longest.')
 })
})()
