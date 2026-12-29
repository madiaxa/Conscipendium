'use strict';
;(function(){
 const T=[['gold','#F2C230',1],['silver','#FFFFFF',1],['red','#B3261E',0],['blue','#1F4E9C',0],['black','#111111',0],['green','#1F7A3D',0]];let a=3,b=0
 const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
 const sh=(x,s)=>{const p=(u,v)=>(x+u*s).toFixed(1)+' '+(110+v*s).toFixed(1);let st='';for(let i=0;i<10;i++){const r=i%2?.2:.5,q=-Math.PI/2+i*Math.PI/5;st+=(i?'L':'M')+p(r*Math.cos(q),-.12+r*Math.sin(q))}return '<path d="M'+p(-.8,-1)+'L'+p(.8,-1)+'L'+p(.8,0)+'Q'+p(.8,.7)+' '+p(0,1)+'Q'+p(-.8,.7)+' '+p(-.8,0)+'Z" fill="'+T[a][1]+'" stroke="var(--ink)" stroke-width="2"/><path d="'+st+'Z" fill="'+T[b][1]+'"/>'}
 const draw=()=>{termShow(220,'A shield with a star, large and small',sh(230,98)+sh(430,16)+svgTag(430,156,'from afar','muted','middle'));const x=lum(T[a][1]),y=lum(T[b][1]),c=(Math.max(x,y)+.05)/(Math.min(x,y)+.05)
  termSay('A '+T[b][0]+' star on '+T[a][0]+'. '+(a===b?'The star has vanished.':T[a][2]===T[b][2]?(T[a][2]?'Metal on metal':'Color on color')+' breaks the rule.':'This follows the rule.')+' The contrast is '+round(c,1)+' to 1.')}
 termButtons([['Change the field',()=>{a=(a+1)%6;draw()}],['Change the star',()=>{b=(b+1)%6;draw()}]]);draw()
})()
