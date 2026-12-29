'use strict';
;(function(){
 const beats={AB:'A',BC:'B',AC:'C'}
 termChoice(['First A against B','First B against C','First A against C'],i=>{
  const [p,rest]=[['AB','C'],['BC','A'],['AC','B']][i],w=beats[p],q=[w,rest].sort().join(''),f=beats[q];let g=''
  const box=(x,y,t,on)=>svgBox(x,y,64,46,on?'tint':'soft',on?'red':'muted',6)+svgTag(x+32,y+30,t,on?'red':'ink','middle')
  g+=box(60,20,p[0],p[0]===w)+box(60,90,p[1],p[1]===w)+svgSeg(130,43,180,78)+svgSeg(130,113,180,78)+svgArrow(180,78,262,78,'neg',3)+box(270,55,w,w===f)+box(270,150,rest,rest===f)+svgSeg(340,78,390,125)+svgSeg(340,173,390,125)+svgArrow(390,125,472,125,'neg',3)+box(480,102,f,true)+svgTag(512,180,'elected','red','middle')
  termShow(212,'A small tournament in two rounds',g)
  return w+' wins the first round and '+f+' wins the second. The opinions are the same in all three agendas. The option that enters last always wins here, so whoever sets the order chooses the result.'
 })
})()
