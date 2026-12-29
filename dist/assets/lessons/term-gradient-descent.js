'use strict';
;(function(){
 termSliders([['Learning rate',.02,1.1,.01,.1],['Steps',0,25,1,5]],(r,n)=>{
  const f=w=>(w-3)**2,W=[1];for(let i=0;i<n;i++)W.push(W[i]-r*2*(W[i]-3));const X=w=>310+(w-3)*85,Y=v=>250-v*18
  let g='<defs><clipPath id="termClip"><rect width="620" height="270"/></clipPath></defs><g clip-path="url(#termClip)">'+svgLine(steps(-.7,6.7,120).map(w=>[X(w),Y(f(w))]),'muted',3)
  W.forEach((w,i)=>{if(Math.abs(w)<60){if(i)g+=svgSeg(X(W[i-1]),Y(f(W[i-1])),X(w),Y(f(w)),'line',2);g+=svgDot(X(w),Y(f(w)),i===n?9:5,i===n?'red':'neg')}})
  g+='</g>'+svgTag(X(3),292,'w = 3','muted','middle')
  termShow(302,'A valley with the positions after each step',g)
  const w=W[n];return 'After '+n+(n===1?' step':' steps')+' w = '+(Math.abs(w)>1e4?'far away':round(w,3))+(Math.abs(w)>1e4?'. ':' and the quantity is '+round(f(w),3)+'. ')+(r>1.001?'Each step lands higher than the last, so the walk flies out of the valley.':r>.999?'Each step jumps to the mirror point on the other side, and nothing is gained.':r>.5?'The walk jumps from side to side and still comes closer.':r<.05?'The walk is safe and slow.':'The walk comes closer without crossing the valley.')
 })
})()
