'use strict';
;(function(){
 termSliders([['First score',-3,5,.1,2],['Second score',-3,5,.1,1],['Temperature',.1,5,.1,1]],(a,b,t)=>{
  const c=0,m=Math.max(a,b,c),E=[a,b,c].map(x=>Math.exp((x-m)/t)),s=E[0]+E[1]+E[2];let g=svgSeg(40,180,580,180,'muted');E.forEach((e,i)=>{const p=e/s;g+=svgBox(80+i*170,180-145*p,120,145*p,['red','neg','ink'][i])+svgTag(140+i*170,172-145*p,round(p,3),['red','neg','ink'][i],'middle')+svgTag(140+i*170,206,['first','second','third'][i],'muted','middle')})
  termShow(216,'Three probabilities as bars',g)
  return 'The probabilities are '+E.map(e=>round(e/s,3)).join(', ')+'. '+(t<.4?'At a low temperature the highest score takes nearly everything.':t>2.5?'At a high temperature the shares become more equal.':'Add the same number to all scores, and nothing changes.')
 })
})()
