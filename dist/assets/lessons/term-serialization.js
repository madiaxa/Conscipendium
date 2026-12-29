'use strict';
;(function(){
 termSliders([['Health',0,1000,1,13],['Column',0,500,1,11],['Row',0,500,1,6]],(h,c,r)=>{
  const t='{"hp": '+h+', "column": '+c+', "row": '+r+'}',b=[h>>8,h&255,c>>8,c&255,r>>8,r&255];let g=svgTag(20,28,'as text (JSON)','neg')+svgBox(20,40,580,42,'soft','neg',4)+svgTag(34,67,t)+svgTag(20,122,'as bytes','red');b.forEach((v,i)=>{g+=svgBox(20+i*70,134,62,42,'tint','red',4)+svgTag(51+i*70,161,v.toString(16).toUpperCase().padStart(2,'0'),'ink','middle')})
  termShow(188,'The hero as readable text and as six bytes',g)
  return 'The text needs '+t.length+' bytes and explains itself. The binary form always needs 6, but the reader must know that health comes first and that every number takes two bytes.'
 })
})()
