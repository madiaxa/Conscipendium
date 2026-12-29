'use strict';
;(function(){
 const P=[['tree','puu'],['water','vesi'],['fire','tuli'],['stone','kivi']];let hide=false,open=[],tried=0
 const draw=()=>{let g='';P.forEach(([a,b],i)=>{const v=!hide||open.includes(i);g+=svgBox(20+(i%2)*300,12+Math.floor(i/2)*64,270,52,'soft','muted',5)+svgTag(36+(i%2)*300,45+Math.floor(i/2)*64,a)+svgTag(274+(i%2)*300,45+Math.floor(i/2)*64,v?b:'…',v?'red':'muted','end')})
  termShow(146,'Four English words with their Finnish translations',g);termSay(!hide?'Four Finnish words. Read them once or twice, then cover them.':open.length<4?'Say the word for “'+P[open.length][0]+'” aloud before you look.':'All four are open. Cover them again in ten minutes, and once more tomorrow.')}
 termButtons([['Cover them',()=>{hide=true;open=[];draw()}],['Check the next one',()=>{hide=true;if(open.length<4)open.push(open.length);draw()}],['Show all',()=>{hide=false;open=[];draw()}]]);draw()
})()
