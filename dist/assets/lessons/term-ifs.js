'use strict';
;(function(){
 termChoice(['Start with a square','Start with a circle'],(k,n,off)=>{
  let Q=[[0,0,1]];for(let i=0;i<n;i++)Q=Q.flatMap(([x,y,s])=>[[x,y,s/2],[x+s/2,y,s/2],[x+s*off/100,y+s/2,s/2]])
  const S=270,X=x=>175+x*S,Y=y=>285-y*S;let d=''
  for(const [x,y,s] of Q)d+=k?'M'+X(x).toFixed(1)+' '+Y(y+s/2).toFixed(1)+'a'+(s*S/2).toFixed(1)+' '+(s*S/2).toFixed(1)+' 0 1 0 '+(s*S).toFixed(1)+' 0a'+(s*S/2).toFixed(1)+' '+(s*S/2).toFixed(1)+' 0 1 0 '+(-s*S).toFixed(1)+' 0Z':'M'+X(x).toFixed(1)+' '+Y(y).toFixed(1)+'h'+(s*S).toFixed(1)+'v'+(-s*S).toFixed(1)+'h'+(-s*S).toFixed(1)+'Z'
  termShow(296,'The picture after '+n+' rounds of copying','<path d="'+d+'" fill="var(--red)"/>')
  return 'After '+n+(n===1?' round':' rounds')+' there are '+commas(3**n)+' copies, each '+(n?'1/'+2**n+' of':'the same as')+' the original size. '+(n<3?'The first picture is still easy to see.':n<6?'The first picture is fading.':'The rules have taken over. A square and a circle now lead to the same shape.')
 },[['Rounds',0,7,1,2],['Place of the third copy (%)',0,50,5,25]])
})()
