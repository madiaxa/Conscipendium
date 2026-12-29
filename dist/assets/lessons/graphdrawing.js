'use strict';
;(function(){
const spot=(x,y,s,c='ink',r=18)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--node)" stroke="var(--'+c+')" stroke-width="3"/>'+(s===''?'':svgTag(x,y+6,s,'ink','middle'))
const neat=v=>Number.isInteger(+v.toFixed(1))?String(Math.round(v)):round(v,1)
const count=(n,one,many)=>n+' '+(n===1?one:many)
function meets([a,b],[c,d]){
 const det=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]);if(Math.abs(det)<1e-9)return null
 const s=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/det,t=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/det
 return s>1e-6&&s<1-1e-6&&t>1e-6&&t<1-1e-6?[a[0]+s*(b[0]-a[0]),a[1]+s*(b[1]-a[1])]:null
}
// Three drawings of the cube graph. Vertices are 0 to 7 in binary, edges change one digit.
const cube=[];for(let i=0;i<8;i++)for(const b of [1,2,4])if(!(i&b))cube.push([i,i|b])
const gray=[0,1,3,2,6,7,5,4]
const plans=[i=>{const r=i&4?50:145;return [310+(i&1?r:-r),170+(i&2?r:-r)]},i=>[(i&1?390:180)+(i&4?70:0),(i&2?310:100)-(i&4?70:0)],i=>{const a=(gray.indexOf(i)+.5)*Math.PI/4;return [310+145*Math.sin(a),170-145*Math.cos(a)]}]
const said=['The two squares in one another have ','The view from the side has ','The ring has ']
bank('#gdCube',['Square in a square','View from the side','Ring'],k=>{
 const P=[...Array(8).keys()].map(plans[k]),hits=[]
 cube.forEach(([a,b],i)=>cube.slice(i+1).forEach(([c,d])=>{const h=[a,b].some(v=>v===c||v===d)?null:meets([P[a],P[b]],[P[c],P[d]]);if(h)hits.push(h)}))
 let least=360;const L=cube.map(([a,b])=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1])),dirs=new Set(cube.map(([a,b])=>Math.round(((Math.atan2(P[b][1]-P[a][1],P[b][0]-P[a][0])*180/Math.PI+360)%180)*10)%1800))
 P.forEach((p,v)=>{const t=cube.filter(e=>e.includes(v)).map(([a,b])=>{const q=P[a===v?b:a];return Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI}).sort((a,b)=>a-b);t.forEach((x,i)=>{least=Math.min(least,i?x-t[i-1]:x+360-t[t.length-1])})})
 $('#gdCubePlot').innerHTML=cube.map(([a,b])=>svgSeg(...P[a],...P[b],'ink',3)).join('')+hits.map(([x,y])=>spot(x,y,'','red',8)).join('')+P.map(p=>spot(...p,'','ink',11)).join('')
 $('#gdCubeRead').innerHTML='<b>'+said[k]+(hits.length?count(hits.length,'crossing','crossings'):'no crossings')+'.</b> The smallest angle is '+Math.round(least)+'°, the longest edge is '+round(Math.max(...L)/Math.min(...L),1)+' times the shortest, and there are '+dirs.size+' slopes.'
},0)
// Springs and repulsion after Fruchterman and Reingold
const pairs=(n,f)=>{const e=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(f(i,j))e.push([i,j]);return e}
const nets=[
 {name:'Ring',n:12,e:pairs(12,(i,j)=>j-i===1||j-i===11)},
 {name:'Grid',n:16,e:pairs(16,(i,j)=>j-i===4||j-i===1&&j%4)},
 {name:'Tree',n:15,e:pairs(15,(i,j)=>Math.floor((j-1)/2)===i)},
 {name:'Two groups',n:12,e:pairs(12,(i,j)=>i<6&&j<6||i>5&&j>5||i===5&&j===6)}]
const S=300
function settle(net,rounds,seed){
 let s=seed*7919+13;const next=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648}
 const P=Array.from({length:net.n},()=>[560*next(),340*next()]),k=68
 for(let t=0;t<rounds;t++){
  const F=P.map(()=>[0,0]),push=(i,j,f)=>{const x=P[i][0]-P[j][0],y=P[i][1]-P[j][1],d=Math.max(.01,Math.hypot(x,y)),m=f(d)/d;F[i][0]+=x*m;F[i][1]+=y*m;F[j][0]-=x*m;F[j][1]-=y*m}
  for(let i=0;i<net.n;i++)for(let j=i+1;j<net.n;j++)push(i,j,d=>k*k/d)
  net.e.forEach(([i,j])=>push(i,j,d=>-d*d/k))
  const hot=40*(1-t/S)+.5
  P.forEach((p,i)=>{const d=Math.max(.01,Math.hypot(...F[i])),m=Math.min(d,hot)/d;p[0]+=F[i][0]*m;p[1]+=F[i][1]*m})
 }
 const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),z=Math.min(560/(x1-x0),350/(y1-y0),1.6)
 return P.map(([x,y])=>[310+(x-(x0+x1)/2)*z,200+(y-(y0+y1)/2)*z])
}
let net=0,rounds=0,seed=1
function drawForce(){
 const g=nets[net],P=settle(g,rounds,seed),L=g.e.map(([a,b])=>[P[a],P[b]]);let n=0
 L.forEach((a,i)=>L.slice(i+1).forEach((b,j)=>{if(!g.e[i].some(v=>g.e[i+1+j].includes(v))&&meets(a,b))n++}))
 const len=L.map(([a,b])=>Math.hypot(a[0]-b[0],a[1]-b[1]))
 $('#gdForcePlot').innerHTML=L.map(([a,b])=>svgSeg(...a,...b,'muted',3)).join('')+P.map((p,i)=>spot(...p,'',net===3&&i>5?'red':'neg',9)).join('')
 $('#gdForceRead').innerHTML='<b>Round '+rounds+(rounds?': '+(n?count(n,'crossing','crossings'):'no crossings'):': a random tangle with '+count(n,'crossing','crossings'))+'.</b> The longest edge is '+round(Math.max(...len)/Math.min(...len),1)+' times the shortest.'
}
bank('#gdGraph',nets.map(g=>g.name),i=>{net=i;drawForce()},1)
sliders('#gdForce',[['Rounds',0,S,5,0],['Another start',1,12,1,1]],(r,s)=>{rounds=r;seed=s;drawForce()})
// Trees: a column for each vertex, or subtrees pushed together
const grow=h=>h<1?null:{l:grow(h-1),r:grow(h-2)}
const list=(t,d=0,out=[])=>{if(t){t.d=d;list(t.l,d+1,out);out.push(t);list(t.r,d+1,out)}return out}
function tidy(t){
 // returns the leftmost and rightmost offsets on each level, relative to t
 const L=t.l&&tidy(t.l),R=t.r&&tidy(t.r)
 let gap=2;if(L&&R)for(let i=0;i<Math.min(L.length,R.length);i++)gap=Math.max(gap,L[i][1]-R[i][0]+2)
 if(gap%2)gap++
 t.dl=L?(R?-gap/2:-1):0;t.dr=R?(L?gap/2:1):0
 const out=[[0,0]]
 for(let i=0;i<Math.max(L?L.length:0,R?R.length:0);i++){const c=[];if(L&&L[i])c.push(L[i][0]+t.dl,L[i][1]+t.dl);if(R&&R[i])c.push(R[i][0]+t.dr,R[i][1]+t.dr);out.push([Math.min(...c),Math.max(...c)])}
 return out
}
const place=(t,x)=>{t.x=x;if(t.l)place(t.l,x+t.dl);if(t.r)place(t.r,x+t.dr)}
let rule=0,high=5
function drawTree(){
 const t=grow(high),all=list(t),width=(tidy(t),place(t,0),(Math.max(...all.map(v=>v.x))-Math.min(...all.map(v=>v.x)))/2)
 if(!rule)all.forEach((v,i)=>v.x=2*i)
 const lo=Math.min(...all.map(v=>v.x)),hi=Math.max(...all.map(v=>v.x)),step=Math.min(27,560/Math.max(1,hi-lo)),X=v=>310+(v.x-(lo+hi)/2)*step,Y=v=>28+v.d*46,r=Math.max(4,Math.min(11,step*.8))
 $('#gdTreePlot').innerHTML=all.map(v=>[v.l,v.r].filter(Boolean).map(c=>svgSeg(X(v),Y(v),X(c),Y(c),'muted',2)).join('')).join('')+all.map(v=>spot(X(v),Y(v),'','ink',r)).join('')
 const n=all.length,own=n-1
 $('#gdTreeRead').innerHTML='<b>'+(rule?'Pushed together':'Own columns')+': '+n+' vertices are '+neat(rule?width:own)+' steps wide.</b> The other rule needs '+neat(rule?own:width)+'.'
}
bank('#gdTreeRule',['Own columns','Push together'],i=>{rule=i;drawTree()},0)
sliders('#gdTree',[['Levels',2,7,1,5]],h=>{high=h;drawTree()})
// Two rows
const links={A:[0,3],B:[1,4],C:[0,2],D:[2,5],E:[1,3,5]},mixed=['E','D','B','A','C']
let row=[...mixed],best=99
const tangle=r=>{let n=0;for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++)for(const a of links[r[i]])for(const b of links[r[j]])if(a>b)n++;return n}
const orders=a=>a.length<2?[a]:a.flatMap((x,i)=>orders([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]))
const least=Math.min(...orders([...mixed]).map(tangle))
function drawRows(note=''){
 const X=i=>60+100*i,U=i=>110+100*i
 $('#gdLayerPlot').innerHTML=row.map((v,i)=>links[v].map(u=>svgSeg(X(u),60,U(i),265,'muted',3)).join('')).join('')+[0,1,2,3,4,5].map(i=>spot(X(i),60,i+1,'neg')).join('')+row.map((v,i)=>spot(U(i),265,v,'red')).join('')
 const n=tangle(row)
 $('#gdLayerRead').innerHTML='<b>Order '+row.join(' ')+': '+count(n,'crossing','crossings')+'.</b> '+note+(n===least?'No order has fewer.':'')
}
$('#gdSwap').innerHTML=[1,2,3,4].map(i=>'<button type="button" aria-label="Swap places '+i+' and '+(i+1)+'">'+i+' ↔ '+(i+1)+'</button>').join('')
$$('#gdSwap button').forEach((b,i)=>b.onclick=()=>{[row[i],row[i+1]]=[row[i+1],row[i]];drawRows()})
const mean=v=>links[v].reduce((a,b)=>a+b+1,0)/links[v].length
$('#gdMean').onclick=()=>{row=[...row].sort((a,b)=>mean(a)-mean(b));drawRows('The averages are '+row.map(v=>v+' '+round(mean(v),1)).join(', ')+'. ')}
$('#gdMix').onclick=()=>{row=[...mixed];drawRows()}
drawRows()
})();
