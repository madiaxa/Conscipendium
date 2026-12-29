'use strict';
;(function(){
const spot=(x,y,s,c='ink',r=18)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--node)" stroke="var(--'+c+')" stroke-width="3"/>'+(s===''?'':svgTag(x,y+6,s,'ink','middle'))
const far=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
// Delaunay triangulation by the empty circle, tree by growing from one town
function towns(n,seed){
 let s=seed*7919+13;const next=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648},out=[]
 for(let tries=0;out.length<n&&tries<9000;tries++){const p=[25+570*next(),25+310*next()];if(out.every(q=>far(p,q)>32))out.push(p)}
 return out
}
function empty(P){
 const e=new Set()
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)for(let k=j+1;k<P.length;k++){
  const [ax,ay]=P[i],[bx,by]=P[j],[cx,cy]=P[k],d=2*(ax*(by-cy)+bx*(cy-ay)+cx*(ay-by));if(Math.abs(d)<1e-9)continue
  const a=ax*ax+ay*ay,b=bx*bx+by*by,c=cx*cx+cy*cy,o=[(a*(by-cy)+b*(cy-ay)+c*(ay-by))/d,(a*(cx-bx)+b*(ax-cx)+c*(bx-ax))/d],r=far(o,P[i])
  if(P.every((p,m)=>m===i||m===j||m===k||far(o,p)>r-1e-9)){e.add(i+'-'+j);e.add(j+'-'+k);e.add(i+'-'+k)}}
 return e
}
function cheapest(P){
 const inside=[0],out=[]
 while(inside.length<P.length){let best=[1e9]
  for(const i of inside)P.forEach((p,j)=>{if(!inside.includes(j)&&far(P[i],p)<best[0])best=[far(P[i],p),i,j]})
  inside.push(best[2]);out.push(Math.min(best[1],best[2])+'-'+Math.max(best[1],best[2]))}
 return out
}
sliders('#ggTree',[['Towns',4,40,1,12],['Another map',1,20,1,1]],(n,seed)=>{
 const P=towns(n,seed),D=empty(P),T=cheapest(P),line=(e,c,w)=>{const [i,j]=e.split('-');return svgSeg(...P[i],...P[j],c,w)}
 $('#ggTreePlot').innerHTML=[...D].map(e=>line(e,'muted',1)).join('')+T.map(e=>line(e,'red',5)).join('')+P.map(p=>spot(...p,'','ink',7)).join('')
 const off=T.filter(e=>!D.has(e)).length
 $('#ggTreeRead').innerHTML='<b>'+(off?off+' edges of the tree lie outside the triangulation.':'The tree uses only edges of the triangulation.')+'</b> There are '+n*(n-1)/2+' pairs of towns, '+D.size+' edges in the triangulation and '+T.length+' in the tree.'
})
// Two rhombi of unit triangles around A
sliders('#ggSpin',[['Turn the second rhombus (degrees)',0,60,.2,20]],deg=>{
 const u=170,A=[310,30],go=a=>[A[0]+u*Math.sin(a),A[1]+u*Math.cos(a)],t=deg*Math.PI/180
 const rhomb=(m,c,label)=>{const p=go(m-Math.PI/6),q=go(m+Math.PI/6),f=[p[0]+q[0]-A[0],p[1]+q[1]-A[1]];return {f,lines:[[A,p],[A,q],[p,q],[p,f],[q,f]].map(([a,b])=>svgSeg(...a,...b,c,3)).join(''),dots:spot(...p,'',c,8)+spot(...q,'',c,8)+spot(...f,label,'ink',16)}}
 const one=rhomb(-t/2,'neg','B'),two=rhomb(t/2,'red','C'),d=2*Math.sqrt(3)*Math.sin(t/2),hit=Math.abs(d-1)<.004
 $('#ggSpinPlot').innerHTML=one.lines+two.lines+(d>.02?svgSeg(...one.f,...two.f,'ink',hit?5:2,hit?'':'5 5'):'')+one.dots+(d>.2?two.dots:'')+spot(...A,'A','ink',16)
 $('#ggSpinRead').innerHTML='<b>At '+(Number.isInteger(deg)?deg:deg.toFixed(1))+'° the distance between B and C is '+d.toFixed(2)+'.</b> '+(hit?'They are now joined, and three colors are not enough. The exact angle is about 33.56°.':d<1?'They may keep the color of A.':'They are farther apart than 1 and may keep the color of A.')
})
// Equal disks around a hub
sliders('#ggDisk',[['Outer disks',1,8,1,4]],n=>{
 const r=58,c=Array.from({length:n},(_,i)=>[310+2*r*Math.sin(2*Math.PI*i/n),190-2*r*Math.cos(2*Math.PI*i/n)]),gap=4*r*Math.sin(Math.PI/n),meet=n>=6
 const ring=(p,k)=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+r+'" fill="var(--soft)" fill-opacity="0.5" stroke="var(--'+k+')" stroke-width="3"/>'
 $('#ggDiskPlot').innerHTML=ring([310,190],'ink')+c.map(p=>ring(p,'neg')).join('')+c.map((p,i)=>svgSeg(310,190,...p,'muted',3)+(meet?svgSeg(...p,...c[(i+1)%n],'red',3):'')).join('')+[[310,190],...c].map(p=>spot(...p,'','ink',7)).join('')
 $('#ggDiskRead').innerHTML='<b>'+n+(n===1?' disk':' disks')+': '+(n===1?'it touches only the hub.':n<6?'neighbors are apart.':n===6?'neighbors touch.':'neighbors overlap.')+'</b> '+(meet?'The outer disks are now joined to each other as well, so this is no star.':'The graph is a star with '+n+(n===1?' leaf.':' leaves.'))
})
// Lines of sight in a room with one movable corner
const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
function sees(P,i,j){
 const n=P.length;if(j===i+1||i===0&&j===n-1)return true
 const a=P[i],b=P[j]
 for(let k=0;k<n;k++){const l=(k+1)%n;if([i,j].includes(k)||[i,j].includes(l))continue
  if(turn(a,b,P[k])*turn(a,b,P[l])<=0&&turn(P[k],P[l],a)*turn(P[k],P[l],b)<=0)return false}
 const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let odd=false
 for(let k=0;k<n;k++){const p=P[k],q=P[(k+1)%n];if((p[1]>m[1])!==(q[1]>m[1])&&m[0]<p[0]+(m[1]-p[1])/(q[1]-p[1])*(q[0]-p[0]))odd=!odd}
 return odd
}
sliders('#ggView',[['Push corner C inward (%)',0,100,1,0]],p=>{
 const P=[[70,180],[175,335],[345,345-2.5*p],[545,325],[500,60],[190,35]],pairs=[]
 for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)pairs.push([i,j,sees(P,i,j)])
 const wall=(i,j)=>j===i+1||i===0&&j===5,lost=pairs.filter(x=>!x[2])
 $('#ggViewPlot').innerHTML='<path d="M'+P.map(q=>q.join(' ')).join('L')+'Z" fill="var(--soft)"/>'+pairs.filter(x=>x[2]&&!wall(x[0],x[1])).map(([i,j])=>svgSeg(...P[i],...P[j],'red',2)).join('')+'<path d="M'+P.map(q=>q.join(' ')).join('L')+'Z" fill="none" stroke="var(--ink)" stroke-width="5"/>'+P.map((q,i)=>spot(...q,'ABCDEF'[i],'ink',15)).join('')
 $('#ggViewRead').innerHTML=lost.length?'<b>'+(15-lost.length)+' lines of sight are left.</b> Pairs that lost each other: '+lost.map(([i,j])=>'ABCDEF'[i]+' and '+'ABCDEF'[j]).join(', ')+'.':'<b>Every corner sees every other: 15 lines of sight.</b> The graph is complete.'
})
// Flips in a hexagon
const goal=['1-4','2-4','4-6'],key=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b)
let D=['1-3','1-4','1-5'],moves=0
const joined=(a,b)=>D.includes(key(a,b))||Math.abs(a-b)===1||Math.abs(a-b)===5
function other(e){const [a,b]=e.split('-').map(Number),c=[1,2,3,4,5,6].filter(v=>v!==a&&v!==b&&joined(a,v)&&joined(b,v)),s=c.filter(v=>v>a&&v<b),t=c.filter(v=>v<a||v>b);return key(s[0],t[0])}
function hexagon(cx,cy,r,list,c){
 const p=v=>[cx+r*Math.sin((v-1)*Math.PI/3),cy-r*Math.cos((v-1)*Math.PI/3)]
 return '<path d="M'+[1,2,3,4,5,6].map(v=>p(v).map(x=>x.toFixed(1)).join(' ')).join('L')+'Z" fill="none" stroke="var(--ink)" stroke-width="3"/>'+list.map(e=>{const [a,b]=e.split('-');return svgSeg(...p(+a),...p(+b),c,4)}).join('')+[1,2,3,4,5,6].map(v=>spot(...p(v),v,'ink',15)).join('')
}
function drawFlip(note=''){
 $('#ggFlipPlot').innerHTML=svgTag(170,28,'Yours','ink','middle')+svgTag(465,28,'Goal','muted','middle')+hexagon(170,180,120,D,'red')+hexagon(465,180,95,goal,'neg')
 $('#ggFlipButtons').innerHTML=D.map(e=>'<button type="button">Flip '+e.replace('-','–')+'</button>').join('')
 $$('#ggFlipButtons button').forEach((b,i)=>b.onclick=()=>{const old=D[i],now=other(old);D=D.map(e=>e===old?now:e);moves++;drawFlip(old.replace('-','–')+' became '+now.replace('-','–')+'. ');const again=$$('#ggFlipButtons button')[i];if(again&&again.focus)again.focus()})
 const there=goal.every(e=>D.includes(e))
 $('#ggFlipRead').innerHTML=note+'<b>'+(there?'You reached the goal with '+moves+(moves===1?' flip.':' flips.'):moves?moves+(moves===1?' flip so far.':' flips so far.'):'All three diagonals end at corner 1.')+'</b>'
}
$('#ggFlipReset').onclick=()=>{D=['1-3','1-4','1-5'];moves=0;drawFlip()}
drawFlip()
})();
