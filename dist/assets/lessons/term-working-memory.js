'use strict';
;(function(){
 const R='BCDFGHJKLMNPQRSTVWXZ',G=['USA','BBC','DNA','FBI','CEO','PDF'];let n=6,grp=false,L=[],hid=false
 const make=()=>{if(grp)L=[...G].sort(()=>Math.random()-.5).slice(0,Math.ceil(n/3)).join('').slice(0,n).split('');else{const p=[...R];L=[];for(let i=0;i<n;i++)L.push(p.splice(Math.floor(Math.random()*p.length),1)[0])}hid=false}
 const draw=()=>{const w=Math.min(56,560/n);let g='';L.forEach((c,i)=>{const x=310-n*w/2+i*w+(grp?(Math.floor(i/3)-(n/3-1)/2)*8:0);g+=svgBox(x+2,24,w-4,56,hid?'line':'soft','muted',4)+(hid?'':svgTag(x+w/2,60,c,'ink','middle'))});termShow(100,hid?'A row of covered letters':'A row of letters',g);termSay((hid?'Say the '+n+' letters aloud, then show them.':n+(grp?' letters in groups that you may know.':' letters without a pattern.'))+(n>7&&!hid?(grp?' As groups they are only '+Math.ceil(n/3)+' things.':' That is more than most people can keep.'):''))}
 termButtons([['Hide or show',()=>{hid=!hid;draw()}],['New letters',()=>{make();draw()}],['Three more',()=>{n=n>=12?3:n+3;make();draw()}],['Switch to groups',()=>{grp=!grp;make();draw()}]]);make();draw()
})()
