'use strict';
;(function(){
 termChoice(['Sine','1/(1 − x)','eˣ'],(k,n,c)=>{
  const f=[Math.sin,x=>1/(1-x),Math.exp][k],R=[[-8,8,-2.5,2.5],[-2,2,-3,6],[-4,3,-3,12]][k],co=i=>k===0?(i%2?0:1)*0+(i%2===0?0:(i%4===1?1:-1)):1;let F=1;const C=[];for(let i=0,fa=1;i<30;i++){if(i)fa*=i;C.push(k===0?(i%2?((i%4===1)?1:-1)/fa:0):k===1?1:1/fa)}
  const deg=k===0?2*n-1:n-1,p=x=>{let s=0;for(let i=deg;i>=0;i--)s=s*x+C[i];return s},[a,b,lo,hi]=R,X=x=>20+(x-a)/(b-a)*580,Y=y=>230-(y-lo)/(hi-lo)*220,cl=y=>Math.max(-60,Math.min(300,y)),S=steps(a,b,400)
  const cut=G=>{const L=[[]];for(const x of S){const y=G(x);if(!isFinite(y)||Y(y)<-60||Y(y)>300||(k===1&&G===f&&Math.abs(x-1)<.03)){if(L[L.length-1].length)L.push([])}else L[L.length-1].push([X(x),Y(y)])}return L.filter(l=>l.length>1)}
  termShow(240,'A function and the copy made from the first terms of its series','<defs><clipPath id="termClip"><rect x="0" y="0" width="620" height="240"/></clipPath></defs><g clip-path="url(#termClip)">'+svgSeg(0,Y(0),620,Y(0),'line')+svgSeg(X(0),0,X(0),240,'line')+cut(f).map(l=>svgLine(l,'neg',4)).join('')+cut(p).map(l=>svgLine(l,'red',3)).join('')+'</g>'+svgDot(X(0),Y(f(0)),6))
  let r=0;while(r<8&&Math.abs(p(r)-f(r))<.05)r+=.01
  return n+(n===1?' term':' terms')+'. To the right of 0, the copy in red stays within 0.05 of the function up to about x = '+round(r,1)+'. '+(k===1?'However many terms you add, it never gets past 1.':'Each further term carries it farther.')
 },[['Terms',1,12,1,3]])
})()
