'use strict';
;(function(){
 termSliders([['Number of stages',1,10,1,5],['Number of instructions',1,100,1,3]],(k,n)=>{
  const over=k+n-1,one=k*n,rows=Math.min(n,6),cols=k+rows-1,w=580/cols;let g=svgTag(20,24,n>rows?'the first '+rows+' instructions':'one row for each instruction','muted')
  for(let i=0;i<rows;i++)for(let s=0;s<k;s++)g+=svgBox(20+(i+s)*w,38+i*28,w-2,22,s%2?'tint':'soft',s%2?'red':'neg')
  termShow(216,'Rows of stages. Each row starts one cycle later than the one above',g)
  return 'With overlap: '+over+(over===1?' cycle':' cycles')+'. One after another: '+one+'. The overlap is '+round(one/over,1)+' times as fast.'
 })
})()
