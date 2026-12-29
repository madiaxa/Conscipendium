'use strict';
;(function(){
// The plane x+y+z=0 with an orthonormal basis (1,-1,0)/√2 and (1,1,-2)/√6.
const flat=(x,y,z)=>[(x-y)/Math.SQRT2,(x+y-2*z)/Math.sqrt(6)]
const perms=[[0,1,2],[2,0,1],[1,2,0],[1,0,2],[0,2,1],[2,1,0]]
const num=v=>round(v,Math.abs(v-Math.round(v))<1e-9?0:2)
sliders('#rtSplit',[['Number on corner 1',-6,6,1,5],['Number on corner 2',-6,6,1,2],['Number on corner 3',-6,6,1,2]],(x,y,z)=>{
 const v=[x,y,z],m=(x+y+z)/3,w=v.map(a=>a-m),k=13,cx=310,cy=175
 let g=svgSeg(130,cy,490,cy,'line',1.5)+svgSeg(cx,20,cx,320,'line',1.5)
 const seen=new Set()
 perms.forEach((p,i)=>{const [a,b]=flat(...p.map(j=>w[j])),X=cx+a*k*1.35,Y=cy-b*k*1.35,id=X.toFixed(1)+','+Y.toFixed(1);if(!seen.has(id)){seen.add(id);if(Math.hypot(a,b)>1e-9)g+=svgArrow(cx,cy,X,Y,i?'neg':'red',i?2.5:4)}})
 g+='<circle cx="'+cx+'" cy="'+cy+'" r="4" fill="var(--ink)"/>'
 $('#rtSplitPlot').innerHTML=g
 const t=a=>'('+a.map(num).join(', ')+')',zero=w.every(a=>Math.abs(a)<1e-9)
 $('#rtSplitRead').innerHTML='<b>'+t(v)+' = '+t([m,m,m])+' + '+t(w)+'.</b> '+(zero?'The second part is 0, so every symmetry leaves these numbers alone.':'The second part has '+seen.size+' different images, and they do not share a line. So they span the whole plane.')
})
// Rotations of the cube: identity, 6 half turns about edges, 3 half turns about faces, 8 turns about diagonals, 6 quarter turns.
const kinds=[['None',1],['Half turn about an axis through edges',6],['Half turn about an axis through faces',3],['Third of a turn about a long diagonal',8],['Quarter turn about an axis through faces',6]]
const table=[['Trivial',[1,1,1,1,1]],['Sign',[1,-1,1,1,-1]],['W',[2,0,2,-1,0]],['U',[3,1,-1,0,-1]],['U ⊗ Sign',[3,-1,-1,0,1]]]
const things=[['6 faces',[6,0,2,0,2]],['8 corners',[8,0,0,2,0]],['12 edges',[12,2,0,0,0]],['4 long diagonals',[4,2,0,1,0]]]
bank('#rtCube',things.map(t=>t[0]),i=>{
 const f=things[i][1],parts=table.map(([n,r])=>[n,r.reduce((s,v,j)=>s+v*f[j]*kinds[j][1],0)/24,r[0]]).filter(p=>p[1])
 $('#rtCubeRows').innerHTML=kinds.map(([n,c],j)=>'<tr><th>'+n+'</th><td>'+c+'</td><td>'+f[j]+'</td></tr>').join('')
 $('#rtCubeRead').innerHTML='<b>'+things[i][0]+': '+parts.map(p=>(p[1]>1?p[1]+' × ':'')+p[0]).join(' ⊕ ')+'.</b> The degrees add up: '+parts.map(p=>(p[1]>1?p[1]+' × ':'')+p[2]).join(' + ')+' = '+f[0]+'. The trivial representation appears once, because the rotations can carry any of these objects to any other.'
})
// Three beads on a triangle. The matrix of the springs acts on six coordinates.
const at=[[0,1],[-Math.sqrt(3)/2,-.5],[Math.sqrt(3)/2,-.5]],pairs=[[0,1],[1,2],[2,0]]
function springs(extra){
 const K=Array.from({length:6},()=>Array(6).fill(0))
 pairs.forEach(([a,b],i)=>{
  const d=[at[a][0]-at[b][0],at[a][1]-at[b][1]],l=Math.hypot(...d),u=d.map(x=>x/l),k=i===1?extra:1
  for(let r=0;r<2;r++)for(let s=0;s<2;s++){const q=k*u[r]*u[s];K[2*a+r][2*a+s]+=q;K[2*b+r][2*b+s]+=q;K[2*a+r][2*b+s]-=q;K[2*b+r][2*a+s]-=q}
 })
 return K
}
// Jacobi rotations for a symmetric matrix.
function eigen(M){
 const n=M.length,A=M.map(r=>r.slice()),V=A.map((_,i)=>A.map((_,j)=>i===j?1:0))
 for(let sweep=0;sweep<60;sweep++)for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){
  if(Math.abs(A[p][q])<1e-14)continue
  const th=(A[q][q]-A[p][p])/(2*A[p][q]),t=(th<0?-1:1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),s=t*c
  for(let k=0;k<n;k++){const a=A[k][p],b=A[k][q];A[k][p]=c*a-s*b;A[k][q]=s*a+c*b}
  for(let k=0;k<n;k++){const a=A[p][k],b=A[q][k];A[p][k]=c*a-s*b;A[q][k]=s*a+c*b}
  for(let k=0;k<n;k++){const a=V[k][p],b=V[k][q];V[k][p]=c*a-s*b;V[k][q]=s*a+c*b}
 }
 return A.map((r,i)=>[r[i],V.map(v=>v[i])]).sort((a,b)=>b[0]-a[0])
}
let mode=0,vals=[25,0,1]
function shake(){
 const [time,mix,k]=vals,e=eigen(springs(k)).slice(0,3),f=e.map(x=>Math.sqrt(x[0])),pair=Math.abs(f[1]-f[2])<1e-6
 const c=Math.cos(mix*Math.PI/180),s=Math.sin(mix*Math.PI/180),T=time/100*4
 // Fix the arbitrary signs of the computed motions.
 e.forEach(x=>{const j=x[1].findIndex(v=>Math.abs(v)>.05);if(x[1][j]<0)x[1]=x[1].map(v=>-v)})
 const u=mode===0?e[0][1].map(v=>v*Math.cos(2*Math.PI*f[0]*T)):e[1][1].map((v,i)=>c*v*Math.cos(2*Math.PI*f[1]*T)+s*e[2][1][i]*Math.cos(2*Math.PI*f[2]*T))
 const P=(i,d)=>[310+120*(at[i][0]+d*u[2*i]),190-120*(at[i][1]+d*u[2*i+1])]
 let g=''
 pairs.forEach(([a,b],i)=>{g+=svgSeg(...P(a,0),...P(b,0),'line',2,'5 5')+svgSeg(...P(a,.45),...P(b,.45),i===1&&k!==1?'red':'muted',i===1?2+2*k:4)})
 for(let i=0;i<3;i++){const [x,y]=P(i,.45);g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="15" fill="var(--node)" stroke="var(--red)" stroke-width="3"/>'}
 $('#rtModePlot').innerHTML=g
 $('#rtModeRead').innerHTML='<b>The three frequencies are '+round(f[0],3)+', '+round(f[1],3)+' and '+round(f[2],3)+'.</b> '+(pair?(mode?'Every mixture of the pair keeps one pitch, '+round(f[1],3)+'.':'Two are equal, and the breathing motion is √2 times as fast.'):'One spring differs, so the pair has split. '+(mode?'A mixture now holds two pitches.':'The fastest motion is no longer a pure breathing.'))
}
bank('#rtMode',['Fastest motion','The pair'],i=>{mode=i;if($('#rtModeRead').innerHTML)shake()})
sliders('#rtModeVars',[['Time (hundredths of the drawing)',0,100,1,0],['Mixture of the pair (°)',0,180,5,0],['Stiffness of the lower spring',.5,2,.1,1]],(a,b,c)=>{vals=[a,b,c];shake()})
practice('#rtPractice',[
 ['A representation of S₃ has the character 5 at the identity, −1 at rotations and 1 at reflections. How often does it contain E?','times',2,.01,'Multiply by the row 2, −1, 0, weigh the classes with 1, 2 and 3 and divide by 6.','(5 × 2 + 2 × (−1) × (−1) + 0)/6 = 12/6 = 2. The rest is the trivial representation.'],
 ['A group of order 12 has irreducible representations of degrees 1, 1, 1 and one more. What is the last degree?','dimensions',3,.01,'The squares add up to 12.','12 − 3 = 9, so the degree is 3. This is the group of rotations of a tetrahedron.'],
 ['A group acts on 10 objects with 3 orbits. How often does the permutation representation contain the trivial one?','times',3,.01,'Vectors that no element changes are constant on each orbit.','Each orbit gives one independent invariant vector, so 3.'],
 ['A subgroup H has 5 cosets in G. You induce a representation of H of degree 2. What is the degree of the result?','dimensions',10,.01,'There is one copy for each coset.','5 × 2 = 10.']
])
})();
