'use strict';
;(function(){
 let mem=[],n=0,f=0,msg='Memory is empty. The first touch of every page must cause a fault.'
 const draw=(p=-1,hit=0)=>{let g=svgTag(20,24,'pages of the program','muted')+svgTag(20,128,'real memory','muted');for(let i=0;i<6;i++)g+=svgBox(20+i*97,36,84,44,i===p?(hit?'tint':'red'):'soft',mem.includes(i)?'red':'muted',5)+'<text x="'+(62+i*97)+'" y="64" text-anchor="middle" fill="var(--'+(i===p&&!hit?'paper':'ink')+')">'+(i+1)+'</text>'
  for(let i=0;i<3;i++)g+=svgBox(20+i*130,140,116,44,mem[i]===undefined?'paper':'tint',mem[i]===undefined?'line':'red',5)+svgTag(78+i*130,168,mem[i]===undefined?'free':'page '+(mem[i]+1),mem[i]===undefined?'muted':'ink','middle')
  termShow(194,'Six pages and three places in memory',g);termSay(msg+(n?' So far '+f+(f===1?' fault':' faults')+' in '+n+(n===1?' touch.':' touches.'):''))}
 let last=[]
 termButtons([1,2,3,4,5,6].map((t,i)=>['Page '+t,()=>{n++;const hit=mem.includes(i);last=last.filter(x=>x!==i).concat(i);if(hit)msg='Page '+t+' is in memory. No fault.';else{f++;if(mem.length<3){mem.push(i);msg='Fault. Page '+t+' is fetched into a free place.'}else{const o=last.find(x=>mem.includes(x));mem[mem.indexOf(o)]=i;msg='Fault. Page '+t+' replaces page '+(o+1)+', which has not been used for the longest time.'}}draw(i,hit)}]))
 draw()
})()
