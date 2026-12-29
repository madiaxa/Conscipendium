'use strict';
;(function(){
 termSliders([['Length of a turn (ms)',.1,100,.1,10],['Programs',2,12,1,4],['Cost of a change (ms)',.01,1,.01,.1]],(q,n,c)=>{
  const w=c/(q+c)*100,d=(n-1)*(q+c),k=Math.min(n,8),u=580/k/2,C=['red','neg','muted','ink'];let g='';for(let r=0;r<2;r++)for(let i=0;i<k;i++)g+=svgBox(20+(r*k+i)*u,30,u*(1-w/100),50,C[i%4]);g+=svgTag(20,108,'one stripe is one turn, and gaps are changes','muted')
  termShow(118,'Turns of the programs along a line of time',g)
  return round(w,1)+'% of the time is lost with changes. A program waits up to '+round(d,1)+' ms for its next turn. '+(w>10?'The turns are too short.':d>150?'A person would notice this delay after a key press.':'This is a sensible middle.')
 })
})()
