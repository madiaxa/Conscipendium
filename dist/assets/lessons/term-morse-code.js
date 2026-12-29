'use strict';
;(function(){
 const M={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.'}
 let au=null,S=[]
 $('#termControls').innerHTML='<label class="range" for="termA"><span>Word</span><input id="termA" type="text" maxlength="12" value="QUIZ" autocomplete="off"></label>'
 const draw=()=>{const t=$('#termA').value.toUpperCase();S=[];let u=0,g='';const words=t.split(/\s+/).filter(Boolean),L=[]
  words.forEach((w,j)=>{if(j)u+=7;let first=true;[...w].forEach(c=>{if(!M[c])return;if(!first)u+=3;first=false;const u0=u;[...M[c]].forEach((q,i)=>{if(i)u+=1;const d=q==='.'?1:3;S.push([u,d]);u+=d});L.push([c,u0,u])})})
  const per=58,rows=Math.max(1,Math.ceil(u/per));S.forEach(([a,d])=>{for(let k=0;k<d;k++){const p=a+k,r=Math.floor(p/per);g+=svgBox(20+(p%per)*10,38+r*62,10.5,20,'red')}})
  L.forEach(([c,a])=>{const r=Math.floor(a/per);g+=svgTag(20+(a%per)*10,28+r*62,c)})
  termShow(rows*62+10,'The word as short and long signals along a line of time',g)
  termSay(u?[...t].filter(c=>M[c]).join('')+' takes '+u+' units, where a dot is one unit. At a unit of 0.1 seconds that is '+round(u/10,1)+' seconds.':'Type letters or digits.')}
 $('#termA').oninput=draw;draw()
 termButtons([['Play',()=>{try{au=au||new (window.AudioContext||window.webkitAudioContext)()}catch{return}
  au.resume&&au.resume();const o=au.createOscillator(),v=au.createGain(),t=au.currentTime+.05;o.frequency.value=600;v.gain.setValueAtTime(0,t);S.forEach(([a,d])=>{v.gain.setTargetAtTime(.08,t+a*.1,.004);v.gain.setTargetAtTime(0,t+(a+d)*.1,.004)});o.connect(v);v.connect(au.destination);const e=S.length?S[S.length-1]:[0,0];o.start(t);o.stop(t+(e[0]+e[1])*.1+.1)}]])
 addEventListener('pagehide',()=>{if(au)au.close();au=null})
})()
