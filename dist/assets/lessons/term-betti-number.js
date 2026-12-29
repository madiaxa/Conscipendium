'use strict';
;(function(){
 const E=[[0,1],[2,3],[1,2],[3,0],[0,2],[1,3]],P=[[190,40],[430,40],[430,220],[190,220]]
 termSliders([['Lines drawn',0,6,1,2]],n=>{
  const root=[0,1,2,3],find=i=>root[i]===i?i:find(root[i]);let loops=0
  let g='';E.slice(0,n).forEach(([a,b])=>{const x=find(a),y=find(b);const closes=x===y;if(closes)loops++;else root[x]=y;g+=svgSeg(...P[a],...P[b],closes?'red':'ink',closes?5:4)})
  const pieces=new Set([0,1,2,3].map(find)).size
  P.forEach(p=>{g+=svgDot(p[0],p[1],10)})
  g+=svgTag(20,130,'b₀ = '+pieces,'neg')+svgTag(600,130,'b₁ = '+loops,'red','end')
  termShow(250,'Four points joined by '+n+' lines',g)
  return 'Pieces '+pieces+', loops '+loops+'. Check: '+n+' lines − 4 points + '+pieces+(pieces===1?' piece':' pieces')+' = '+(n-4+pieces)+'. '+(n===0?'Four points and no lines.':loops?'Lines that closed a loop are red. A line does so when its two ends were already connected.':'So far each line has joined two separate pieces.')
 })
})()
