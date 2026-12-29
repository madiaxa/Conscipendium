'use strict';
;(function(){
 termChoice(['All on day 1','Every two days','Growing gaps'],(k,n)=>{
  const R=[[.1,.2,.3,.4],[2,4,6,8],[1,4,11,28]][k].slice(0,n);let S=1.2,last=0;const P=[[0,100]];const m=(t)=>100*Math.exp(-(t-last)/S)
  for(const r of R){for(let t=last;t<r;t+=Math.max(.05,(r-last)/12))P.push([t,m(t)]);const q=m(r)/100;P.push([r,100*q]);S*=1+2.6*(1-q)+.15;last=r;P.push([r,100])}
  for(let i=0;i<=60;i++){const t=last+(60-last)*i/60;P.push([t,m(t)])}
  termPlot('Chance to remember over 60 days in a simple model',[['',P,'red']],[0,60,0,100],'Days','Chance to recall (%)')
  return (n?n+(n===1?' review.':' reviews.'):'No review.')+' On day 60 the chance to remember is '+(m(60)<1?'below 1':Math.round(m(60)))+'%. '+(k===2&&n===4?'Each jump comes after some forgetting and makes the next slope flatter.':k===0&&n?'Reviews at once feel easy and add little.':'')
 },[['Reviews',0,4,1,4]])
})()
