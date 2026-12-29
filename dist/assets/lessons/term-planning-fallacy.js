'use strict';
;(function(){
 let s=9;const rnd=()=>{s=(s*48271)%2147483647;return s/2147483647}
 termSliders([['Steps in the project',1,20,1,10],['Chance that a step hits a problem (%)',0,60,5,20],['Extra days for a problem',1,6,1,3]],(n,p,x)=>{
  s=9;const T=[];for(let i=0;i<2000;i++){let t=n;for(let k=0;k<n;k++)if(rnd()*100<p)t+=x;T.push(t)}
  const mx=Math.max(n+5,...T),B=20,H=Array(B).fill(0);T.forEach(t=>H[Math.min(B-1,Math.floor((t-n)/(mx-n+.001)*B))]++);const h=Math.max(...H);let g=svgSeg(20,190,600,190,'muted')
  H.forEach((v,i)=>{g+=svgBox(22+i*29,190-160*v/h,25,160*v/h,i?'red':'neg')});g+=svgTag(20,216,'plan: '+n+(n===1?' day':' days'),'neg')+svgTag(600,216,mx+' days','muted','end')
  termShow(226,'How long 2,000 imagined projects took',g)
  T.sort((a,b)=>a-b);return round(T.filter(t=>t===n).length/20,1)+'% of the projects finish on time. A typical one takes '+T[1000]+(T[1000]===1?' day':' days')+', and one in ten takes '+T[1800]+' or more.'
 })
})()
