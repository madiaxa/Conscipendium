'use strict';
;(function(){
 termChoice(['Same as last time','Two-bit counter'],(kind,len)=>{
  let last=1,count=3,right=0,g=svgTag(20,28,'branch','muted')+svgTag(20,78,'guess','muted')+svgTag(20,122,'wrong','red');const all=len*200
  for(let i=0;i<all;i++){
   const real=+(i%len!==len-1),guess=kind?+(count>1):last
   if(real===guess)right++
   if(i<20){const x=100+i*25;g+=svgBox(x,10,20,26,real?'neg':'paper','neg')+svgBox(x,60,20,26,guess?'neg':'paper','neg')+(real===guess?'':svgSeg(x+2,106,x+18,124,'red',3)+svgSeg(x+18,106,x+2,124,'red',3))}
   last=real;count=Math.max(0,Math.min(3,count+(real?1:-1)))
  }
  g+=svgTag(100,158,'filled = goes around again, empty = ends','muted')
  termShow(170,'The first 20 outcomes of a loop branch above the guesses. Crosses mark wrong guesses',g)
  return 'Right in '+round(100*right/all,0)+'% of the cases. '+(kind?'The end of the loop surprises the counter once and does not change its mind.':'Each end causes two mistakes: at the end itself, and at the start of the next loop.')
 },[['Rounds until the loop ends',3,20,1,4]])
})()
