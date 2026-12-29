'use strict';
;(function(){
const dot=(x,y,r,c)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+c+')"/>'
const many=(n,one,more=one+'s')=>n+' '+(n===1?one:more)
function rank(m){
 m=m.map(r=>r.slice());let r=0
 for(let c=0;m.length&&c<m[0].length&&r<m.length;c++){
  const p=m.findIndex((row,i)=>i>=r&&Math.abs(row[c])>1e-9)
  if(p<0)continue
  ;[m[r],m[p]]=[m[p],m[r]]
  for(let i=r+1;i<m.length;i++){const k=m[i][c]/m[r][c];for(let j=c;j<m[0].length;j++)m[i][j]-=k*m[r][j]}
  r++
 }
 return r
}

// The tetrahedron with corners A, B, C and D.
const E=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],F=[[0,1,2],[0,1,3],[0,2,3],[1,2,3]],P=[[130,250],[310,40],[500,235],[330,300]],L='ABCD'
const onE=new Set([0,1,3]),onF=new Set();let solid=false
const has=(s,a,b)=>s.has(E.findIndex(e=>e[0]===a&&e[1]===b))
function betti(){
 const es=[...onE],fs=[...onF]
 const d1=rank(es.map(i=>{const v=[0,0,0,0];v[E[i][0]]--;v[E[i][1]]++;return v}))
 const d2=rank(fs.map(i=>{const v=E.map(()=>0),[a,b,c]=F[i],at=(x,y)=>E.findIndex(e=>e[0]===x&&e[1]===y);v[at(b,c)]++;v[at(a,c)]--;v[at(a,b)]++;return v}))
 return [4-d1,es.length-d1-d2,fs.length-d2-(solid?1:0)]
}
function drawBuild(){
 $$('#ahEdges button').forEach((b,i)=>b.setAttribute('aria-pressed',String(onE.has(i))))
 $$('#ahFaces button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i<4?onF.has(i):solid)))
 let g=''
 for(const i of onF)g+='<path d="M'+F[i].map(k=>P[k].join(' ')).join('L')+'Z" fill="var(--node)" fill-opacity=".75" stroke="none"/>'
 for(const i of onE)g+=svgSeg(...P[E[i][0]],...P[E[i][1]],'ink',3)
 P.forEach(([x,y],i)=>{g+=dot(x,y,8,'red')+svgTag(x+(i===2?14:i===0?-14:14),y+(i===3?14:-6),L[i],'ink',i===0?'end':'start')})
 $('#ahBuildPlot').innerHTML=g+(solid?svgTag(20,28,'The inside is filled.','muted'):'')
 const [a,b,c]=betti(),chi=4-onE.size+onF.size-(solid?1:0)
 $('#ahBuildRead').innerHTML='<b>b₀ = '+a+', b₁ = '+b+', b₂ = '+c+'.</b> '+many(a,'piece')+', '+many(b,'hole')+' for loops and '+many(c,'enclosed space')+'. Counting cells gives 4 − '+onE.size+' + '+onF.size+(solid?' − 1':'')+' = '+round(chi,0)+', and '+a+' − '+b+' + '+c+' is the same.'
}
$('#ahEdges').innerHTML=E.map(e=>'<button type="button">Edge '+e.map(k=>L[k]).join('')+'</button>').join('')
$('#ahFaces').innerHTML=F.map(f=>'<button type="button">Triangle '+f.map(k=>L[k]).join('')+'</button>').join('')+'<button type="button">Solid inside</button>'
const under=f=>[[0,1],[0,2],[1,2]].map(([a,b])=>E.findIndex(e=>e[0]===F[f][a]&&e[1]===F[f][b]))
const addFace=i=>{onF.add(i);under(i).forEach(e=>onE.add(e))}
$$('#ahEdges button').forEach((b,i)=>b.onclick=()=>{if(onE.has(i)){onE.delete(i);F.forEach((_,f)=>{if(under(f).includes(i))onF.delete(f)});solid=false}else onE.add(i);drawBuild()})
$$('#ahFaces button').forEach((b,i)=>b.onclick=()=>{if(i===4){solid=!solid;if(solid)F.forEach((_,f)=>addFace(f))}else if(onF.has(i)){onF.delete(i);solid=false}else addFace(i);drawBuild()})
drawBuild()

// Homology of a complex with diagonal boundary maps. cells[k] is a count and d[k] the one nonzero entry of the map from dimension k to k−1, or 0.
const rings=['Whole numbers ℤ','Fractions ℚ','ℤ/2','ℤ/3'],sym=['ℤ','ℚ','ℤ/2','ℤ/3']
const sup=n=>String(n).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')
function groups(cells,d,r){
 const live=k=>{const v=d[k]||0;return v!==0&&(r<2||v%(r===2?2:3)!==0)}
 return cells.map((n,k)=>{
  const free=n-(live(k)?1:0)-(live(k+1)?1:0),tor=r===0&&live(k+1)&&Math.abs(d[k+1])>1?'ℤ/'+Math.abs(d[k+1]):''
  return [free?sym[r]+(free>1?sup(free):''):'',tor].filter(Boolean).join(' ⊕ ')||'0'
 })
}
const surfaces=[['Sphere',[1,0,1],[0,0,0]],['Torus',[1,2,1],[0,0,0]],['Klein bottle',[1,2,1],[0,0,2]],['Projective plane',[1,1,1],[0,0,2]],['Two handles',[1,4,1],[0,0,0]]]
let surf=3,co=0
const tellCo=()=>{
 const [name,c,d]=surfaces[surf],h=groups(c,d,co)
 $('#ahCoeffRead').innerHTML='<b>'+name+' with '+['whole numbers','fractions','ℤ/2','ℤ/3'][co]+': H₀ = '+h[0]+', H₁ = '+h[1]+', H₂ = '+h[2]+'.</b> '+(d[2]?(co===0?'The disk has the boundary 2c, so c is a hole that vanishes when doubled.':co===2?'Here 2 = 0, so the disk has no boundary and counts as a cycle.':'Here you can divide by 2, so c itself is a boundary.'):'All boundary maps are zero, so every cell counts.')
}
bank('#ahSurface',surfaces.map(s=>s[0]),i=>{surf=i;tellCo()},3)
bank('#ahCoeff',rings,i=>{co=i;tellCo()})

sliders('#ahDegreeVars',[['Turns n',-3,3,1,1],['Folding',0,2,.05,1.4],['Target angle (°)',0,359,1,100]],(n,w,t)=>{
 const f=x=>n*x+w*57.29578*Math.sin(3*x*Math.PI/180),N=3600,lo=Math.min(0,360*n)-125,hi=Math.max(0,360*n)+125
 const pts=Array.from({length:361},(_,x)=>[x,f(x)]),hits=[]
 for(let m=Math.ceil((lo-t)/360);t+360*m<=hi;m++){const y=t+360*m;for(let i=0;i<N;i++){const a=f(i*.1)-y,b=f((i+1)*.1)-y;if(a===0||a*b<0)hits.push([(i+(a===b?0:a/(a-b)))*.1,y,Math.sign(b-a)])}}
 plotChart('#ahDegreePlot',[['image',pts,'red']],[0,360,lo,hi],'Angle of the point (°)','Angle of the image (°)',hits.map(([x,y,s])=>[x,y,s>0?'+':'−',s>0?'ink':'neg']))
 const up=hits.filter(h=>h[2]>0).length,down=hits.filter(h=>h[2]<0).length
 $('#ahDegreeRead').innerHTML='<b>'+many(up,'arrival')+' with + and '+down+' with −. The sum is '+round(up-down,0)+', the degree.</b> '+(down&&up?'Folds have added arrivals in pairs.':up+down?'At this target nothing arrives backward and forward at once.':'Nothing lands on this target.')
})

const kinds=['Real projective','Complex projective','Sphere']
let kind=0,cr=0,cn=2
function drawCells(){
 const top=kind===1?2*cn:cn,cells=Array.from({length:top+1},(_,k)=>kind===0?1:kind===1?(k%2?0:1):(k===0||k===top?1:0)),d=cells.map((_,k)=>kind===0&&k>0&&k%2===0?2:0)
 const h=groups(cells,d,cr),gap=560/(top+1),name=(kind===0?'ℝP':kind===1?'ℂP':'S')+sup(cn)
 let g=''
 cells.forEach((c,k)=>{const x=30+gap*(k+.5);g+=(c?'<circle cx="'+x.toFixed(1)+'" cy="80" r="17" fill="var(--node)" stroke="var(--red)" stroke-width="2.5"/>':dot(x,80,3,'muted'))+svgTag(x,132,k,'muted','middle')+svgTag(x,176,h[k],h[k]==='0'?'muted':'ink','middle')
  if(k&&c&&cells[k-1])g+=svgArrow(x-19,80,x-gap+19,80,d[k]?'red':'muted',2)+svgTag(x-gap/2,58,d[k]?'2':'0',d[k]?'red':'muted','middle')})
 $('#ahCellPlot').innerHTML=svgTag(20,26,'Cells and boundary maps','ink')+g+svgTag(20,204,'Upper row: dimension. Lower row: homology.','muted')
 const live=h[top]!=='0'
 $('#ahCellRead').innerHTML='<b>'+name+' has '+h.map((v,k)=>v==='0'?'':'H<sub>'+k+'</sub> = '+v).filter(Boolean).join(', ')+'.</b> '+(live?'The top cell is a cycle.':'The boundary of the top cell is twice the cell below, so it is not a cycle.')
}
const cellVars=()=>sliders('#ahCellVars',[['Dimension n',1,kind===1?3:6,1,Math.min(cn,kind===1?3:6)]],n=>{cn=n;drawCells()})
bank('#ahCellKind',kinds,i=>{kind=i;cellVars()})
bank('#ahCellCoeff',rings,i=>{cr=i;drawCells()})

sliders('#ahStairVars',[['Flight 1',-5,5,1,2],['Flight 2',-5,5,1,2],['Flight 3',-5,5,1,2],['Flight 4',-5,5,1,2]],(...f)=>{
 const Q=[[170,240],[450,240],[450,60],[170,60]],sum=f.reduce((a,b)=>a+b,0),h=[0,f[0],f[0]+f[1],f[0]+f[1]+f[2]]
 let g=''
 f.forEach((v,i)=>{const [x,y]=Q[i],[u,w]=Q[(i+1)%4],k=.13;g+=svgArrow(x+(u-x)*k,y+(w-y)*k,u-(u-x)*k,w-(w-y)*k,'red',4)
  const mx=(x+u)/2,my=(y+w)/2;g+=svgTag(mx+(i===1?16:i===3?-16:0),my+(i===0?30:i===2?-14:6),(v>0?'+':'')+round(v,0),'red',i===1?'start':i===3?'end':'middle')})
 Q.forEach(([x,y],i)=>{g+='<circle cx="'+x+'" cy="'+y+'" r="25" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>'+svgTag(x,y+6,sum?'?':round(h[i],0),'ink','middle')})
 $('#ahStairPlot').innerHTML=g
 $('#ahStairRead').innerHTML='The total around the square is '+round(sum,0)+'. <b>'+(sum?'No building has these stairs.</b> Whatever height you give the first landing, you return to it '+many(Math.abs(sum),'step')+(sum>0?' higher.':' lower.'):'The landings can have the heights '+h.map(x=>round(x,0)).join(', ')+'.</b> Raising all of them by the same amount works as well.')
})

const gcd=(a,b)=>b?gcd(b,Math.abs(a%b)):Math.abs(a)
function wrap(p,q,x0,y0,c,dash){
 const pts=[0,1];for(let k=-12;k<=12;k++){if(p)pts.push((k-x0)/p);if(q)pts.push((k-y0)/q)}
 const ts=[...new Set(pts.filter(t=>t>=0&&t<=1).map(t=>+t.toFixed(9)))].sort((a,b)=>a-b);let g=''
 for(let i=0;i<ts.length-1;i++){const m=(ts[i]+ts[i+1])/2,fx=Math.floor(x0+p*m),fy=Math.floor(y0+q*m),S=t=>[180+270*(x0+p*t-fx),295-270*(y0+q*t-fy)];g+=svgSeg(...S(ts[i]),...S(ts[i+1]),c,3,dash)}
 return g
}
sliders('#ahCrossVars',[['First loop, across p',-3,3,1,2],['First loop, up q',-3,3,1,1],['Second loop, across r',-3,3,1,1],['Second loop, up s',-3,3,1,2]],(p,q,r,s)=>{
 const n=p*s-q*r,A=[.11,.17],B=[.37,.29],pts=[]
 if(n){const a=B[0]-A[0],b=B[1]-A[1];for(let i=-14;i<=14;i++)for(let j=-14;j<=14;j++){const u=a+i,v=b+j,t=(u*s-v*r)/n,w=(u*q-v*p)/n;if(t>=-1e-9&&t<1-1e-9&&w>=-1e-9&&w<1-1e-9)pts.push([A[0]+p*t,A[1]+q*t])}}
 const fr=x=>x-Math.floor(x)
 $('#ahCrossPlot').innerHTML='<rect x="180" y="25" width="270" height="270" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'+wrap(p,q,...A,'red','')+wrap(r,s,...B,'neg','9 5')+pts.map(([x,y])=>dot(180+270*fr(x),295-270*fr(y),7,'ink')).join('')+svgTag(20,60,'first','red')+svgTag(20,90,'second','neg')
 $('#ahCrossRead').innerHTML=(p||q)&&(r||s)?'<b>ps − qr = '+round(n,0)+'.</b> The straight loops cross '+many(Math.abs(n),'time')+(n?', always in the same direction.':'. They are parallel, and one can be pushed off the other.'):'A loop with both numbers 0 stands still at a point and crosses nothing. The product is 0.'
})
})();
