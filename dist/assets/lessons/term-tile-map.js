'use strict';
;(function(){
 const K=['line','neg','red'],W=['grass','water','roof'],M=[1,1,1,1,1,1,1,1, 1,0,0,0,0,0,1,1, 1,0,0,2,2,0,0,1, 1,1,0,0,0,0,1,1];let c=12,b=0
 const draw=()=>{let g='';M.forEach((v,i)=>{const x=94+(i%8)*54,y=8+Math.floor(i/8)*46;g+='<rect x="'+x+'" y="'+y+'" width="54" height="46" fill="var(--'+K[v]+')" stroke="var(--paper)" stroke-width="1"/><text x="'+(x+27)+'" y="'+(y+30)+'" text-anchor="middle" fill="var(--'+(v?'paper':'ink')+')">'+v+'</text>'})
  g+=svgBox(94+(c%8)*54+1,9+Math.floor(c/8)*46,52,44,'none','ink',0)+svgBox(94+(c%8)*54+4,12+Math.floor(c/8)*46,46,38,'none','paper',0);termShow(202,'A map of 8 by 4 squares with one square selected',g)
  termSay('The marked square holds the number '+M[c]+', '+W[M[c]]+'. The map needs 32 small numbers. As a picture with 16 by 16 pixels for each square it would need '+commas(32*256)+'.')}
 termButtons([['Next square',()=>{c=(c+1)%32;draw()}],['Next row',()=>{c=(c+8)%32;draw()}],['Change the picture',()=>{M[c]=(M[c]+1)%3;draw()}]]);draw()
})()
