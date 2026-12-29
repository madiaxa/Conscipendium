'use strict';
;(function(){
const dot=(x,y,s,c='ink',r=18)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--node)" stroke="var(--'+c+')" stroke-width="3"/>'+svgTag(x,y+6,s,'ink','middle')
// Three clubs. A and B are the complete bipartite graph with sides of three, C is a prism with two triangles.
const ring=Array.from({length:6},(_,i)=>[310+130*Math.sin(i*Math.PI/3),170-130*Math.cos(i*Math.PI/3)])
const rows=[[150,70],[310,70],[470,70],[150,270],[310,270],[470,270]]
const nest=[[310,30],[470,300],[150,300],[310,130],[375,240],[245,240]]
const clubs=[
 {at:ring,e:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,3],[1,4],[2,5]]},
 {at:rows,e:[[0,3],[0,4],[0,5],[1,3],[1,4],[1,5],[2,3],[2,4],[2,5]]},
 {at:nest,e:[[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]]}]
// Which place of the second drawing each vertex moves to
const views=[{club:0,to:rows,map:[0,3,1,4,2,5],from:'club A',into:'club B',same:1},{club:2,to:rows,map:[0,3,1,4,2,5],from:'club C',into:'club B',same:0},{club:2,to:ring,map:[0,1,2,3,4,5],from:'club C',into:'club A',same:0}]
const triangles=e=>{const on=(a,b)=>e.some(([x,y])=>x===a&&y===b||x===b&&y===a);let n=0;for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<6;c++)n+=on(a,b)&&on(b,c)&&on(a,c);return n}
let club=0,part=0
function drawClub(){
 const plain=club<3,v=plain?null:views[club-3],g=clubs[plain?club:v.club]
 const at=g.at.map(([x,y],i)=>{if(plain)return [x,y];const [u,w]=v.to[v.map[i]],t=part/100;return [x+(u-x)*t,y+(w-y)*t]})
 $('#gtClubPlot').innerHTML=g.e.map(([a,b])=>svgSeg(...at[a],...at[b],'muted',3)).join('')+at.map(([x,y],i)=>dot(x,y,i+1)).join('')
 const n=triangles(g.e)
 $('#gtClubRead').innerHTML=plain?'<b>Club '+'ABC'[club]+' has 6 members and 9 pairs of partners.</b> Everybody has 3 partners. Now choose a comparison and use the slider.'
  :part<100?'<b>The vertices of '+v.from+' are on their way to the places of '+v.into+'.</b> The edges stay the same.'
  :v.same?'<b>Every edge lies on an edge of club B.</b> Vertices 1, 3 and 5 of club A are now on top and 2, 4 and 6 below. This renaming is an isomorphism.'
  :'<b>The edges do not match '+v.into+'.</b> No other renaming can help, because club C has '+n+' triangles and '+v.into+' has none.'
}
bank('#gtClub',['Club A','Club B','Club C','Move A onto B','Move C onto B','Move C onto A'],i=>{club=i;drawClub()},0)
sliders('#gtMove',[['Part of the way (%)',0,100,1,0]],p=>{part=p;drawClub()})
// A network to break
const names='ABCDEFGH'.split(''),spot={A:[60,165],B:[170,60],C:[170,270],D:[310,70],E:[310,260],F:[450,60],G:[450,270],H:[560,165]}
const wires='AB AC BC AD BD BE CE FG FH GH FD GE HE'.split(' '),shut=new Set(),cut=new Set()
function pieces(left,edges){
 const seen=new Set(),out=[]
 for(const s of left){if(seen.has(s))continue;const group=[s];seen.add(s)
  for(const v of group)for(const [a,b] of edges){const w=a===v?b:b===v?a:'';if(w&&!seen.has(w)&&left.includes(w)){seen.add(w);group.push(w)}}
  out.push(group.sort())}
 return out
}
function drawNet(){
 const left=names.filter(n=>!shut.has(n)),edges=wires.filter(w=>!cut.has(w)&&!shut.has(w[0])&&!shut.has(w[1])),parts=pieces(left,edges)
 $('#gtNetPlot').innerHTML=wires.map(w=>svgSeg(...spot[w[0]],...spot[w[1]],edges.includes(w)?'ink':'line',edges.includes(w)?3:2,edges.includes(w)?'':'6 6')).join('')+names.map(n=>dot(...spot[n],n,shut.has(n)?'line':['ink','red','neg','muted'][Math.max(0,parts.findIndex(p=>p.includes(n)))%4])).join('')
 const damage=[shut.size?shut.size+(shut.size===1?' station':' stations')+' closed':'',cut.size?cut.size+(cut.size===1?' cable':' cables')+' cut':''].filter(Boolean).join(' and ')||'Nothing is damaged'
 $('#gtNetRead').innerHTML='<b>'+(parts.length>1?'The network has fallen into '+parts.length+' parts: '+parts.map(p=>p.join(' ')).join(' | ')+'.':parts.length?'The other stations are still connected.':'No station is left.')+'</b> '+damage+'.'
}
function toggles(id,items,set,word){
 $(id).innerHTML=items.map(s=>'<button type="button" aria-pressed="false" aria-label="'+word+' '+s+'">'+s+'</button>').join('')
 $$(id+' button').forEach((b,i)=>b.onclick=()=>{const s=items[i];set.has(s)?set.delete(s):set.add(s);b.setAttribute('aria-pressed',String(set.has(s)));drawNet()})
}
function mend(){shut.clear();cut.clear();toggles('#gtShut',names,shut,'Close');toggles('#gtCut',wires,cut,'Cut');drawNet()}
$('#gtMend').onclick=mend
mend()
// One-way streets
const place={1:[90,70],2:[310,70],3:[90,260],4:[310,260],5:[460,165],6:[580,165]},base=[[1,2],[1,3],[3,4],[2,4],[2,5],[4,5]]
let dead=0,turn=base.map(()=>0).concat(0)
const reach=(s,e,n)=>{const g=[s];for(const v of g)for(const [a,b] of e)if(a===v&&!g.includes(b))g.push(b);return g}
function strong(e,n){const done=[],all=[];for(let s=1;s<=n;s++){if(done.includes(s))continue;const to=reach(s,e),c=to.filter(v=>reach(v,e).includes(s));done.push(...c);all.push(c.sort())}return all}
function drawTown(){
 const n=5+dead,e=base.concat(dead?[[5,6]]:[]).map(([a,b],i)=>turn[i]?[b,a]:[a,b]),c=strong(e,n)
 let g=e.map(([a,b])=>{const [x,y]=place[a],[u,v]=place[b],d=Math.hypot(u-x,v-y),p=24/d;return svgArrow(x+(u-x)*p,y+(v-y)*p,u-(u-x)*p,v-(v-y)*p,'muted',4)}).join('')
 for(let i=1;i<=n;i++)g+=dot(...place[i],i,['ink','red','neg'][c.findIndex(k=>k.includes(i))%3])
 $('#gtTownPlot').innerHTML=g
 $('#gtTurn').innerHTML=e.map(([a,b])=>'<button type="button" aria-label="Turn the street from '+a+' to '+b+'">'+a+' → '+b+'</button>').join('')
 $$('#gtTurn button').forEach((b,i)=>b.onclick=()=>{turn[i]=1-turn[i];drawTown();const again=$$('#gtTurn button')[i];if(again&&again.focus)again.focus()})
 $('#gtTownRead').innerHTML=c.length===1?'<b>One strong component.</b> Everybody can drive from each crossing to every other.':'<b>'+c.length+' strong components: '+c.map(k=>k.join(' ')).join(' | ')+'.</b> '+(c.length===n?'There is no directed cycle, so nobody can drive in a circle.':'Within a component you can drive both ways. Between two components you can drive in one direction at most.')
}
bank('#gtTown',['Five crossings','Add a dead end to 6'],i=>{dead=i;drawTown()},0)
// Matrix and digraph
const N=4,spotM=[[160,60],[460,60],[460,240],[160,240]]
let M,k=1
const start=[[[0,1,0,0],[0,0,1,0],[0,0,0,1],[1,0,1,0]],[[0,1,1,0],[1,0,1,0],[1,1,0,1],[0,0,1,0]],[[0,1,1,0],[0,0,0,1],[0,0,0,1],[0,0,0,0]]]
const times=(A,B)=>A.map(r=>B[0].map((_,j)=>r.reduce((s,x,i)=>s+x*B[i][j],0)))
const table=(cell,cap)=>'<table><caption>'+cap+'</caption><thead><tr><th>From / to</th>'+[1,2,3,4].map(j=>'<th>'+j+'</th>').join('')+'</tr></thead><tbody>'+[0,1,2,3].map(i=>'<tr><th>'+(i+1)+'</th>'+[0,1,2,3].map(j=>'<td>'+cell(i,j)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
function drawMat(focus){
 $('#gtMat').innerHTML=table((i,j)=>'<button type="button" class="secondary" style="min-width:44px'+(M[i][j]?';border-color:var(--red);color:var(--red);font-weight:700':'')+'" aria-pressed="'+Boolean(M[i][j])+'" aria-label="Arrow from '+(i+1)+' to '+(j+1)+'">'+M[i][j]+'</button>','The matrix A')
 $$('#gtMat button').forEach((b,n)=>b.onclick=()=>{const i=Math.floor(n/N),j=n%N;M[i][j]=1-M[i][j];drawMat(n)})
 if(focus!==undefined){const b=$$('#gtMat button')[focus];if(b&&b.focus)b.focus()}
 let g=''
 for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(M[i][j]){const [x,y]=spotM[i],[u,v]=spotM[j]
  if(i===j){const s=x<310?-1:1,t=y<150?-1:1;g+='<path d="M'+(x+s*20)+' '+y+'C'+(x+s*85)+' '+(y-10)+' '+(x+s*75)+' '+(y+t*50)+' '+(x+s*8)+' '+(y+t*22)+'" fill="none" stroke="var(--red)" stroke-width="3"/>';continue}
  const d=Math.hypot(u-x,v-y),a=(u-x)/d,b=(v-y)/d,o=M[j][i]?8:0;g+=svgArrow(x+a*22-b*o,y+b*22+a*o,u-a*22-b*o,v-b*22+a*o,'muted',3)}
 $('#gtMatPlot').innerHTML=g+spotM.map(([x,y],i)=>dot(x,y,i+1)).join('')
 let P=M;for(let i=1;i<k;i++)P=times(P,M)
 let most=0,p=0,q=0;P.forEach((r,i)=>r.forEach((x,j)=>{if(x>most){most=x;p=i;q=j}}))
 let Z=M;for(let i=1;i<N;i++)Z=times(Z,M)
 const acyclic=Z.every(r=>r.every(x=>!x)),sym=M.every((r,i)=>r.every((x,j)=>x===M[j][i]))
 $('#gtPower').innerHTML=table((i,j)=>commas(P[i][j]),k===1?'Walks with 1 step, the matrix itself':'Walks with '+k+' steps, the power A'+'⁰¹²³⁴⁵⁶'[k])
 $('#gtMatRead').innerHTML='<b>'+(most?'There '+(most===1?'is 1 walk':'are '+commas(most)+' walks')+' with '+k+(k===1?' step':' steps')+' from '+(p+1)+' to '+(q+1)+'.':'There is no walk with '+k+(k===1?' step.':' steps.'))+'</b> '+(sym?'The matrix is symmetric, so every arrow has a partner and the graph can be read as undirected.':acyclic?'The digraph is acyclic. No walk has more than 3 steps.':'The digraph has a directed cycle.')
}
bank('#gtMatKind',['A ring with a shortcut','Symmetric','Acyclic'],i=>{M=start[i].map(r=>r.slice());drawMat()},0)
sliders('#gtSteps',[['Number of steps',1,6,1,1]],n=>{k=n;drawMat()})
})();
