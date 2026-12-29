'use strict';
;(function(){
const spot=(x,y,s,c='ink',r=18)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--node)" stroke="var(--'+c+')" stroke-width="3"/>'+(s===''?'':svgTag(x,y+6,s,'ink','middle'))
const count=(n,one,many)=>n+' '+(n===1?one:many)
// Rotation systems of three houses and three works
const names='ABC123'.split(''),at=[[130,60],[310,60],[490,60],[130,270],[310,270],[490,270]],flip=names.map(()=>false)
let shown=0
function walks(){
 const rot=names.map((_,v)=>{const nb=v<3?[3,4,5]:[0,1,2];return flip[v]?nb.reverse():nb}),seen=new Set(),out=[]
 rot.forEach((nb,u)=>nb.forEach(v=>{
  let a=u,b=v;const f=[]
  while(!seen.has(a+'-'+b)){seen.add(a+'-'+b);f.push([a,b]);const r=rot[b];[a,b]=[b,r[(r.indexOf(a)+1)%3]]}
  if(f.length)out.push(f)}))
 return out
}
function drawFace(all){
 const f=all[shown]
 let g=''
 for(let a=0;a<3;a++)for(let b=3;b<6;b++)g+=svgSeg(...at[a],...at[b],'line',3)
 f.forEach(([a,b])=>{const [x,y]=at[a],[u,v]=at[b],d=Math.hypot(u-x,v-y),p=(u-x)/d,q=(v-y)/d;g+=svgArrow(x+p*22-q*7,y+q*22+p*7,u-p*22-q*7,v-q*22+p*7,'red',4)})
 $('#gsRotPlot').innerHTML=g+at.map(([x,y],i)=>spot(x,y,names[i],flip[i]?'red':'ink')).join('')
 const n=all.length,reversed=names.filter((_,i)=>flip[i])
 $('#gsRotRead').innerHTML='<b>'+(reversed.length?'Reversed at '+reversed.join(', '):'All orders as listed')+': '+count(n,'face','faces')+', so 6 − 9 + '+n+' = '+(n-3?'−2':'0')+' and the genus is '+(n===3?1:2)+'.</b> The walk shown has '+f.length+' steps: '+f.map(e=>names[e[0]]).join(' ')+' and back to '+names[f[0][0]]+'.'
}
function drawRot(){
 const all=walks();shown=0
 $('#gsRotFace').className='bank'
 bank('#gsRotFace',all.map((f,i)=>'Face '+(i+1)+' · '+f.length+' steps'),i=>{shown=i;drawFace(all)},0)
}
$('#gsRotSwitch').innerHTML=names.map(s=>'<button type="button" aria-pressed="false" aria-label="Reverse the order at '+s+'">'+s+'</button>').join('')
$$('#gsRotSwitch button').forEach((b,i)=>b.onclick=()=>{flip[i]=!flip[i];b.setAttribute('aria-pressed',String(flip[i]));drawRot()})
drawRot()
// Brick factory: kilns on one axis and yards on the other
sliders('#gsZar',[['Kilns',1,8,1,3],['Yards',1,8,1,3]],(m,n)=>{
 const split=(k,step)=>Array.from({length:k},(_,i)=>i<Math.floor(k/2)?-(Math.floor(k/2)-i)*step:(i-Math.floor(k/2)+1)*step)
 const kiln=split(m,64).map(x=>[310+x,210]),yard=split(n,45).map(y=>[310,210+y]),hits=[]
 for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)for(let k=0;k<n;k++)for(let l=0;l<n;l++)if(k!==l){
  const a=kiln[i],b=yard[k],c=kiln[j],d=yard[l],det=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]);if(Math.abs(det)<1e-9)continue
  const s=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/det,t=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/det
  if(s>1e-9&&s<1-1e-9&&t>1e-9&&t<1-1e-9)hits.push([a[0]+s*(b[0]-a[0]),a[1]+s*(b[1]-a[1])])}
 $('#gsZarPlot').innerHTML=svgSeg(30,210,590,210,'line',1)+svgSeg(310,15,310,405,'line',1)+kiln.map(a=>yard.map(b=>svgSeg(...a,...b,'muted',2)).join('')).join('')+hits.map(([x,y])=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="4" fill="var(--red)"/>').join('')+kiln.map(p=>spot(...p,'','ink',10)).join('')+yard.map(([x,y])=>'<rect x="'+(x-9)+'" y="'+(y-9)+'" width="18" height="18" fill="var(--node)" stroke="var(--neg)" stroke-width="3"/>').join('')
 const proved=Math.min(m,n)<=6
 $('#gsZarRead').innerHTML='<b>'+count(m,'kiln','kilns')+' and '+count(n,'yard','yards')+': '+count(m*n,'track','tracks')+' and '+count(hits.length,'crossing','crossings')+'.</b> '+(hits.length?(proved?'This is proved to be the fewest.':'Few cases with both numbers above 6 are proved.'):'This graph is planar.')
})
// Pages of a complete graph, from the zigzag paths of a polygon
sliders('#gsBook',[['Vertices',4,12,1,8],['Page',1,6,1,1]],(n,want)=>{
 const N=n+n%2,pages=N/2,p=Math.min(want,pages),X=i=>50+520*i/(n-1),arcs=[]
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  const side=j===i+1||(i===0&&j===n-1),k=Math.floor((i+j)%N/2)+1
  if(side?p===1:k===p)arcs.push([i,j])}
 const arc=([i,j])=>{const r=(X(j)-X(i))/2,h=225*(j-i)/(n-1);return '<path d="M'+X(i).toFixed(1)+' 250A'+r.toFixed(1)+' '+h.toFixed(1)+' 0 0 1 '+X(j).toFixed(1)+' 250" fill="none" stroke="var(--red)" stroke-width="3"/>'}
 $('#gsBookPlot').innerHTML=svgSeg(30,250,590,250,'line',2)+arcs.map(arc).join('')+Array.from({length:n},(_,i)=>spot(X(i),250,'','ink',9)+svgTag(X(i),284,i+1,'ink','middle')).join('')
 $('#gsBookRead').innerHTML='<b>'+n+' vertices need '+pages+' pages.</b> Page '+p+' of '+pages+' holds '+count(arcs.length,'edge','edges')+' and no crossing.'+(want>pages?' There is no page '+want+'.':'')
})
// Graphs unfolded from a dumbbell
const gcd=(a,b)=>b?gcd(b,a%b):a,mod=(a,n)=>(a%n+n)%n
const known={'4-1':'the graph of a cube','5-2':'the Petersen graph','5-3':'the Petersen graph','6-1':'a prism','3-1':'a prism with triangles','10-2':'the graph of the dodecahedron','8-3':'the Möbius–Kantor graph','10-3':'the Desargues graph','12-5':'the Nauru graph'}
sliders('#gsVolt',[['Copies',3,12,1,5],['Voltage of the inner loop',1,6,1,2]],(n,k)=>{
 const P=(i,r)=>[310+r*Math.sin(2*Math.PI*i/n),200-r*Math.cos(2*Math.PI*i/n)],s=mod(k,n),d=gcd(n,s)
 let g=''
 for(let i=0;i<n;i++){g+=svgSeg(...P(i,170),...P(i+1,170),'neg',3)+svgSeg(...P(i,170),...P(i,95),'muted',3)
  if(s)g+=svgSeg(...P(i,95),...P(i+s,95),'red',3)
  else{const [x,y]=P(i,78);g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="14" fill="none" stroke="var(--red)" stroke-width="3"/>'}}
 for(let i=0;i<n;i++)g+=spot(...P(i,170),'','ink',9)+spot(...P(i,95),'','red',9)
 $('#gsVoltPlot').innerHTML=g
 const name=known[n+'-'+s]||known[n+'-'+(n-s)]
 $('#gsVoltRead').innerHTML='<b>'+n+' copies, inner voltage '+k+': '+(!s?'every inner vertex has a loop.':2*s===n?'the inner edges are doubled, between '+n/2+' opposite pairs.':(d===1?'one inner ring of '+n:d+' inner rings of '+n/d)+' vertices.')+'</b> '+(name?'This is '+name+'.':'The graph has '+2*n+' vertices, all of degree 3.')
})
})();
