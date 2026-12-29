'use strict';
;(function(){
 termSliders([['Valid votes',50,1000,10,100],['Seats',1,9,1,3]],(v,s)=>{
  const q=Math.floor(v/(s+1))+1,W=560*q/v;let g=svgBox(30,40,560,50,'soft','muted')
  for(let i=0;i<=s;i++){g+=svgBox(30+i*W,40,Math.min(W-2,632-30-i*W),50,i<s?'tint':'none','red')+(W>40?svgTag(30+i*W+W/2,72,q,'red','middle'):'')}
  g+=svgSeg(590,24,590,106,'ink',3)+svgTag(590,130,v+' votes','ink','end')
  termShow(144,'Blocks of one quota laid along all votes. One more block than there are seats does not fit',g)
  return v+' / ('+s+' + 1) = '+round(v/(s+1),2)+', so the quota is '+q+'. '+(s+1)+' candidates with '+q+' votes each would need '+(s+1)*q+', more than the '+v+' that exist.'
 })
})()
