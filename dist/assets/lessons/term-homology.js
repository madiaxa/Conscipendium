'use strict';
;(function(){
 const V=[[310,14],[200,120],[420,120],[90,226],[310,226],[530,226]],T=[[0,1,2],[1,3,4],[2,4,5],[1,2,4]],N=['top','left','right','middle'];let F=[0,1,0,0]
 const draw=()=>{let g='';T.forEach((t,i)=>{g+=svgPath('M'+t.map(v=>V[v].join(' ')).join('L')+'Z','ink',4,F[i]?'red':'paper')});g+=V.map(v=>svgDot(v[0],v[1],7)).join('');termShow(240,'Four triangles made of edges, some of them filled',g)
  const f=F.reduce((a,b)=>a+b,0);termSay('6 corners, 9 edges and '+f+(f===1?' filled triangle':' filled triangles')+'. The space is in one piece, and it has '+(4-f)+' independent '+(4-f===1?'hole':'holes')+'. Check: 6 − 9 + '+f+' = '+String(f-3).replace('-','−')+', which is 1 minus the number of holes.')}
 termButtons(N.map((n,i)=>['Change '+n,()=>{F[i]^=1;draw()}]));draw()
})()
