'use strict';
;(function(){
 termSliders([['Match with “keys”',-4,4,.1,2],['Match with “cabinet”',-4,4,.1,.6]],(a,b)=>{
  const p=1/(1+Math.exp(b-a)),q=1-p,X=[70,310,550],W=['keys','cabinet','are'];let g=W.map((w,i)=>svgBox(X[i]-60,110,120,44,i===2?'tint':'soft',i===2?'red':'ink',6)+svgTag(X[i],138,w,i===2?'red':'ink','middle')).join('')
  g+=svgPath('M550 108C480 10 150 10 74 104','neg',1+p*14,'none')+svgPath('M550 108C500 60 370 60 314 104','neg',1+q*14,'none')+svgTag(70,184,Math.round(100*p)+'%','neg','middle')+svgTag(310,184,Math.round(100*q)+'%','neg','middle')
  termShow(196,'The word are looks back at keys and cabinet with lines of different width',g)
  return 'The values 5 (keys) and 10 (cabinet) are mixed: '+round(p,2)+' × 5 + '+round(q,2)+' × 10 = '+round(5*p+10*q,2)+'. '+(Math.abs(a-b)<.05?'Equal scores give equal shares.':'Only the difference between the scores counts.')
 })
})()
