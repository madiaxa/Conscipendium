'use strict';
;(()=>{
const clouds=[
 [[0,0],[1,0],[1,1],[0,1]],
 [[0,0],[1,0],[1,1],[0,1],[.5,.5]],
 [[0,0],[.2,0],[.1,.2],[1.5,.1],[1.8,.1],[1.7,.4]],
 Array.from({length:10},(_,i)=>[Math.cos(i*Math.PI/5),Math.sin(i*Math.PI/5)])
]
const colour=k=>k?'var(--red)':'var(--neg)'
const txt=(x,y,t,a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="16" paint-order="stroke" stroke="var(--paper)" stroke-width="3" stroke-linejoin="round" text-anchor="'+a+'" fill="var(--ink)">'+t+'</text>'
const line=(a,b,c,w=2)=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+c+'" stroke-width="'+w+'"/>'
const dot=(x,y,c,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
function rips(P){
 const cells=[],D=P.map(([x,y])=>P.map(([u,v])=>+Math.hypot(u-x,v-y).toFixed(12)))
 for(let i=0;i<P.length;i++){
  cells.push({v:[i],t:0})
  for(let j=i+1;j<P.length;j++){
   cells.push({v:[i,j],t:D[i][j]})
   for(let k=j+1;k<P.length;k++)cells.push({v:[i,j,k],t:Math.max(D[i][j],D[j][k],D[i][k])})
  }
 }
 cells.sort((a,b)=>a.t-b.t||a.v.length-b.v.length)
 const index=new Map(cells.map((c,i)=>[c.v.join(),i])), pivots=new Map(),born=new Map()
 for(const [j,{v,t}] of cells.entries()){
  const col=new Set(v.length===1?[]:v.map((_,i)=>index.get(v.filter((_,k)=>k!==i).join())))
  while(col.size){
   const low=Math.max(...col),other=pivots.get(low)
   if(!other){pivots.set(low,col);born.get(low).d=t;break}
   for(const x of other)if(col.has(x))col.delete(x);else col.add(x)
  }
  if(!col.size)born.set(j,{k:v.length-1,b:t,d:Infinity})
 }
 return {cells,bars:[...born.values()].filter(o=>o.k<2&&o.b<o.d).sort((a,b)=>a.k-b.k||a.b-b.b||a.d-b.d)}
}
let current=0,scale=1,offset=0
function show(){
 const P=clouds[current].map(([x,y],i)=>[x+(i===2?offset:0),y])
 const {cells,bars}=rips(P),active=cells.filter(c=>c.t<=scale),live=bars.filter(o=>o.b<=scale&&o.d>scale)
 const count=k=>live.filter(o=>o.k===k).length,edges=active.filter(c=>c.v.length===2),faces=active.filter(c=>c.v.length===3)
 const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),mx=Math.max(...xs),my=Math.max(...ys),dx=mx-Math.min(...xs),dy=my-Math.min(...ys),s=208/Math.max(dx,dy)
 const pt=P.map(([x,y])=>[144+(x-mx+dx/2)*s,151-(y-my+dy/2)*s])
 const X=t=>339+t*104
 let g=txt(144,22,'Rips complex')+txt(469,22,'Persistence intervals')
 for(const {v} of faces)g+='<polygon points="'+v.map(i=>pt[i].join()).join(' ')+'" fill="var(--neg)" opacity=".13"/>'
 for(const {v} of edges)g+=line(pt[v[0]],pt[v[1]],'var(--muted)')
 pt.forEach(([x,y],i)=>{g+=dot(x,y,'var(--ink)')+txt(x+(x>=144?14:-14),y+(y>=151?16:-7),String.fromCharCode(65+i))})
 bars.forEach(({k,b,d},i)=>{
  const y=51+205*i/bars.length
  g+=txt(314,y+5,'H'+(k?'₁':'₀'))+line([X(b),y],[d===Infinity?X(2.5):X(d),y],colour(k),5)+dot(X(b),y,colour(k),4)
  if(d===Infinity)g+=txt(610,y+5,'∞')
  else g+=dot(X(d),y,colour(k),5)+dot(X(d),y,'var(--paper)',3)
 })
 g+=line([X(0),265],[X(2.5),265],'var(--muted)',1)+line([X(scale),34],[X(scale),270],'var(--ink)',1.5)
 for(let i=0;i<=5;i++)g+=txt(X(i/2),288,i/2)
 $('#tdScene').innerHTML=g
 const interval=o=>'['+round(o.b,4)+', '+(o.d===Infinity?'∞':round(o.d,4))+')'
 $('#tdInfo').innerHTML='<b>At '+round(scale,2)+' · '+count(0)+' components · '+count(1)+' loops</b><br>'+P.length+' vertices, '+edges.length+' edges and '+faces.length+' filled triangles.<br>H₀ · '+bars.filter(o=>!o.k).map(interval).join('  ')+'<br>H₁ · '+(bars.filter(o=>o.k).map(interval).join('  ')||'No positive-length bars')
}
sliders('#tdControls',[['Edge threshold',0,2.5,.01,1],['Move C horizontally',-.3,.3,.01,0]],(t,x)=>{scale=t;offset=x;show()})
bank('#tdPresets',['Unit square','Add a center','Two groups','Decagon'],i=>{current=i;show()})
function compare(b,d){
 const direct=Math.max(Math.abs(b-1),Math.abs(d-2)),del=Math.max(.5,(d-b)/2)
 return {direct,del,B:Math.min(direct,del),W:Math.min(direct,Math.hypot(.5,(d-b)/2))}
}
sliders('#tdMatch',[['Birth of B',0,2.5,.05,1.2],['Lifetime of B',.1,1.5,.05,1],['Slice t',0,4,.05,1.5]],(b,l,t)=>{
 const d=b+l,{direct,del,B,W}=compare(b,d),tent=(a,z)=>Math.max(0,Math.min(t-a,z-t))
 const X=x=>55+130*x,Y=y=>264-230*y
 let g=txt(315,24,'First landscapes of A and B')+line([X(0),Y(0)],[X(4),Y(0)],'var(--muted)')+line([X(0),Y(0)],[X(0),Y(1)],'var(--muted)')
 for(let i=0;i<=4;i++)g+=txt(X(i),289,i)
 for(let i=1;i<=4;i++)g+=txt(44,Y(i/4)+5,i/4,'end')
 g+=line([X(t),35],[X(t),264],'var(--muted)',1)
 for(const [i,[a,z]] of [[1,2],[b,d]].entries()){
  g+='<path d="M'+X(a)+' 264L'+X((a+z)/2)+' '+Y((z-a)/2)+'L'+X(z)+' 264" fill="none" stroke="'+colour(i)+'" stroke-width="4" '+(i?'stroke-dasharray="7 4"':'')+'/>'
  g+=dot(X(t),Y(tent(a,z)),colour(i),i?4:7)
 }
 $('#tdTents').innerHTML=g
 $('#tdCost').innerHTML='A [1, 2) · B ['+round(b)+', '+round(d)+')<br>Direct cost '+round(direct)+' · diagonal bottleneck cost '+round(del)+'<br><b>Bottleneck '+round(B)+' · W₂ '+round(W)+'</b><br>At t = '+round(t)+' the two heights are '+round(tent(1,2))+' and '+round(tent(b,d))+'.'
})
function mapper(width,cut){
 // Points on upper and lower rails, joined at the tips.
 const pts=[[-3,0],[-2,1],[-1,1],[0,1],[1,1],[2,1],[3,0],[2,-1],[1,-1],[0,-1],[-1,-1],[-2,-1]]
 const nodes=[],links=[]
 for(let i=0;i<3;i++){
  const unused=new Set(pts.map((p,j)=>j).filter(j=>Math.abs(pts[j][0]-2*i+2)<=width))
  while(unused.size){
   const block=[unused.values().next().value];unused.delete(block[0])
   for(const j of block)for(const k of unused)if(Math.hypot(pts[j][0]-pts[k][0],pts[j][1]-pts[k][1])<=cut){unused.delete(k);block.push(k)}
   nodes.forEach(({block:v},k)=>{if(v.some(j=>block.includes(j)))links.push([k,nodes.length])})
   nodes.push({i,block})
  }
 }
 return {pts,nodes,links}
}
sliders('#tdCover',[['Window half-width',.75,2,.25,1],['Single-linkage cutoff',1,2.25,.05,1.45]],(w,c)=>{
 const {pts,nodes,links}=mapper(w,c),colors=['var(--neg)','var(--red)','var(--ink)']
 const coords=nodes.map(o=>{const col=nodes.filter(n=>n.i===o.i);return [360+102*o.i,150+(col.indexOf(o)-(col.length-1)/2)*Math.min(68,215/col.length)]})
 let g=txt(153,22,'Windows in x')+txt(466,22,'Mapper graph')
 colors.forEach((col,i)=>{g+='<rect x="'+(153+34*(2*i-2-w))+'" y="'+(54+i*10)+'" width="'+68*w+'" height="'+(188-i*20)+'" stroke="'+col+'" fill="'+col+'" fill-opacity=".07" stroke-width="2"/>'})
 pts.forEach(([x,y],j)=>{g+=dot(153+34*x,150-y*42,'var(--ink)',4)+txt(153+34*x,150-y*42+(y>0?-10:21),String.fromCharCode(65+j))})
 for(const [i,j] of links)g+=line(coords[i],coords[j],'var(--muted)')
 nodes.forEach(({i},k)=>{const [x,y]=coords[k];g+=dot(x,y,colors[i],7)+txt(x+10,y-8,k+1,'start')})
 $('#tdMap').innerHTML=g
 $('#tdNodes').innerHTML='<b>'+nodes.length+' nodes · '+links.length+' edges</b><br>'+nodes.map(({block},i)=>(i+1)+' = '+block.map(j=>String.fromCharCode(65+j)).sort().join('')).join(' &nbsp; ')+'<br>'+pts.filter((p,j)=>!nodes.some(n=>n.block.includes(j))).length+' points outside the windows.'+(w===2?' Triple overlaps may also give filled faces.':'')
})
practice('#tdQuiz',[
 ['A rectangle has sides 3 and 4. At which edge threshold does its Rips loop die?','length units',5,.0001,'Find a diagonal.','Both diagonals have length 5. The loop lives on [4, 5).'],
 ['A connected graph has 9 vertices and 13 edges. No faces are filled. Find β₁.','loops',5,0,'The boundary of the edge space has rank 8.','13 − (9 − 1) = 5.'],
 ['All points move at most 0.03. What general upper bound follows for the bottleneck distance of Rips diagrams in the edge convention?','distance units',.06,.0001,'Both endpoints can move.','Each distance changes by at most 0.06.'],
 ['For [0, 2), [1, 4), [1, 4), [3, 6), what rank survives from 1 to 4?','classes',0,0,'The right endpoint is excluded.','The first three classes have died by 4 and the last was born after 1.'],
 ['Find the second landscape height for bars [1, 5), [2, 6), [1, 3) at t = 3.','height',1,.0001,'Sort the tent heights.','The heights are 2, 1 and 0.']
])
})();
