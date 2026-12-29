'use strict';
;(function(){
 termSliders([['Compression ratio',4,14,.5,9],['Heat added (kJ for each kg of gas)',400,2000,100,1200]],(r,q)=>{
  const k=1.4,T1=300,T2=T1*r**.4,T3=T2+q/.718,c=T3/T2,X=v=>70+(v-.05)*530/1.0,P=(v,t)=>t*v**-k,V=steps(1/r,1,60),mx=P(1/r,c),Y=p=>204-p*180/mx
  const a=V.map(v=>[X(v),Y(P(v,c))]),b=[...V].reverse().map(v=>[X(v),Y(P(v,1))])
  termShow(244,'Pressure against volume: a loop of four steps',svgPath('M'+a.concat(b).map(p=>p.map(z=>z.toFixed(1)).join(' ')).join('L')+'Z','red',3,'tint')+svgSeg(60,204,610,204,'muted')+svgSeg(60,204,60,14,'muted')+svgTag(610,232,'volume','ink','end')+svgTag(74,20,'pressure','ink')+svgTag(330,60,'area = work','red'))
  const e=1-r**-.4;return 'The efficiency is '+round(100*e,1)+'%. Of '+commas(q)+' kJ, '+commas(q*e)+' become work. The pressure rises to '+Math.round(mx)+' times the starting value. More heat gives more work, but the efficiency depends only on the ratio.'
 })
})()
