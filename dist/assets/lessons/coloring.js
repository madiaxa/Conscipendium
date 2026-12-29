'use strict';
;(function(){
const node=(x,y,s,c='ink',r=15)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+(c==='red'?'node':'paper')+')" stroke="var(--'+c+')" stroke-width="'+(c==='red'?4:2.5)+'"/>'+(s===''?'':svgTag(x,y+5.5,s,'ink','middle'))
const circle=(n,cx,cy,r,turn=0)=>Array.from({length:n},(_,i)=>[cx+r*Math.sin(2*Math.PI*(i+turn)/n),cy-r*Math.cos(2*Math.PI*(i+turn)/n)])
const ringEdges=(n,step=1,from=0)=>Array.from({length:n},(_,i)=>[from+i,from+(i+step)%n])
const near=(n,e)=>{const a=Array.from({length:n},()=>[]);for(const [u,v] of e){a[u].push(v);a[v].push(u)}return a}
// Search for a coloring, always at the vertex that sees the most colors. Returns null if there is none.
function paint(n,e,k){
 const a=near(n,e),c=Array(n).fill(0)
 const go=(left,used)=>{
  if(!left)return true
  let v=-1,best=-1
  for(let i=0;i<n;i++)if(!c[i]){const s=new Set(a[i].map(j=>c[j]).filter(Boolean)).size*100+a[i].length;if(s>best){best=s;v=i}}
  for(let q=1;q<=Math.min(k,used+1);q++)if(a[v].every(j=>c[j]!==q)){c[v]=q;if(go(left-1,Math.max(used,q)))return true;c[v]=0}
  return false
 }
 return go(n,0)?c:null
}
// The same choice of vertices without going back. A vertex without a free color stays 0.
function attempt(n,e,k){
 const a=near(n,e),c=Array(n).fill(0),done=Array(n).fill(false)
 for(let t=0;t<n;t++){
  let v=-1,best=-1
  for(let i=0;i<n;i++)if(!done[i]){const s=new Set(a[i].map(j=>c[j]).filter(Boolean)).size*100+a[i].length;if(s>best){best=s;v=i}}
  done[v]=true
  for(let q=1;q<=k;q++)if(a[v].every(j=>c[j]!==q)){c[v]=q;break}
 }
 return c
}
const petersen={n:10,e:[...ringEdges(5),...ringEdges(5).map(([a])=>[a,a+5]),...ringEdges(5,2,5)],at:[...circle(5,200,155,130),...circle(5,200,155,66)]}
// Count the colorings
const kinds=[
 {name:'Square',n:4,e:ringEdges(4),at:circle(4,200,150,110,.5),f:k=>(k-1)**4+(k-1),s:'(k − 1)⁴ + (k − 1)'},
 {name:'Petersen graph',...petersen,f:k=>k*(k-1)*(k-2)*(k**7-12*k**6+67*k**5-230*k**4+529*k**3-814*k*k+775*k-352),s:'k(k − 1)(k − 2)(k⁷ − 12k⁶ + 67k⁵ − 230k⁴ + 529k³ − 814k² + 775k − 352)'},
 {name:'Wheel with 5 spokes',n:6,e:[...ringEdges(5),...Array.from({length:5},(_,i)=>[i,5])],at:[...circle(5,200,155,125),[200,155]],f:k=>k*((k-2)**5-(k-2)),s:'k[(k − 2)⁵ − (k − 2)]'},
 {name:'Tree with 6 vertices',n:6,e:[[0,1],[0,2],[1,3],[1,4],[2,5]],at:[[200,45],[120,145],[290,145],[60,245],[180,245],[290,245]],f:k=>k*(k-1)**5,s:'k(k − 1)⁵'}]
let kind=0,colors=3
function drawCount(){
 const g=kinds[kind],p=g.f(colors),c=p>0?paint(g.n,g.e,colors):null
 $('#gcCountPlot').innerHTML=g.e.map(([a,b])=>svgSeg(...g.at[a],...g.at[b],'muted',2.5)).join('')+g.at.map(([x,y],i)=>node(x,y,c?c[i]:'')).join('')
 $('#gcCountRead').innerHTML='<b>'+(p?commas(p)+' colorings':'No coloring')+' with '+colors+' color'+(colors===1?'':'s')+'.</b> The polynomial is '+g.s+'.'
}
sliders('#gcCount',[['Colors k',0,6,1,3]],k=>{colors=k;drawCount()})
bank('#gcCountPick',kinds.map(g=>g.name),i=>{kind=i;drawCount()})
// Bounds, computed beforehand: clique, n/α, Hoffman, vector, Lovász, fractional, χ, Δ + 1
const traps=[['5-cycle',2,2.5,2.236,2.236,2.236,2.5,3,3],['Petersen graph',2,2.5,2.5,2.5,2.5,2.5,3,4],['Prism',3,3,2.5,3,3,3,3,4],['Wheel with 5 spokes',3,3,3.132,3.236,3.236,3.5,4,6],['Mycielski, 11 vertices',2,2.2,2.37,2.4,2.4,2.9,4,6]]
const labels=['Clique ω','n / α','Hoffman','Vector','Lovász','Fractional','χ itself','Δ + 1']
bank('#gcTrapPick',traps.map(t=>t[0]),i=>{
 const v=traps[i].slice(1),X=x=>110+48*x
 let g=''
 for(let x=0;x<=6;x++)g+=svgSeg(X(x),8,X(x),298,'line',1)+svgTag(X(x),320,x,'muted','middle')
 v.forEach((y,j)=>{const m=j===6;g+=svgTag(100,30+j*35,labels[j],m?'red':'ink','end')+'<rect x="'+X(0)+'" y="'+(14+j*35)+'" width="'+(48*y).toFixed(1)+'" height="22" fill="var(--'+(m?'red':j===7?'line':'node')+')" stroke="var(--'+(m?'red':'muted')+')"/>'+(m?'':svgTag(X(y)+6,31+j*35,Number.isInteger(y)?y:round(y,2),'ink'))})
 $('#gcTrapPlot').innerHTML=g+svgTag(X(v[6])+6,31+6*35,v[6],'ink')
 const best=Math.max(...v.slice(0,6)),need=Math.ceil(best-1e-9)
 $('#gcTrapRead').innerHTML='<b>The best bound from below is '+(Number.isInteger(best)?best:round(best,2))+', so at least '+need+' colors are needed.</b> The chromatic number is '+v[6]+(need===v[6]?', so the bound settles it.':'. The bounds miss it.')
},1)
// Mycielski
let M={n:2,e:[[0,1]]};const steps=[M]
for(let s=0;s<3;s++){const n=M.n,e=[...M.e];for(const [a,b] of M.e)e.push([a,b+n],[b,a+n]);for(let i=0;i<n;i++)e.push([i+n,2*n]);M={n:2*n+1,e};steps.push(M)}
const five=[0,1,2,4,3]  // place on the ring of each vertex of the 5-cycle
const r5=(r)=>{const p=circle(5,200,170,r);return five.map(i=>p[i])}
const places=[[[110,170],[290,170]],r5(120),[...r5(142),...r5(74),[200,170]],[...circle(11,200,170,150),...circle(11,200,170,92),[200,170]]]
sliders('#gcMyc',[['Steps of the construction',0,3,1,0],['Colors allowed',1,5,1,2]],(s,k)=>{
 const g=steps[s],need=s+2,c=k>=need?paint(g.n,g.e,k):attempt(g.n,g.e,k),at=places[s],small=s===3
 $('#gcMycPlot').innerHTML=g.e.map(([a,b])=>svgSeg(...at[a],...at[b],'muted',small?1.3:2.2)).join('')+at.map(([x,y],i)=>node(x,y,c[i]||'?',c[i]?'ink':'red',small?12:15)).join('')
 const bad=c.filter(q=>!q).length
 $('#gcMycRead').innerHTML='<b>'+g.n+' vertices, '+g.e.length+' edge'+(g.e.length>1?'s':'')+', no triangle.</b> '+(k>=need?'A coloring with '+k+' colors is shown.'+(k>need?' '+need+' would be enough.':''):(bad===1?'One vertex is':bad+' vertices are')+' stuck. No other attempt can succeed, because this graph needs '+need+' colors.')
})
// Lists
let top1=1,top2=3
function drawList(){
 const up=[[120,55],[280,55]],low=[[55,195],[152,195],[248,195],[345,195]],lists=[[1,3],[1,4],[2,3],[2,4]]
 let g='',stuck=''
 up.forEach(p=>low.forEach(q=>{g+=svgSeg(...p,...q,'muted',2.2)}))
 g+=node(...up[0],top1)+node(...up[1],top2)+svgTag(120,28,'list 1, 2','muted','middle')+svgTag(280,28,'list 3, 4','muted','middle')
 low.forEach((q,i)=>{const free=lists[i].filter(c=>c!==top1&&c!==top2);if(!free.length)stuck='The vertex with the list '+lists[i].join(', ')+' has no color left.';g+=node(...q,free[0]||'?',free.length?'ink':'red')+svgTag(q[0],q[1]+38,lists[i].join(', '),free.length?'muted':'red','middle')})
 $('#gcListPlot').innerHTML=g;$('#gcListRead').innerHTML='<b>'+stuck+'</b> Its two neighbors above use both colors of its list.'
}
bank('#gcListA',['Left vertex: 1','Left vertex: 2'],i=>{top1=i+1;drawList()})
bank('#gcListB',['Right vertex: 3','Right vertex: 4'],i=>{top2=i+3;drawList()})
practice('#gcPractice',[
['How many proper colorings with 4 colors has a cycle with 5 vertices?','colorings',240,.1,'Use (k − 1)ⁿ + (−1)ⁿ(k − 1).','3⁵ − 3 = 240.'],
['A connected graph has 30 vertices of degree 5 and is not complete. Which upper bound does Brooks’ theorem give?','colors',5,.01,'The graph is not an odd cycle either.','The largest degree is 5, so 5 colors are enough.'],
['The adjacency matrix of a graph has the largest eigenvalue 6 and the smallest −2. How many colors does it need at least?','colors',4,.01,'Hoffman’s bound is 1 − λ₁/λₙ.','1 + 6/2 = 4.'],
['A graph with 14 vertices has no independent set with more than 4 vertices. How many colors does it need at least?','colors',4,.01,'Divide, then round up.','14/4 = 3.5, so at least 4.'],
['Mycielski’s construction is applied to a graph with 7 vertices and 9 edges. How many edges does the new graph have?','edges',34,.1,'There are 3m + n edges.','27 + 7 = 34.']])
})();
