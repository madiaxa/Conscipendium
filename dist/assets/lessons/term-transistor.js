'use strict';
;(function(){
 let a=0,b=0,k=0
 const draw=()=>{const on=k?a|b:a&b,c=v=>v?'red':'muted';let g=''
  if(!k){g+=svgSeg(40,90,150,90,'red',4)+svgSeg(230,90,330,90,c(a),4)+svgSeg(410,90,520,90,c(a&b),4);for(const [x,v,n] of [[150,a,'A'],[330,b,'B']])g+=svgBox(x,70,80,40,v?'tint':'soft',v?'red':'ink',4)+svgSeg(x+40,40,x+40,70,c(v),4)+svgTag(x+40,28,n+' = '+v,v?'red':'ink','middle')+(v?svgSeg(x,90,x+80,90,'red',4):'')}
  else{g+=svgSeg(40,90,150,90,'red',4)+svgSeg(150,60,150,130,'red',4)+svgSeg(400,60,400,130,c(on),4)+svgSeg(400,90,520,90,c(on),4);for(const [y,v,n] of [[60,a,'A'],[130,b,'B']])g+=svgSeg(150,y,235,y,'red',4)+svgSeg(315,y,400,y,c(v),4)+svgBox(235,y-18,80,36,v?'tint':'soft',v?'red':'ink',4)+svgTag(275,y+6,n+' = '+v,v?'red':'ink','middle')}
  g+=svgDot(548,90,26,on?'red':'soft','ink');termShow(170,'Two transistors and a lamp',g);termSay('A = '+a+', B = '+b+': the lamp is '+(on?'on':'off')+'. '+(k?'Side by side, one open path is enough. The circuit computes OR.':'In a row, both must conduct. The circuit computes AND.'))}
 termButtons([['Switch A',()=>{a^=1;draw()}],['Switch B',()=>{b^=1;draw()}],['Change the wiring',()=>{k^=1;draw()}]]);draw()
})()
