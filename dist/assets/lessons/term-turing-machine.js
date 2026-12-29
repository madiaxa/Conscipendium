'use strict';
;(function(){
 const Q=['1011','111','1000'];let k=0,t,h,st,n
 const start=()=>{t=['','','',...Q[k],''];h=t.length-2;st='carry';n=0}
 const step=()=>{if(st==='done')return;n++;if(t[h]==='1'){t[h]='0';h--}else{t[h]='1';st='done'}}
 const draw=()=>{let g='';t.forEach((v,i)=>{g+=svgBox(80+i*56,60,56,56,i===h?'tint':'soft',i===h?'red':'muted')+svgTag(108+i*56,96,v,i===h?'red':'ink','middle')});g+=svgPath('M'+(108+h*56)+' 56l-12 -22h24z','red',1,'red')+svgTag(80,152,'state: '+st,'neg');termShow(164,'A tape of cells with the head above one of them',g)
  termSay(st==='done'?'Finished after '+n+(n===1?' step':' steps')+': '+parseInt(Q[k],2)+' + 1 = '+parseInt(t.join(''),2)+'.':'The head reads '+(t[h]===''?'a blank':t[h])+'. Rule: '+(t[h]==='1'?'write 0, go left and stay in “carry.”':'write 1 and stop.'))}
 termButtons([['One step',()=>{step();draw()}],['Another number',()=>{k=(k+1)%3;start();draw()}]]);start();draw()
})()
