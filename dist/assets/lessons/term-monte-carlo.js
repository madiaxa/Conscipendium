'use strict';
;(function(){
 let s=1,hit=0,n=0,P=[]
 const rnd=()=>{s=(s*48271)%2147483647;return s/2147483647}
 const draw=()=>{let g=svgBox(180,10,250,250,'soft','ink')+svgPath('M180 10A250 250 0 0 1 430 260','ink',3);P.slice(-1200).forEach(p=>{g+='<circle cx="'+(180+250*p[0]).toFixed(1)+'" cy="'+(260-250*p[1]).toFixed(1)+'" r="2.4" fill="var(--'+(p[2]?'red':'neg')+')"/>'})
  termShow(272,'Random points in a square with a quarter circle',g)
  termSay(n?commas(hit)+' of '+commas(n)+' points lie inside. 4 × '+round(hit/n,4)+' = '+round(4*hit/n,4)+'. The error is '+round(Math.abs(4*hit/n-Math.PI),4)+', and typical errors at this number are about '+round(1.64/Math.sqrt(n),4)+'.':'No darts yet.')}
 const add=k=>()=>{for(let i=0;i<k;i++){const x=rnd(),y=rnd(),q=x*x+y*y<1;hit+=q;n++;if(P.length<1200||i>k-1200)P.push([x,y,q])}P=P.slice(-1200);draw()}
 termButtons([['Throw 10',add(10)],['Throw 1,000',add(1000)],['Throw 100,000',add(100000)],['Start again',()=>{hit=n=0;P=[];draw()}]])
 draw()
})()
