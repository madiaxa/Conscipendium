'use strict';
;(function(){
 let A,H;const N=200,start=()=>{A=Array(N).fill(1);H=[N]}
 const draw=()=>{let g='';A.forEach((a,i)=>{g+=svgBox(20+(i%25)*13,16+Math.floor(i/25)*22,10,18,a?'red':'soft',a?'red':'line')});g+=svgSeg(370,192,604,192,'muted')+svgSeg(370,192,370,14,'muted');H.slice(-19).forEach((h,i)=>{g+=svgBox(376+i*12,192-h*.85,9,h*.85,'neg')});g+=svgTag(604,216,'rounds','muted','end')+svgTag(20,216,'filled: not yet decayed','red');termShow(226,'Two hundred nuclei and their number after each round',g)
  termSay('Round '+(H.length-1)+': '+H[H.length-1]+' of 200 are left.'+(H.length>1?' In the last round '+(H[H.length-2]-H[H.length-1])+' decayed.':' Each has a chance of 20% in every round.'))}
 termButtons([['One round',()=>{A=A.map(a=>a&&Math.random()>.2?1:0);H.push(A.reduce((x,y)=>x+y,0));draw()}],['Start again',()=>{start();draw()}]]);start();draw()
})()
