'use strict';
;(function(){
 const V=[[110,60],[310,36],[510,60],[170,210],[310,130],[450,210]],E=[[0,1],[1,2],[0,3],[2,5],[3,5],[0,4],[1,4],[2,4],[3,4]];let C=[0,0,0,0,0,0]
 const K=['soft','red','neg'],draw=()=>{let bad=0,g='';for(const [a,b] of E){const q=C[a]===C[b];bad+=q;g+=svgSeg(...V[a],...V[b],q?'ink':'line',q?5:3)}
  V.forEach(([x,y],i)=>{g+=svgDot(x,y,22,K[C[i]],'ink')+svgTag(x,y+(y>200?44:y<50?-26+58*0:6)*(y>200?1:y<50?1:0)+(y>200||y<50?0:6),y>200||y<50?'':'')+'<text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" fill="var(--'+(C[i]?'paper':'ink')+')">'+'ABCDEF'[i]+'</text>'})
  termShow(244,'Six courses joined by lines where they share a student',g)
  termSay(bad?bad+(bad===1?' conflict is':' conflicts are')+' left, shown as thick lines. With 6 courses there are 3⁶ = 729 plans. With 60 there would be more than 10²⁸.':'No conflicts. Checking the nine lines took a moment. Finding the plan took you some tries.')}
 termButtons('ABCDEF'.split('').map((c,i)=>['Change '+c,()=>{C[i]=(C[i]+1)%3;draw()}]));draw()
})()
