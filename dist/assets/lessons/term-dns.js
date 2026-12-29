'use strict';
;(function(){
 let clock=0,known=-1e9,log='Nothing has been asked yet.',sent=0
 const draw=()=>{const left=Math.max(0,known+300-clock);let g=svgTag(20,34,'questions sent: '+sent,'neg')+svgTag(600,34,'clock: '+clock+' s','muted','end');for(let i=0;i<Math.min(sent,30);i++)g+=svgDot(30+i*19,64,7,'neg');g+=svgTag(20,110,'the answer is kept for '+left+' s','red')+svgBox(20,124,580,24,'soft')+svgBox(20,124,580*left/300,24,'red');termShow(160,'The questions sent so far and how long the answer remains valid',g);termSay(log)}
 termButtons([['Look up example.com',()=>{if(clock<known+300)log='The resolver remembered the address and asked nobody. The answer came in about a millisecond.';else{sent+=3;known=clock;log='Three questions: the root, then .com, then example.com. The resolver will keep the answer for 300 seconds.'}draw()}],['Let 100 seconds pass',()=>{clock+=100;log=clock<known+300?'The answer is still valid.':'No valid answer is stored, so the next look-up has to ask again.';draw()}]])
 draw()
})()
