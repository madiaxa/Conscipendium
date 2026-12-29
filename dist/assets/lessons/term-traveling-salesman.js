'use strict';
;(function(){
 let seed=11,P,T,msg='';const rnd=()=>{seed=(seed*48271)%2147483647;return seed/2147483647},D=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]),len=t=>t.reduce((s,v,i)=>s+D(v,t[(i+1)%t.length]),0)
 const start=()=>{P=[];while(P.length<14){const p=[30+rnd()*560,20+rnd()*210];if(P.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>50))P.push(p)}T=P.map((_,i)=>i);msg='The places in a random order.'}
 const imp=()=>{const n=T.length;let b=0,r=null;for(let i=0;i<n-1;i++)for(let j=i+1;j<n;j++){if(i===0&&j===n-1)continue;const u=T.slice(0,i).concat(T.slice(i,j+1).reverse(),T.slice(j+1)),d=len(T)-len(u);if(d>b+1e-9){b=d;r=u}}if(r)T=r;return b}
 const draw=()=>{const L=T.concat(T[0]).map(i=>P[i]);termShow(250,'Fourteen places joined by a round trip',svgLine(L,'red',3)+P.map((p,i)=>svgDot(p[0],p[1],i?6:9,i?'ink':'neg')).join(''));termSay(msg+' Length: '+commas(len(T)/2)+' km.')}
 termButtons([['Nearest next',()=>{const t=[0];while(t.length<P.length){const l=t[t.length-1];t.push(P.map((_,i)=>i).filter(i=>!t.includes(i)).sort((a,b)=>D(l,a)-D(l,b))[0])}T=t;msg='Always to the nearest place that is left.';draw()}],['Improve once',()=>{const b=imp();msg=b?'Turned one stretch around and saved '+Math.max(1,Math.round(b/2))+' km.':'No single turn helps anymore. The trip is good, though perhaps not the best.';draw()}],['New places',()=>{start();draw()}]]);start();draw()
})()
