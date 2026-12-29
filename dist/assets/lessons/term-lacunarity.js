'use strict';
;(function(){
 const P=[(x,y)=>(x+y)%2===0,(x,y)=>[0,1,4,5].includes(x)&&[0,1,2,3,4,5,6,7].includes(y),(x,y)=>x<4]
 termChoice(['Checkerboard','Stripes','One block'],(k,b)=>{
  const S=30,c=[];let g='';for(let y=0;y<8;y++)for(let x=0;x<8;x++)g+=svgBox(190+x*S,10+y*S,S-2,S-2,P[k](x,y)?'red':'soft')
  for(let y=0;y<=8-b;y++)for(let x=0;x<=8-b;x++){let n=0;for(let j=0;j<b;j++)for(let i=0;i<b;i++)n+=P[k](x+i,y+j);c.push(n)}
  g+=svgBox(189,9,b*S,b*S,'none','ink',0)
  termShow(260,'A grid of 8 by 8 squares with half of them filled and a frame in the corner',g)
  const m=c.reduce((a,v)=>a+v,0)/c.length,q=c.reduce((a,v)=>a+v*v,0)/c.length
  return 'The frame fits in '+c.length+(c.length===1?' place':' places')+' and holds between '+Math.min(...c)+' and '+Math.max(...c)+' filled squares. The lacunarity is '+round(q/m/m,3)+'.'+(b===8?' A frame as large as the pattern sees no gaps at all.':'')
 },[['Side of the frame',1,8,1,2]])
})()
