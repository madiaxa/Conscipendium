'use strict';
;(function(){
 const T=[[2,7,5,0],[6,1,3,null]]
 termChoice(['Program A','Program B'],(k,a)=>{
  const p=Math.floor(a/4096),o=a%4096,f=T[k][p];let g=svgTag(20,24,'pages','neg')+svgTag(400,24,'real memory','red');for(let i=0;i<4;i++)g+=svgBox(20,36+i*42,150,36,i===p?'tint':'soft',i===p?'red':'neg',4)+svgTag(95,60+i*42,'page '+i,i===p?'red':'ink','middle')
  for(let i=0;i<8;i++)g+=svgBox(400+(i%2)*104,36+Math.floor(i/2)*42,98,36,i===f?'red':'soft',i===f?'red':'muted',4)+'<text x="'+(449+(i%2)*104)+'" y="'+(60+Math.floor(i/2)*42)+'" text-anchor="middle" fill="var(--'+(i===f?'paper':'ink')+')">'+i+'</text>'
  if(f!==null)g+=svgArrow(176,54+p*42,392+(f%2)*0,54+Math.floor(f/2)*42,'red',3);termShow(212,'Pages of a program and frames of the real memory',g)
  return 'Address '+commas(a)+' = page '+p+', position '+commas(o)+'. '+(f===null?'This page has no frame. The processor raises a page fault and calls the kernel.':'Page '+p+' lies in frame '+f+', so the real address is '+f+' × 4,096 + '+commas(o)+' = '+commas(f*4096+o)+'.')
 },[['Address in the program',0,16383,1,8200]])
})()
