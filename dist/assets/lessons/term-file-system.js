'use strict';
;(function(){
 termSliders([['Size of the file (bytes)',1,40000,1,9000],['Block size (step 1 to 5)',1,5,1,4]],(n,k)=>{
  const b=512*2**(k-1),m=Math.ceil(n/b),waste=m*b-n,show=Math.min(m,40);let g=''
  const W=m<=20?56:28,per=Math.floor(580/W)
  for(let i=0;i<show;i++){const x=20+(i%per)*W,y=20+Math.floor(i/per)*50,part=i<m-1?1:(n-(m-1)*b)/b;g+=svgBox(x,y,W-5,40,'soft','muted')+svgBox(x+1,y+1,(W-7)*part,38,'neg')}
  if(m>40)g+=svgTag(20,20+Math.ceil(40/per)*50+18,'and '+(m-40)+' more','muted')
  termShow(Math.ceil(show/per)*50+(m>40?46:22),'Blocks used by the file, the last one partly filled',g)
  return commas(n)+' bytes need '+m+(m===1?' block':' blocks')+' of '+commas(b)+' bytes. The last one has '+commas(waste)+' bytes to spare, '+(waste/(m*b)<.001?'almost nothing.':round(100*waste/(m*b),1)+'% of the space taken.')+' Small blocks waste less space and need longer lists.'
 })
})()
