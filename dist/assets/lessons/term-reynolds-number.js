'use strict';
;(function(){
 const S=[['Bacterium',2e-6,3e-5],['Goldfish',.07,.2],['Swimmer',1.8,1.5],['Whale',25,8]]
 termChoice(S.map(s=>s[0]),(k,v)=>{
  const nu=v*1e-6,R=S[k][1]*S[k][2]/nu,l=Math.log10(R),X=x=>20+(x+7)*580/16;let g=svgBox(20,60,580,26,'soft','muted');for(let i=-6;i<=8;i+=2)g+=svgSeg(X(i),86,X(i),96,'muted')+svgTag(X(i),120,i===0?'1':'10'+String(i).replace('-','⁻').replace(/[0-9]/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]),'muted','middle')
  g+=svgPath('M'+X(l)+' 58l-10 -20h20z','red',1,'red')+svgTag(Math.max(60,Math.min(560,X(l))),26,S[k][0].toLowerCase(),'red','middle')
  termShow(132,'A scale of Reynolds numbers in powers of ten with a marker',g)
  return 'Re ≈ '+(R>=1000?commas(Number(R.toPrecision(2))):Number(R.toPrecision(2)))+'. '+(R<1?'Friction rules. Stop paddling, and you stand still at once.':R<2000?'Friction and momentum both matter.':'Momentum rules. The swimmer glides on and leaves eddies behind.')
 },[['Stickiness of the liquid (times that of water)',1,2000,1,1]])
})()
