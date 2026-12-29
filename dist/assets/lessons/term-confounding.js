'use strict';
;(function(){
 let s=11;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647-.5}
 const D=Array.from({length:90},(_,i)=>{const t=i%3;return [t,1.2+t*2.4+rnd()*2.6,1.2+t*2.2+rnd()*2.6]})
 const corr=a=>{const n=a.length,m=k=>a.reduce((q,p)=>q+p[k],0)/n,x=m(1),y=m(2);let u=0,v=0,w=0;a.forEach(p=>{u+=(p[1]-x)*(p[2]-y);v+=(p[1]-x)**2;w+=(p[2]-y)**2});return u/Math.sqrt(v*w)}
 termChoice(['All days','Only cool days','Only mild days','Only hot days'],i=>{
  const on=D.filter(p=>!i||p[0]===i-1);let g=svgSeg(60,20,60,260,'muted')+svgSeg(60,260,600,260,'muted')+svgTag(600,286,'ice cream sold →','muted','end')+svgTag(70,24,'swimmers in trouble ↑','muted')
  D.forEach(p=>{const a=!i||p[0]===i-1,x=60+p[1]*70,y=260-p[2]*31;g+=p[0]===0?svgBox(x-5,y-5,10,10,a?'neg':'line'):p[0]===1?svgDot(x,y,6,a?'ink':'line'):svgPath('M'+x+' '+(y-7)+'l7 13h-14Z',a?'red':'line',1,a?'red':'line')})
  termShow(296,'Days as marks: squares for cool, dots for mild and triangles for hot days',g)
  const r=corr(on);return 'The correlation is '+round(r,2)+'. '+(i?'Among days with about the same temperature, ice cream tells you almost nothing about accidents.':'It looks as if ice cream were dangerous. Now compare days of one kind.')
 })
})()
