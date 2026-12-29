'use strict';
;(function(){
 const name='ALEXANDRINA'
 termChoice(['No check','Check the length'],(check,n)=>{
  const cut=check?Math.min(n,8):n,cells=Array.from({length:11},(_,i)=>i<cut?name[i]:i<8?'':'0')
  let g=svgTag(222,30,'buffer for the name','muted','middle')+svgTag(510,30,'neighbors','red','middle')
  cells.forEach((c,i)=>{const hit=i>7&&i<cut;g+=svgBox(22+i*52+(i>7?8:0),46,46,52,hit?'node':'soft',i>7?'red':'ink',3)+svgTag(45+i*52+(i>7?8:0),78,c,'ink','middle')})
  termShow(112,'Eight cells of a buffer and three cells that belong to something else',g)
  return n<=8?'The name has '+n+(n===1?' letter':' letters')+' and fits.':check?'The program compares '+n+' with 8 and keeps only what fits. It could also refuse the name. The neighbors are safe.':(n-8)+(n===9?' letter lands':' letters land')+' outside the buffer. The program has overwritten '+(n===9?'a value':n-8+' values')+' that had nothing to do with the name.'
 },[['Letters in the name',1,11,1,8]])
})()
