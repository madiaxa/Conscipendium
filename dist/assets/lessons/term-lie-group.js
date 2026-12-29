'use strict';
;(function(){
 termSliders([['Turn about the upright axis (°)',0,90,1,90],['Turn about the axis toward the right (°)',0,90,1,90]],(a,b)=>{
  const r=Math.PI/180,U=([x,y,z])=>[x*Math.cos(a*r)+z*Math.sin(a*r),y,-x*Math.sin(a*r)+z*Math.cos(a*r)],S=([x,y,z])=>[x,y*Math.cos(b*r)-z*Math.sin(b*r),y*Math.sin(b*r)+z*Math.cos(b*r)]
  const B=[];for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])B.push([x*46,y*64,z*14]);const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],P=(p,cx)=>{const [x,y,z]=p;return [cx+x*.9-z*.45,118-y*.95+z*.3]}
  const D=(f,cx,c)=>{const Q=B.map(p=>P(f(p),cx)),K=[1,3,7,5].map(i=>Q[i]);return svgPath('M'+K.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z','none',0,'tint')+E.map(e=>svgSeg(Q[e[0]][0],Q[e[0]][1],Q[e[1]][0],Q[e[1]][1],c,3)).join('')}
  termShow(260,'A book after the two turns in both orders',D(p=>S(U(p)),160,'red')+D(p=>U(S(p)),460,'neg')+svgTag(160,248,'upright axis first','red','middle')+svgTag(460,248,'right axis first','neg','middle'))
  const d=(()=>{let t=0;for(const e of [[1,0,0],[0,1,0],[0,0,1]]){const u=S(U(e)),v=U(S(e));t+=u[0]*v[0]+u[1]*v[1]+u[2]*v[2]}return Math.acos(Math.max(-1,Math.min(1,(t-1)/2)))/r})()
  return 'The two results differ by a turn of '+round(d,1)+'°. '+(a<=15&&b<=15?'Small turns almost commute. The tiny difference is what the Lie algebra records.':d<1?'Without one of the turns, the order cannot matter.':'The order matters.')
 })
})()
