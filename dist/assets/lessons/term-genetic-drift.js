'use strict';
;(function(){
 let n=20,seed=9;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const run=()=>{let g='',fix=0;const X=t=>60+t*10.6,Y=p=>200-p*170;g+=svgBox(60,30,530,170,'soft')+svgTag(52,38,'100%','muted','end')+svgTag(52,204,'0%','muted','end')+svgTag(590,226,'50 generations','muted','end')
  for(let k=0;k<8;k++){let p=.5;const L=[[0,p]];for(let t=1;t<=50;t++){let c=0;for(let i=0;i<n;i++)c+=rnd()<p;p=c/n;L.push([t,p])}fix+=p===0||p===1;g+=svgLine(L.map(([t,q])=>[X(t),Y(q)]),k%2?'neg':'red',2)}
  termShow(238,'Share of red in eight populations over fifty generations',g)
  termSay('With '+n+' marbles on each island, '+fix+' of 8 islands have only one color after 50 generations. '+(n<30?'In small populations chance soon decides.':n>200?'In large populations the shares hardly move.':'Some wander far, and others stay near the middle.')+' Run it again and the islands take other paths.')}
 sliders('#termControls',[['Gene copies on each island',10,500,10,20]],v=>{n=v;run()})
 termButtons([['Run eight new islands',run]])
})()
