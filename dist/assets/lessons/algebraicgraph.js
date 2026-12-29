'use strict';
;(function(){
const node=(x,y,s,c='ink',r=15)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+(c==='red'?'node':'paper')+')" stroke="var(--'+c+')" stroke-width="'+(c==='red'?4:2.5)+'"/>'+(s===''?'':svgTag(x,y+5.5,s,'ink','middle'))
const circle=(n,cx,cy,r,turn=0)=>Array.from({length:n},(_,i)=>[cx+r*Math.sin(2*Math.PI*(i+turn)/n),cy-r*Math.cos(2*Math.PI*(i+turn)/n)])
const ringEdges=(n,step=1,from=0)=>Array.from({length:n},(_,i)=>[from+i,from+(i+step)%n])
const near=(n,e)=>{const a=Array.from({length:n},()=>[]);for(const [u,v] of e){a[u].push(v);a[v].push(u)}return a}
const ring=(n,cx,cy,r,turn)=>circle(n,cx,cy,r,turn),full=n=>{const e=[];for(let i=0;i<n;i++)for(let j=0;j<i;j++)e.push([j,i]);return e}
const wire=(e,at,c='muted',w=2.2)=>e.map(([a,b])=>svgSeg(...at[a],...at[b],c,w)).join('')
const two=x=>{const v=Math.abs(x)<.005?0:x;return Number.isInteger(+v.toFixed(2))?String(Math.round(v)).replace('-','−'):round(v,2)}
// Eigenvalues and eigenvectors of a symmetric matrix by Jacobi rotations, smallest first
function eigen(M){
 const n=M.length,a=M.map(r=>[...r]),v=M.map((_,i)=>M.map((_,j)=>+(i===j)))
 for(let s=0;s<60;s++){let off=0
  for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){if(Math.abs(a[p][q])<1e-12)continue;off=1
   const th=(a[q][q]-a[p][p])/(2*a[p][q]),t=(th<0?-1:1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),z=t*c
   for(let k=0;k<n;k++){const x=a[k][p],y=a[k][q];a[k][p]=c*x-z*y;a[k][q]=z*x+c*y}
   for(let k=0;k<n;k++){const x=a[p][k],y=a[q][k];a[p][k]=c*x-z*y;a[q][k]=z*x+c*y}
   for(let k=0;k<n;k++){const x=v[k][p],y=v[k][q];v[k][p]=c*x-z*y;v[k][q]=z*x+c*y}}
  if(!off)break}
 return a.map((r,i)=>[r[i],v.map(w=>w[i])]).sort((x,y)=>x[0]-y[0])}
const table=(n,e)=>{const M=Array.from({length:n},()=>Array(n).fill(0));for(const [a,b] of e)M[a][b]=M[b][a]=1;return M}
const cubeE=[];for(let i=0;i<8;i++)for(const b of [1,2,4])if(!(i&b))cubeE.push([i,i|b])
const cubeAt=(cx,cy,s)=>Array.from({length:8},(_,i)=>[cx+s*((i&1?1:-1)+(i&4?.75:0)-.37),cy+s*((i&2?1:-1)-(i&4?.62:0)+.31)])
const peterE=[...ringEdges(5),...ringEdges(5).map(([a])=>[a,a+5]),...ringEdges(5,2,5)]
// Spectra
const shapes=[
 {name:'Hexagon',n:6,e:ringEdges(6),at:ring(6,200,82,68),d:3},
 {name:'Path',n:6,e:ringEdges(6).slice(0,5),at:Array.from({length:6},(_,i)=>[75+50*i,82+(i%2?24:-24)]),d:5},
 {name:'Complete graph K₆',n:6,e:full(6),at:ring(6,200,82,68),d:1},
 {name:'K₃,₃',n:6,e:[0,1,2].flatMap(a=>[3,4,5].map(b=>[a,b])),at:[0,1,2,0,1,2].map((x,i)=>[120+80*x,i<3?30:135]),d:2},
 {name:'Cube',n:8,e:cubeE,at:cubeAt(200,82,46),d:3},
 {name:'Petersen graph',n:10,e:peterE,at:[...ring(5,200,86,74),...ring(5,200,86,37)],d:2}]
bank('#agSpecPick',shapes.map(s=>s.name),i=>{
 const g=shapes[i],w=eigen(table(g.n,g.e)).map(x=>x[0]),kinds=[];for(const x of w){const k=kinds[kinds.length-1];if(k&&Math.abs(k[0]-x)<1e-6)k[1]++;else kinds.push([x,1])}
 const X=x=>152+42*x;let s=wire(g.e,g.at)+g.at.map(p=>node(...p,'','ink',8)).join('')
 for(let x=-3;x<=5;x++)s+=svgSeg(X(x),250,X(x),257,'muted',2)+svgTag(X(x),277,x<0?'−'+-x:x,'muted','middle')
 s+=svgSeg(18,250,382,250,'ink',2);for(const [x,m] of kinds)for(let k=0;k<m;k++)s+='<circle cx="'+X(x).toFixed(1)+'" cy="'+(240-14*k)+'" r="6" fill="var(--red)"/>'
 $('#agSpecPlot').innerHTML=s
 const sym=kinds.every(([x,m])=>kinds.some(([y,k])=>Math.abs(x+y)<1e-6&&k===m))
 $('#agSpecRead').innerHTML='<b>'+kinds.reverse().map(([x,m])=>two(x)+(m>1?' ('+m+' times)':'')).join(', ')+'.</b> There are '+kinds.length+' different eigenvalues, and the largest distance is '+g.d+'. The spectrum is '+(sym?'':'not ')+'symmetric around 0.'
})
// Two villages
sliders('#agTown',[['Houses in each village',3,6,1,5],['Roads between them',1,6,1,1]],(n,b)=>{
 const r=Math.min(n,b),e=[...full(n),...full(n).map(([x,y])=>[x+n,y+n])];for(let i=0;i<r;i++)e.push([i,i+n])
 const L=table(2*n,e).map((w,i)=>w.map((x,j)=>i===j?w.reduce((s,y)=>s+y,0):-x)),ev=eigen(L),m=ev[1][0],v=ev[1][1],s=v[0]<0?-1:1
 const side=[...ring(n,95,145,66,.25)],o=side.map((p,i)=>[p,i]).sort((x,y)=>y[0][0]-x[0][0]||x[0][1]-y[0][1]).map(x=>x[0]),at=[...o,...o.map(([x,y])=>[400-x,y])]
 $('#agTownPlot').innerHTML=wire(e.slice(0,-r),at,'line',2)+wire(e.slice(-r),at,'ink',3)+at.map(([x,y],i)=>node(x,y,s*v[i]>1e-6?'+':s*v[i]<-1e-6?'−':'0','ink',14)).join('')+svgTag(95,265,'village 1','muted','middle')+svgTag(305,265,'village 2','muted','middle')
 $('#agTownRead').innerHTML='<b>μ₂ = '+m.toFixed(2)+' with '+r+' road'+(r>1?'s':'')+'.</b> '+(b>n?'There are only '+n+' houses on each side, and each has one road at most. ':'')+'A difference of opinion between the villages shrinks to 1% in '+(Math.log(100)/m).toFixed(1)+' units of time.'
})
// Symmetries
function symmetries(n,e){
 const a=near(n,e),has=table(n,e),out=[],m=Array(n).fill(-1),used=Array(n).fill(false)
 const order=[0];while(order.length<n)order.push([...Array(n).keys()].find(v=>!order.includes(v)&&a[v].some(w=>order.includes(w))))
 const go=k=>{if(k===n){out.push([...m]);return}const v=order[k];for(let w=0;w<n;w++)if(!used[w]&&a[w].length===a[v].length&&order.slice(0,k).every(u=>has[u][v]===has[m[u]][w])){m[v]=w;used[w]=true;go(k+1);used[w]=false}m[v]=-1}
 go(0);return out}
const classes=(S,X,f)=>{const seen=new Set();let k=0;for(const x of X)if(!seen.has(f(x,i=>i))){k++;for(const s of S)seen.add(f(x,i=>s[i]))}return k}
const frE=[[0,1],[0,6],[0,7],[1,2],[1,7],[2,3],[2,8],[3,4],[3,9],[4,5],[4,9],[5,6],[5,10],[6,10],[7,11],[8,9],[8,11],[10,11]]
const forms=[
 {name:'Prism',n:6,e:[[0,1],[1,2],[0,2],[3,4],[4,5],[3,5],[0,3],[1,4],[2,5]],at:[...ring(3,200,175,135),...ring(3,200,175,55)]},
 {name:'K₂,₃',n:5,e:[[0,2],[0,3],[0,4],[1,2],[1,3],[1,4]],at:[[140,70],[260,70],[90,230],[200,230],[310,230]]},
 {name:'Cube',n:8,e:cubeE,at:cubeAt(200,150,82)},
 {name:'Petersen graph',n:10,e:peterE,at:[...ring(5,200,155,130),...ring(5,200,155,66)]},
 {name:'Frucht graph',n:12,e:frE,at:[...ring(7,200,150,130),...[[0,1],[2,3],[3,4],[5,6],[0,3]].map(()=>[0,0])]}]
{const o=forms[4].at;o[7]=[222,72];o[8]=[270,190];o[9]=[222,232];o[10]=[118,150];o[11]=[196,140]}
let form=forms[0],turn=2
const all=new Map()
function drawAut(){
 const g=form;if(!all.has(g))all.set(g,symmetries(g.n,g.e))
 const S=all.get(g),shown=Math.min(12,S.length),k=Math.min(turn,shown),step=S.length/shown,id=S.findIndex(s=>s.every((x,i)=>x===i)),list=[S[id],...S.filter((_,i)=>i!==id)],s=list[Math.floor((k-1)*step)]
 $('#agAutPlot').innerHTML=wire(g.e,g.at)+g.at.map((p,i)=>node(...p,'ABCDEFGHIJKL'[s[i]],s[i]===i?'ink':'red',15)).join('')
 const V=classes(S,[...Array(g.n).keys()],(x,f)=>f(x)),E=classes(S,g.e,(x,f)=>[f(x[0]),f(x[1])].sort((a,b)=>a-b).join()),D=classes(S,g.e.flatMap(([a,b])=>[[a,b],[b,a]]),(x,f)=>f(x[0])+','+f(x[1]))
 const say=(n,one,many)=>n===1?'All '+many+' are alike. ':'There are '+n+' kinds of '+many+'. '
 $('#agAutRead').innerHTML='<b>'+(S.length===1?'The identity is the only symmetry.':S.length+' symmetries, and this is '+(k===1?'the identity':'one of them')+'.')+'</b> '+say(V,'vertex','vertices')+say(E,'edge','edges')+(D===1?'Each edge can also be turned around, so the graph is symmetric.':'The graph is not symmetric in the sense above.')
}
sliders('#agAut',[['Symmetry',1,12,1,2]],t=>{turn=t;drawAut()})
bank('#agAutPick',forms.map(f=>f.name),i=>{form=forms[i];drawAut()})
// Cayley graphs of a circle
const gcd=(a,b)=>b?gcd(b,a%b):a
sliders('#agCay',[['Points n',5,16,1,12],['Step a',1,8,1,1],['Step b',1,8,1,3]],(n,a,b)=>{
 const S=[...new Set([a,-a,b,-b].map(x=>(x%n+n)%n))].filter(x=>x),at=ring(n,200,92,80),e=[];for(let i=0;i<n;i++)for(const s of S)if(i<(i+s)%n)e.push([i,(i+s)%n])
 const w=Array.from({length:n},(_,r)=>S.reduce((t,s)=>t+Math.cos(2*Math.PI*r*s/n),0)),g=gcd(n,gcd(a,b)),W=320/n
 $('#agCayPlot').innerHTML=wire(e,at,'muted',1.8)+at.map(p=>node(...p,'','ink',7)).join('')+w.map((x,r)=>'<rect x="'+(50+W*r+2).toFixed(1)+'" y="'+(x>0?245-11*x:245).toFixed(1)+'" width="'+(W-4).toFixed(1)+'" height="'+(11*Math.abs(x)).toFixed(1)+'" fill="var(--'+(x>S.length-1e-6?'red':'node')+')" stroke="var(--red)"/>').join('')+svgSeg(46,245,374,245,'ink',2)+svgTag(40,205,S.length,'muted','end')+svgTag(40,251,'0','muted','end')
 $('#agCayRead').innerHTML='<b>'+(g===1?'The graph is connected.':'The graph has '+g+' pieces.')+'</b> '+(S.length?'Every point has degree '+S.length+', and the eigenvalue '+S.length+' occurs '+(g===1?'once':g+' times')+'. The smallest eigenvalue is '+two(Math.min(...w))+'.':'No step leaves its point.')
})
// Tutte polynomial
const small=[{name:'Triangle',n:3,e:ringEdges(3)},{name:'Square',n:4,e:ringEdges(4)},{name:'K₄',n:4,e:full(4)},{name:'Square with a diagonal',n:4,e:[...ringEdges(4),[0,2]]}]
const pow=(a,k)=>k?a**k:1
function tutte({n,e},x,y){let t=0
 for(let m=0;m<1<<e.length;m++){const p=[...Array(n).keys()],f=i=>p[i]===i?i:f(p[i]);let c=n,k=0;e.forEach(([a,b],i)=>{if(m>>i&1){k++;a=f(a);b=f(b);if(a!==b){p[a]=b;c--}}});t+=pow(x-1,c-1)*pow(y-1,c+k-n)}
 return t}
const num=x=>String(x).replace('-','−')
const sense=(g,x,y,t)=>{const n=g.n,m=g.e.length,k=x+','+y
 if(k==='1,1')return 'This is the number of spanning trees.'
 if(k==='2,1')return 'This is the number of sets of edges without a cycle.'
 if(k==='1,2')return 'This is the number of sets of edges that connect all vertices.'
 if(k==='2,2')return 'This is the number of all sets of edges, 2 to the power '+m+'.'
 if(k==='2,0')return 'This is the number of ways to direct the edges without a directed cycle.'
 if(k==='1,0')return 'This counts the directions of the edges without a directed cycle and with one given vertex as the only source.'
 if(k==='0,2')return 'This is the number of ways to direct the edges so that every vertex can reach every other.'
 if(k==='0,1')return 'This place has no name in the lesson.'
 if(y===0&&x<1){const q=1-x;return 'Times '+num((-1)**(n-1)*q)+' this is '+Math.abs(q*t)+', the number of proper colorings with '+q+(q===1?' color.':' colors.')}
 if(x===0&&y<1){const q=1-y;return 'Apart from the sign this is '+Math.abs(t)+', the number of nowhere-zero flows modulo '+q+'.'}
 return 'This place has no name in the lesson.'}
let sg=small[2],px=1,py=1
function drawTut(){
 const at=ring(sg.n,75,135,52,sg.n===4?.5:0),t=tutte(sg,px,py),X=x=>272+30*x,Y=y=>135-30*y;let s=wire(sg.e,at,'ink',2.5)+at.map(p=>node(...p,'','ink',8)).join('')
 s+=svgSeg(X(-3.4),Y(0),X(3.4),Y(0),'line',2)+svgSeg(X(0),Y(-3.4),X(0),Y(3.4),'line',2)+svgTag(X(3.6)+4,Y(0)+5,'x','muted')+svgTag(X(0),Y(3.6)-2,'y','muted','middle')
 for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){const named=!/no name/.test(sense(sg,x,y,1)),on=x===px&&y===py;s+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="'+(on?10:named?6:2.5)+'" fill="var(--'+(on?'red':named?'node':'muted')+')" stroke="var(--'+(on||named?'red':'muted')+')"/>'}
 $('#agTutPlot').innerHTML=s+svgTag(200,285,'T('+num(px)+', '+num(py)+') = '+num(t),'ink','middle')
 $('#agTutRead').innerHTML='<b>T('+num(px)+', '+num(py)+') = '+num(t)+'.</b> '+sense(sg,px,py,t)
}
bank('#agTutPick',small.map(s=>s.name),i=>{sg=small[i];drawTut()},2)
sliders('#agTut',[['x',-3,3,1,1],['y',-3,3,1,1]],(x,y)=>{px=x;py=y;drawTut()})
})();
