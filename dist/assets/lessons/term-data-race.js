'use strict';
;(function(){
 const O=[['One after the other',['A reads 7','A writes 8','B reads 8','B writes 9'],9],['Both read first',['A reads 7','B reads 7','A writes 8','B writes 8'],8],['With a lock',['A locks, reads 7','A writes 8, unlocks','B locks, reads 8','B writes 9, unlocks'],9]]
 termChoice(O.map(o=>o[0]),i=>{
  let g=svgTag(150,24,'thread A','red','middle')+svgTag(470,24,'thread B','neg','middle')+svgSeg(310,36,310,226,'line')
  O[i][1].forEach((t,k)=>{const a=t[0]==='A',x=a?20:330;g+=svgBox(x,38+k*47,270,38,a?'tint':'soft',a?'red':'neg',5)+svgTag(x+135,63+k*47,t.slice(2),'ink','middle')})
  termShow(232,'Steps of two threads from top to bottom',g)
  return 'The counter ends at '+O[i][2]+'. '+['This order is harmless, but nothing guarantees it.','Both threads worked from the same old value, so one addition was lost.','The lock makes the second thread wait until the first has finished, so this result is certain.'][i]
 })
})()
