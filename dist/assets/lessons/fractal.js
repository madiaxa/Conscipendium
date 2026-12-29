'use strict';
;(()=>{
const masks=[[0,1,2,3,5,6,7,8],[0,2,4,6,8],[0,2,6,8],[0,1,2],[0,1,2,4,7],[4]]
let level=3,kept=new Set(masks[0])
const buttons=Array.from({length:9},(_,i)=>'<button aria-label="Cell '+(i+1)+'" type="button"></button>')
$('#mask').innerHTML=buttons.join('')
function paint(){
 const m=kept.size,n=3**level,size=432/n
 $$('#mask button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(kept.has(i)));b.textContent=kept.has(i)?'Keep':'Omit'})
 let path=''
 function branch(x,y,depth){
  if(!depth){path+='M'+x+' '+y+'h1v1h-1Z';return}
  kept.forEach(i=>branch(3*x+i%3,3*y+Math.floor(i/3),depth-1))
 }
 branch(0,0,level)
 $('#pattern').innerHTML='<rect width="432" height="432" fill="var(--soft)"/><path fill="var(--red)" transform="scale('+size+')" d="'+path+'"/>'
 $('#patternData').textContent=m?'Stage '+level+' · '+(m**level).toLocaleString('en-US')+' squares · Side 1/'+n+' · Area '+round((m/9)**level,6)+' · Limit dimension '+round(Math.log(m)/Math.log(3),5):'Empty pattern. Select at least one cell for the similarity equation.'
}
$$('#mask button').forEach((b,i)=>b.onclick=()=>{if(kept.has(i))kept.delete(i);else kept.add(i);$$('#patterns button').forEach(x=>x.setAttribute('aria-pressed','false'));paint()})
bank('#patterns',['Carpet','Cross','Dust','Line','Branch','Point'],i=>{kept=new Set(masks[i]);paint()})
sliders('#depth',[['Iterations',1,4,1,3]],d=>{level=d;paint()})
sliders('#dustRatio',[['Left ratio',.1,.5,.01,.33],['Right ratio',.1,.5,.01,.25]],(a,b)=>{
 let lo=0,hi=1
 for(let i=0;i<50;i++){const x=(lo+hi)/2;if(a**x+b**x>1)lo=x;else hi=x}
 let s=''
 function draw(l,r,d){
  s+='<rect x="'+(10+600*l)+'" y="'+(10+d*30)+'" width="'+600*(r-l)+'" height="10" fill="var(--'+(d%2?'neg':'red')+')"/>'
  if(d<5){draw(l,l+a*(r-l),d+1);draw(r-b*(r-l),r,d+1)}
 }
 draw(0,1,0)
 $('#dust').innerHTML=s
 $('#dustResult').textContent='D ≈ '+round(hi,6)+' · Left contribution '+round(a**hi,5)+' + right '+round(b**hi,5)+' = 1. Remaining length at stage 5 is '+round((a+b)**5,6)+'.'
})
let centers=false,depthForCount=4,gridForCount=4
function countCells(d,k,points){return 8**Math.min(k,d)*(points?1:9**Math.max(0,k-d))}
function showCounts(){
 const d=depthForCount,k=gridForCount
 const counts=Array.from({length:9},(_,j)=>countCells(d,j,centers))
 const local=Math.log(counts[k]/counts[k-1])/Math.log(3)
 const mean=Math.log(counts[k])/(k*Math.log(3))
 graph('#scaling',[['Measured',counts.map((v,i)=>[i,Math.log(v)]),'red'],['Limit',[[0,0],[8,8*Math.log(8)]],'neg']],[0,8,0,18],'Grid depth k','ln N')
 $('#boxResult').textContent=(centers?'Centers':'Solid tiles')+' · Grid 3^'+k+' per side · '+counts[k].toLocaleString('en-US')+' occupied cells · Last-step slope '+round(local,4)+' · Overall slope '+round(mean,4)+'.'
}
bank('#boxModel',['Solid tiles','Centers'],i=>{centers=!!i;showCounts()})
sliders('#boxParams',[['Construction depth',1,6,1,4],['Grid depth k',1,8,1,4]],(d,k)=>{
 depthForCount=d;gridForCount=k;showCounts()
})
function escapeTime(x,y,a,b,limit){
 for(let i=0;i<=limit;i++){
  if(x*x+y*y>4)return i
  let v=x*x-y*y+a;y=2*x*y+b;x=v
 }
 return -1
}
const canvas=$('#orbitMap'),ctx=canvas.getContext('2d')
let a=-.75,b=.12,it=55,mode=0
function render(){
 const n=360,img=ctx?.createImageData(n,n)
 if(img){
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=3.6*((i+.5)/n-.5)-(mode?0:.5),y=3.6*(.5-(j+.5)/n)
   const v=mode?escapeTime(x,y,a,b,it):escapeTime(0,0,x,y,it)
   const offset=(j*n+i)*4,c=v<0?0:1-Math.exp(-v/10)
   img.data[offset]=v<0?33:245-114*c
   img.data[offset+1]=v<0?42:241-198*c
   img.data[offset+2]=v<0?59:229-195*c
   img.data[offset+3]=255
  }
  ctx.putImageData(img,0,0)
  if(!mode){
   ctx.beginPath();ctx.arc((a+2.3)*100,(1.8-b)*100,5,0,2*Math.PI)
   ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#111';ctx.lineWidth=2;ctx.stroke()
  }
 }
 const v=escapeTime(0,0,a,b,it)
 $('#orbitResult').textContent=(mode?'Initial-value plane':'Parameter plane')+' · c = '+round(a,2)+(b<0?' − ':' + ')+round(Math.abs(b),2)+'i · Critical orbit '+(v<0?'has not escaped after '+it+' steps.':'exceeds radius 2 at step '+v+'.')
}
bank('#orbitMode',['Mandelbrot','Filled Julia'],i=>{mode=i;render()})
sliders('#orbitParams',[['Real part of c',-1.5,.5,.01,a],['Imaginary part',-1,1,.01,b],['Iteration cap',10,140,5,it]],(x,y,l)=>{a=x;b=y;it=l;render()})
// Shared pieces for the laboratories below.
const labRandom=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const bell=next=>Math.sqrt(-2*Math.log(1-next()))*Math.cos(2*Math.PI*next())
function slope(points){
 const n=points.length,mx=points.reduce((s,p)=>s+p[0],0)/n,my=points.reduce((s,p)=>s+p[1],0)/n
 return points.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0)/points.reduce((s,p)=>s+(p[0]-mx)**2,0)
}
const complex=(x,y,d=2)=>round(x,d)+(y<0?' − ':' + ')+round(Math.abs(y),d)+'i'
function paintCanvas(id,color){
 const box=$(id),pen=box.getContext('2d'),w=box.width,h=box.height,img=pen?.createImageData(w,h)
 if(!img)return pen
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=color(i,j,w,h),k=4*(j*w+i);img.data[k]=c[0];img.data[k+1]=c[1];img.data[k+2]=c[2];img.data[k+3]=255}
 pen.putImageData(img,0,0)
 return pen
}

askSeries('kind',[
 ['The Koch curve at every magnification','0','Each third of the curve is an exact copy of the whole. That is exact self-similarity.'],
 ['The small black islands inside the Mandelbrot set',1,'They resemble the whole set but carry extra filaments of their own, so the copies are approximate.'],
 ['A coastline seen from a plane and from a cliff',2,'No bay is a copy of another bay. The amount of wiggle at each scale is what repeats.'],
 ['A straight line',3,'Every part of a line is a copy of the whole, but magnification reveals nothing new. Self-similarity alone does not make a fractal.'],
 ['The path of a pollen grain pushed around by water molecules',2,'Two stretches of the path never match. Their statistics do, once distance and time are rescaled.']
].map(r=>[r[0],Number(r[1]),r[2]]),['Exact copies','Approximate copies','The same statistics','No new detail'],'Decide what a magnifying glass would show.')

// The Weierstrass function with a = 0.6 and b = 3.
const weierstrass=(x,terms)=>{let s=0;for(let k=0;k<terms;k++)s+=.6**k*Math.cos(3**k*Math.PI*x);return s}
sliders('#weiSet',[['Waves added',1,14,1,3],['Zoom steps',0,5,1,0]],(terms,zoom)=>{
 const half=1/3**zoom,pts=[]
 for(let i=0;i<=900;i++){const x=half*(i/450-1);pts.push([x,weierstrass(x,terms)])}
 const ys=pts.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),gap=(hi-lo)*.06
 plotChart('#weiPlot',[['Sum of waves',pts,'red']],[-half,half,lo-gap,hi+gap],'x','height')
 $('#weiRead').textContent=terms+' wave'+(terms>1?'s':'')+' · window '+(zoom?'1/'+3**zoom+' of the first':'at full width')+' · '+(terms>zoom+4?'still jagged at this magnification.':terms>zoom+1?'only a few bends are left at this magnification.':'smooth at this magnification. The next, finer wave has not been added.')
})

// Rewriting systems. Each has a start, rules, an angle, the largest useful number of rounds, copies and shrink factor.
const growers=[
 ['Koch curve','F',{F:'F+F--F+F'},60,5,4,3],
 ['Sierpiński arrowhead','XF',{X:'YF+XF+Y',Y:'XF-YF-X'},60,7,3,2],
 ['Dragon','FX',{X:'X+YF+',Y:'-FX-Y'},90,12,2,Math.SQRT2],
 ['Lévy C curve','F',{F:'+F--F+'},45,12,2,Math.SQRT2],
 ['Hilbert curve','A',{A:'+BF-AFA-FB+',B:'-AF+BFB+FA-'},90,6,4,2],
 ['Plant','X',{X:'F+[[X]-X]-F[-FX]+X',F:'FF'},25,5,0,0]]
const rewrite=(start,rules,rounds)=>{let s=start;for(let k=0;k<rounds;k++)s=[...s].map(c=>rules[c]||c).join('');return s}
function turtle(text,angle,heading=0){
 let x=0,y=0,a=heading,path='M0 0',n=0;const stack=[],box=[0,0,0,0]
 for(const c of text){
  if(c==='F'){x+=Math.cos(a);y-=Math.sin(a);n++;path+='L'+x.toFixed(2)+' '+y.toFixed(2);box[0]=Math.min(box[0],x);box[1]=Math.max(box[1],x);box[2]=Math.min(box[2],y);box[3]=Math.max(box[3],y)}
  else if(c==='+')a+=angle*Math.PI/180
  else if(c==='-')a-=angle*Math.PI/180
  else if(c==='[')stack.push([x,y,a])
  else if(c===']'){[x,y,a]=stack.pop();path+='M'+x.toFixed(2)+' '+y.toFixed(2)}
 }
 return {path,n,box}
}
bank('#growKind',growers.map(g=>g[0]),i=>{
 const [name,start,rules,angle,most,copies,shrink]=growers[i]
 sliders('#growRounds',[['Rounds of rewriting',0,most,1,Math.min(3,most)]],k=>{
  const text=rewrite(start,rules,k),t=turtle(text,angle,name==='Plant'?Math.PI*.4:0),[l,r,u,d]=t.box,size=Math.max(r-l,(d-u)*1.75,1),pad=size*.05
  $('#growDraw').innerHTML='<g transform="translate(310 170) scale('+(600/(size+2*pad)).toFixed(4)+') translate('+(-(l+r)/2).toFixed(3)+' '+(-(u+d)/2).toFixed(3)+')"><path d="'+t.path+'" fill="none" stroke="var(--red)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></g>'
  $('#growRead').innerHTML='Rule: '+Object.entries(rules).map(([a,b])=>'<code>'+a+' → '+b+'</code>').join(', ')+' · turn '+angle+'° · '+t.n.toLocaleString('en-US')+' line'+(t.n===1?'':'s')+(copies?' · dimension log '+copies+' / log '+(shrink===Math.SQRT2?'√2':shrink)+' = '+round(Math.log(copies)/Math.log(shrink),3):' · lines grow in number and length, so no single copy rule gives a dimension')+'<br>Text: <code>'+text.slice(0,70)+(text.length>70?'…':'')+'</code>'
 })
})

// A mountain profile by midpoint displacement. The same random numbers serve every roughness.
let ridgeSeed=7
function ridge(H,rounds,seed){
 let line=[0,0];const next=labRandom(seed)
 for(let k=1;k<=rounds;k++){
  const out=[line[0]]
  for(let i=1;i<line.length;i++)out.push((line[i-1]+line[i])/2+bell(next)*2**(-H*k),line[i])
  line=out
 }
 return line
}
let ridgeH=.8,ridgeK=8
function showRidge(){
 const line=ridge(ridgeH,ridgeK,ridgeSeed),lo=Math.min(...line),hi=Math.max(...line),n=line.length-1
 const path=line.map((v,i)=>(620*i/n).toFixed(1)+' '+(215-180*(v-lo)/(hi-lo||1)).toFixed(1)).join('L')
 $('#ridgeDraw').innerHTML='<path d="M0 260L'+path+'L620 260Z" fill="var(--soft)" stroke="var(--red)" stroke-width="2" stroke-linejoin="round"/>'
 $('#ridgeRead').textContent=n+' segments · roughness exponent H = '+round(ridgeH,2)+' · expected dimension of the profile 2 − H = '+round(2-ridgeH,2)
}
sliders('#ridgeSet',[['Roughness exponent H',.1,.95,.05,.8],['Rounds',1,10,1,8]],(h,k)=>{ridgeH=h;ridgeK=k;showRidge()})
$('#ridgeNew').onclick=()=>{ridgeSeed++;showRidge()}

// Particles wander on a grid and stick to the cluster beside them.
function growCluster(count,seed){
 const N=301,mid=150,on=new Uint8Array(N*N),cells=[[0,0]],next=labRandom(seed);on[mid*N+mid]=1
 let far=1
 while(cells.length<count&&far<mid-12){
  const a=2*Math.PI*next();let x=Math.round((far+4)*Math.cos(a)),y=Math.round((far+4)*Math.sin(a))
  for(;;){
   const d=Math.hypot(x,y)
   if(d>far+3){
    // Far from the cluster the walker takes one long step, as long as the empty space allows.
    if(d>40*far){const b=2*Math.PI*next();x=Math.round((far+4)*Math.cos(b));y=Math.round((far+4)*Math.sin(b));continue}
    const b=2*Math.PI*next(),leap=Math.max(1,d-far-2);x=Math.round(x+leap*Math.cos(b));y=Math.round(y+leap*Math.sin(b));continue
   }
   const q=(y+mid)*N+x+mid
   if(on[q-1]||on[q+1]||on[q-N]||on[q+N]){if(!on[q]){on[q]=1;cells.push([x,y]);far=Math.max(far,Math.hypot(x,y))}break}
   const t=4*next();if(t<1)x++;else if(t<2)x--;else if(t<3)y++;else y--
  }
 }
 return cells
}
// The typical distance from the center of mass, for the first n particles.
function spread(cells,n){
 let x=0,y=0,s=0
 for(let i=0;i<n;i++){x+=cells[i][0];y+=cells[i][1];s+=cells[i][0]**2+cells[i][1]**2}
 return Math.sqrt(s/n-(x/n)**2-(y/n)**2)
}
const growthSlope=(cells,n)=>slope([.1,.15,.22,.33,.5,.7,1].map(k=>Math.max(20,Math.round(k*n))).map(m=>[Math.log(spread(cells,m)),Math.log(m)]))
const cluster=growCluster(2000,4)
sliders('#clusterSet',[['Particles',100,cluster.length,100,900]],n=>{
 const part=cluster.slice(0,n),far=Math.max(...part.map(([x,y])=>Math.hypot(x,y))),R=Math.max(12,far+3),old=Math.floor(n*.6)
 const draw=(list,c)=>'<path fill="var(--'+c+')" d="'+list.map(([x,y])=>'M'+x+' '+y+'h1v1h-1Z').join('')+'"/>'
 $('#clusterDraw').innerHTML='<g transform="translate(180 180) scale('+(175/R).toFixed(3)+')">'+draw(part.slice(0,old),'neg')+draw(part.slice(old),'red')+'</g>'
 $('#clusterRead').textContent=n+' particles · radius '+round(far,0)+' cells · '+'slope of count against size while it grew: '+round(growthSlope(cluster,n),2)+'. Large clusters in the plane give about 1.71.'
})

// Site percolation. Each cell keeps one random number, so raising p only opens cells.
let sieveSeed=5
const sieveSize=60
function percolate(p,seed){
 const N=sieveSize,next=labRandom(seed),open=Array.from({length:N*N},()=>next()<p),tag=new Int32Array(N*N).fill(-1),groups=[]
 for(let i=0;i<N*N;i++)if(open[i]&&tag[i]<0){
  const g=groups.length,stack=[i];let size=0,top=false,bottom=false;tag[i]=g
  while(stack.length){
   const q=stack.pop(),x=q%N,y=(q-x)/N;size++;top||=y===0;bottom||=y===N-1
   for(const [u,v] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const r=v*N+u;if(u>=0&&v>=0&&u<N&&v<N&&open[r]&&tag[r]<0){tag[r]=g;stack.push(r)}}
  }
  groups.push({size,through:top&&bottom})
 }
 const best=groups.reduce((b,g,i)=>g.size>(groups[b]?.size||0)?i:b,0)
 return {tag,groups,best,count:open.filter(Boolean).length}
}
let sieveP=.55
function showSieve(){
 const r=percolate(sieveP,sieveSeed),N=sieveSize,own=[],rest=[]
 r.tag.forEach((g,i)=>{if(g>=0)(g===r.best?own:rest).push('M'+i%N+' '+Math.floor(i/N)+'h1v1h-1Z')})
 $('#sieveDraw').innerHTML='<g transform="scale(6)"><rect width="60" height="60" fill="var(--soft)"/><path fill="var(--muted)" opacity=".45" d="'+rest.join('')+'"/><path fill="var(--red)" d="'+own.join('')+'"/></g>'
 const g=r.groups[r.best]
 $('#sieveRead').textContent=r.count+' open cells in '+r.groups.length+' clusters · the largest (red) has '+(g?.size||0)+' cells, '+round(100*(g?.size||0)/Math.max(1,r.count),0)+'% of them · '+(g?.through?'it joins top and bottom.':'it does not join top and bottom.')
}
sliders('#sieveSet',[['Chance that a cell is open',.3,.8,.01,.55]],p=>{sieveP=p;showSieve()})
$('#sieveNew').onclick=()=>{sieveSeed++;showSieve()}

// Two starting points that begin close together. Distance is measured on the sphere, so infinity is an ordinary place.
function sphereGap(x,y,u,v){
 const a=x*x+y*y,b=u*u+v*v
 if(a>1e12&&b>1e12)return 0
 if(a>1e12)return 2/Math.sqrt(1+b)
 if(b>1e12)return 2/Math.sqrt(1+a)
 return 2*Math.hypot(x-u,y-v)/Math.sqrt((1+a)*(1+b))
}
function gaps(r,degrees,a,b,steps=24){
 const t=degrees*Math.PI/180;let x=r*Math.cos(t),y=r*Math.sin(t),u=x+.0006,v=y+.0008;const out=[]
 for(let k=0;k<=steps;k++){
  out.push(sphereGap(x,y,u,v))
  if(x*x+y*y<1e100)[x,y]=[x*x-y*y+a,2*x*y+b]
  if(u*u+v*v<1e100)[u,v]=[u*u-v*v+a,2*u*v+b]
 }
 return out
}
const twinRules=[[0,0,'c = 0'],[-1,0,'c = −1'],[-.12,.74,'c = −0.12 + 0.74i']]
let twinRule=0,twinR=1,twinT=40
function showTwin(){
 const [a,b,name]=twinRules[twinRule],g=gaps(twinR,twinT,a,b)
 plotChart('#twinPlot',[['Gap',g.map((v,i)=>[i,Math.max(-8,Math.log10(v+1e-12))]),'red']],[0,24,-8,1],'step','power of ten')
 const wide=Math.max(...g),last=g.at(-1),at=g.findIndex(v=>v>.3)
 $('#twinRead').textContent=name+' · start at distance '+round(twinR,2)+' from zero · first gap '+round(g[0],4)+' · '+(at>=0?'the neighbors are far apart by step '+at+'. The start is on the Julia set or very close to it.':last<g[0]/10?'the neighbors draw together. The start belongs to the Fatou set.':'widest gap '+round(wide,4)+'. More steps are needed to decide.')
}
bank('#twinRule',twinRules.map(r=>r[2]),i=>{twinRule=i;showTwin()})
sliders('#twinSet',[['Distance from zero',.1,2,.01,1],['Direction (°)',0,355,5,40]],(r,t)=>{twinR=r;twinT=t;showTwin()})

// Atlas of the Mandelbrot set, with the Julia set of the parameter at its center.
const navy=[33,42,59]
function smoothEscape(x,y,a,b,limit){
 for(let i=0;i<limit;i++){
  const p=x*x,q=y*y
  if(p+q>65536)return i+1-Math.log2(Math.log2(p+q)/2)
  y=2*x*y+b;x=p-q+a
 }
 return -1
}
function band(v){
 if(v<0)return navy
 const t=.5-.5*Math.cos(Math.sqrt(Math.max(0,v))*1.7)
 return [250-105*t,240-196*t,226-190*t]
}
// The length of the cycle that the orbit of zero reaches, 0 if it escapes and −1 if it stays undecided.
// A cycle that repels its neighbors gets half a step added, because only an exact landing can reach it.
function cycleLength(a,b,steps=6000,most=64){
 let x=0,y=0
 for(let i=0;i<steps;i++){[x,y]=[x*x-y*y+a,2*x*y+b];if(x*x+y*y>4)return 0}
 let u=x,v=y,size=1
 for(let k=1;k<=most;k++){size*=2*Math.hypot(u,v);[u,v]=[u*u-v*v+a,2*u*v+b];if(Math.hypot(u-x,v-y)<1e-7)return size>1?k+.5:k}
 return -1
}
const places=[['Whole set',-.6,0,3.2],['Period three',-.1226,.7449,.5],['Seahorse valley',-.7453,.1127,.012],['Elephant valley',.2975,.0225,.03],['A small copy',-1.7549,0,.09],['Dendrite',0,1,.4]]
let atX=-.6,atY=0,wide=3.2
function showAtlas(){
 const limit=Math.min(1200,Math.round(120+70*Math.max(0,Math.log2(3.2/wide))))
 const pen=paintCanvas('#atlasMap',(i,j,w,h)=>band(smoothEscape(0,0,atX+wide*((i+.5)/w-.5),atY-wide*((j+.5)/h-.5),limit)))
 if(pen){pen.lineWidth=3;pen.strokeStyle='#fff';pen.strokeRect(143,143,14,14);pen.lineWidth=1;pen.strokeStyle='#111';pen.strokeRect(143,143,14,14)}
 paintCanvas('#atlasJulia',(i,j,w,h)=>band(smoothEscape(3.4*((i+.5)/w-.5),-3.4*((j+.5)/h-.5),atX,atY,limit)))
 const n=cycleLength(atX,atY)
 $('#atlasRead').textContent='c = '+complex(atX,atY,5)+' · magnification '+commas(3.2/wide)+' · cap '+limit+' steps · '+(n===0?'zero escapes, so c is outside the Mandelbrot set and its Julia set is dust.':n%1===.5?'zero lands exactly on a repelling cycle of length '+Math.floor(n)+', so c is a tip on the boundary. Its Julia set is a dendrite, in one piece and without an interior.':n>0?'zero settles into a cycle of length '+n+', so c is inside and its Julia set is in one piece.':'zero did not escape or settle in this test. The point may lie on the boundary.')
}
const go=(x,y,w)=>{atX=Math.min(2,Math.max(-2.5,x));atY=Math.min(2,Math.max(-2,y));wide=Math.min(4,Math.max(1e-11,w));showAtlas()}
bank('#atlasPlaces',places.map(p=>p[0]),i=>go(...places[i].slice(1)))
$('#atlasIn').onclick=()=>go(atX,atY,wide/3)
$('#atlasOut').onclick=()=>go(atX,atY,wide*3)
$('#atlasLeft').onclick=()=>go(atX-wide*.15,atY,wide)
$('#atlasRight').onclick=()=>go(atX+wide*.15,atY,wide)
$('#atlasUp').onclick=()=>go(atX,atY+wide*.15,wide)
$('#atlasDown').onclick=()=>go(atX,atY-wide*.15,wide)
$('#atlasMap').onclick=e=>{const b=e.target.getBoundingClientRect();go(atX+wide*((e.clientX-b.left)/b.width-.5),atY-wide*((e.clientY-b.top)/b.height-.5),wide)}

// Newton's method. Coefficients run from the highest power down.
const equations=[
 ['z² − 1 = 0',[1,0,-1],[[1,0],[-1,0]]],
 ['z³ − 1 = 0',[1,0,0,-1],[[1,0],[-.5,Math.sqrt(.75)],[-.5,-Math.sqrt(.75)]]],
 ['z⁴ − 1 = 0',[1,0,0,0,-1],[[1,0],[0,1],[-1,0],[0,-1]]],
 ['z³ − 2z + 2 = 0',[1,0,-2,2],[[-1.7692923542386314,0],[.8846461771193157,.5897428050222055],[.8846461771193157,-.5897428050222055]]]]
function newtonStep(x,y,poly,factor){
 let a=poly[0],b=0,c=0,d=0
 for(let k=1;k<poly.length;k++){[c,d]=[c*x-d*y+a,c*y+d*x+b];[a,b]=[a*x-b*y+poly[k],a*y+b*x]}
 const m=c*c+d*d
 return m?[x-factor*(a*c+b*d)/m,y-factor*(b*c-a*d)/m]:[NaN,NaN]
}
function newtonEnd(x,y,poly,roots,factor,limit){
 for(let i=0;i<=limit;i++){
  for(let k=0;k<roots.length;k++)if((x-roots[k][0])**2+(y-roots[k][1])**2<1e-6)return [k,i]
  ;[x,y]=newtonStep(x,y,poly,factor)
  if(!Number.isFinite(x))return [-1,i]
 }
 return [-1,limit]
}
const rootColors=[[196,72,54],[78,112,158],[222,178,92],[96,146,112]],rootNames=['red','blue','gold','green']
let equation=1,factorN=1,startX=-1.2,startY=.35
function showNewton(){
 const [name,poly,roots]=equations[equation],pen=paintCanvas('#newtonMap',(i,j,w,h)=>{
  const [k,n]=newtonEnd(4*((i+.5)/w-.5),-4*((j+.5)/h-.5),poly,roots,factorN,45)
  if(k<0)return [20,20,24]
  const s=.45+.55*Math.exp(-n/(9/factorN));return rootColors[k].map(c=>c*s+20*(1-s))
 })
 const path=[[startX,startY]];let p=path[0]
 for(let i=0;i<40;i++){p=newtonStep(p[0],p[1],poly,factorN);if(!Number.isFinite(p[0]))break;path.push(p)}
 if(pen){
  const X=x=>180+90*Math.max(-20,Math.min(20,x)),Y=y=>180-90*Math.max(-20,Math.min(20,y))
  for(const [c,w] of [['#fff',4],['#111',1.5]]){pen.beginPath();path.forEach(([x,y],i)=>i?pen.lineTo(X(x),Y(y)):pen.moveTo(X(x),Y(y)));pen.strokeStyle=c;pen.lineWidth=w;pen.stroke()}
  for(const [x,y] of roots){pen.beginPath();pen.arc(X(x),Y(y),6,0,7);pen.fillStyle='#fff';pen.fill();pen.strokeStyle='#111';pen.lineWidth=2;pen.stroke()}
  pen.fillStyle='#111';pen.fillRect(X(startX)-5,Y(startY)-5,10,10);pen.strokeStyle='#fff';pen.strokeRect(X(startX)-5,Y(startY)-5,10,10)
 }
 const [k,n]=newtonEnd(startX,startY,poly,roots,factorN,200)
 $('#newtonRead').textContent=name+' · start '+complex(startX,startY)+' · first steps '+path.slice(1,4).map(q=>complex(q[0],q[1])).join(', ')+' · '+(k<0?'no root found after '+n+' steps.':'reaches the root '+complex(roots[k][0],roots[k][1])+' ('+rootNames[k]+') in '+n+' steps.')
}
bank('#newtonKind',equations.map(e=>e[0]),i=>{equation=i;showNewton()},1)
sliders('#newtonSet',[['Start, real part',-2,2,.05,-1.2],['Start, imaginary part',-2,2,.05,.35],['Share of each step taken',.3,1.7,.1,1]],(x,y,f)=>{startX=x;startY=y;factorN=f;showNewton()})

// The logistic map x → r x (1 − x).
const forks=[['Whole diagram',2.5,4,0,1],['The first forks',3.4,3.6,.3,.95],['The window of three',3.82,3.87,.1,1]]
let fork=0,rate=3.2
function logisticCycle(r){
 let x=.4;for(let i=0;i<20000;i++)x=r*x*(1-x)
 const out=[x];let y=x
 for(let k=1;k<=64;k++){y=r*y*(1-y);if(Math.abs(y-x)<1e-7)return out;out.push(y)}
 return null
}
function showForks(){
 const [,r0,r1,y0,y1]=forks[fork],box=$('#forkMap'),pen=box.getContext('2d'),w=box.width,h=box.height
 if(pen){
  pen.fillStyle='#fbf8f3';pen.fillRect(0,0,w,h);pen.fillStyle='rgba(33,42,59,.22)'
  for(let i=0;i<w;i++){
   const r=r0+(r1-r0)*i/(w-1);let x=.4
   for(let k=0;k<400;k++)x=r*x*(1-x)
   for(let k=0;k<220;k++){x=r*x*(1-x);if(x>=y0&&x<=y1)pen.fillRect(i,h-h*(x-y0)/(y1-y0),1,1)}
  }
  if(rate>=r0&&rate<=r1){pen.fillStyle='#ad3225';pen.fillRect(Math.round((w-1)*(rate-r0)/(r1-r0))-1,0,2,h)}
 }
 const c=logisticCycle(rate)
 $('#forkRead').textContent='The picture runs from r = '+r0+' to '+r1+'. At r = '+round(rate,3)+' the values '+(c?c.length===1?'settle at '+round(c[0],3)+'.':'repeat every '+c.length+' steps'+(c.length<9?': '+c.map(v=>round(v,3)).join(', '):'')+'.':'do not repeat within 64 steps.')
}
bank('#forkView',forks.map(f=>f[0]),i=>{fork=i;showForks()})
sliders('#forkSet',[['Growth factor r',2.5,4,.001,3.2]],r=>{rate=r;showForks()})

// The Hénon attractor, magnified around its fixed point.
bank('#henonZoom',['Whole attractor','10 times','100 times'],i=>{
 const box=$('#henonMap'),pen=box.getContext('2d'),w=box.width,h=box.height,z=[1,10,100][i],cx=i?.6313544770895:0,cy=i?.1894063431269:0,sx=2.7/z,sy=.84/z
 let hits=0
 if(pen){
  pen.fillStyle='#fbf8f3';pen.fillRect(0,0,w,h);pen.fillStyle='#8c2a1f'
  let x=.1,y=.1
  for(let k=0;k<[40000,400000,3000000][i];k++){
   [x,y]=[1-1.4*x*x+y,.3*x]
   const u=(x-cx)/sx+.5,v=.5-(y-cy)/sy
   if(k>50&&u>=0&&u<1&&v>=0&&v<1){pen.fillRect(u*w,v*h,1.2,1.2);hits++}
  }
 }
 $('#henonRead').textContent=['The attractor looks like a few curved strands.','Magnified 10 times, one strand turns out to be a bundle of strands.','Magnified 100 times, a strand of that bundle is again a bundle.'][i]+(hits?' '+hits.toLocaleString('en-US')+' points fall in this window.':'')
})

// A bench of patterns with known dimension, drawn on 243 by 243 pixels and counted for real.
const benchSize=243
function raster(kind){
 const N=benchSize,g=new Uint8Array(N*N),next=labRandom(3),set=(x,y)=>{if(x>=0&&y>=0&&x<N&&y<N)g[y*N+x]=1}
 const keep=(mask)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){let ok=true;for(let u=x,v=y,k=0;k<5;k++){if(!mask.has(u%3+3*(v%3))){ok=false;break}u=Math.floor(u/3);v=Math.floor(v/3)}if(ok)set(x,y)}}
 if(kind===0)for(let x=0;x<N;x++)set(x,Math.round(40+x*.6))
 if(kind===1)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.hypot(x-121,y-121)<115)set(x,y)
 if(kind===2)keep(new Set(masks[0]))
 if(kind===3)keep(new Set(masks[2]))
 if(kind===4)for(let k=0;k<300;k++)set(Math.floor(next()*N),Math.floor(next()*N))
 return g
}
function boxCounts(g,shift){
 const N=benchSize
 return [1,3,9,27,81].map(s=>{const seen=new Set();for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(g[y*N+x])seen.add(Math.floor((x+shift)/s)*1000+Math.floor((y+shift)/s));return [s,seen.size]})
}
const benchNames=['Tilted line','Filled disk','Carpet','Corner dust','300 random dots'],known=[1,2,Math.log(8)/Math.log(3),Math.log(4)/Math.log(3),0]
let benchKind=2,shift=0,benchGrid=raster(2)
function showBench(){
 const N=benchSize,rows=boxCounts(benchGrid,shift),fit=-slope(rows.map(([s,n])=>[Math.log(s),Math.log(n)]))
 let d='';for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(benchGrid[y*N+x]){let e=x;while(e<N&&benchGrid[y*N+e])e++;d+='M'+x+' '+y+'h'+(e-x)+'v1h-'+(e-x)+'Z';x=e}
 $('#benchDraw').innerHTML='<rect width="243" height="243" fill="var(--soft)"/><path fill="var(--red)" d="'+d+'"/>'
 $('#benchTable').innerHTML='<table><thead><tr><th scope="col">Box side (pixels)</th><th scope="col">Boxes hit</th><th scope="col">Slope to the next</th></tr></thead><tbody>'+rows.map(([s,n],i)=>'<tr><th scope="row">'+s+'</th><td>'+n.toLocaleString('en-US')+'</td><td>'+(i<4?round(Math.log(n/rows[i+1][1])/Math.log(3),2):'')+'</td></tr>').join('')+'</tbody></table>'
 $('#benchRead').textContent=benchNames[benchKind]+' · fitted slope '+round(fit,3)+' · known dimension '+round(known[benchKind],3)+' · grid moved by '+shift+' pixels'
}
bank('#benchKind',benchNames,i=>{benchKind=i;benchGrid=raster(i);showBench()},2)
sliders('#benchSet',[['Move the grid (pixels)',0,40,1,0]],s=>{shift=s;showBench()})

// Lacunarity with a gliding box. Every pattern keeps five cells of nine at each of four steps.
const gapSize=81
function fiveOfNine(kind){
 const next=labRandom(21),fixed=[[1,3,4,5,7],[0,2,4,6,8],[0,1,2,3,4]][kind]
 let cells=[[0,0]]
 for(let k=0;k<4;k++)cells=cells.flatMap(([x,y])=>{
  const pick=fixed||[0,1,2,3,4,5,6,7,8].map(v=>[next(),v]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(v=>v[1])
  return pick.map(i=>[3*x+i%3,3*y+Math.floor(i/3)])
 })
 return cells
}
function lacunarity(cells,size,box){
 const S=new Int32Array((size+1)**2),W=size+1
 for(const [x,y] of cells)S[(y+1)*W+x+1]=1
 for(let y=1;y<W;y++)for(let x=1;x<W;x++)S[y*W+x]+=S[(y-1)*W+x]+S[y*W+x-1]-S[(y-1)*W+x-1]
 let a=0,b=0,n=0
 for(let y=box;y<W;y++)for(let x=box;x<W;x++){const m=S[y*W+x]-S[(y-box)*W+x]-S[y*W+x-box]+S[(y-box)*W+x-box];a+=m;b+=m*m;n++}
 return (b/n)/(a/n)**2
}
const gapNames=['Cross','Diagonal','Packed corner','Shuffled']
const gapSizes=[1,2,3,5,9,15,27]
bank('#gapKind',gapNames,i=>{
 const cells=fiveOfNine(i),curve=k=>gapSizes.map(s=>[Math.log2(s),lacunarity(fiveOfNine(k),gapSize,s)]),now=curve(i)
 $('#gapDraw').innerHTML='<rect width="81" height="81" fill="var(--soft)"/><path fill="var(--red)" d="'+cells.map(([x,y])=>'M'+x+' '+y+'h1v1h-1Z').join('')+'"/>'
 plotChart('#gapPlot',[[gapNames[i],now,'red'],[i?'Cross':'Packed corner',curve(i?0:2),'neg']],[0,5,0,12],'log₂ of box side','lacunarity')
 $('#gapRead').textContent=gapNames[i]+' · 625 cells · similarity dimension log 5 / log 3 = 1.465 · lacunarity '+[1,3,4,6].map(k=>round(now[k][1],2)+' for boxes of '+gapSizes[k]).join(', ')+'.'
})

// The spectrum of dimensions of an uneven mass on the middle-third set.
function generalDimension(q,p){
 if(Math.abs(q-1)<1e-9)return -(p*Math.log(p)+(1-p)*Math.log(1-p))/Math.log(3)
 return Math.log(p**q+(1-p)**q)/((1-q)*Math.log(3))
}
sliders('#spectrumSet',[['Share sent left',.5,.95,.01,.75]],p=>{
 let bars='',top=p**6
 const share=(l,w,m,k)=>{if(!k){const h=Math.max(1,120*m/top);bars+='<rect x="'+(10+600*l).toFixed(2)+'" y="'+(130-h).toFixed(2)+'" width="'+Math.max(1.6,600*w).toFixed(2)+'" height="'+h.toFixed(2)+'" fill="var(--red)"/>';return}share(l,w/3,m*p,k-1);share(l+2*w/3,w/3,m*(1-p),k-1)}
 share(0,1,1,6);$('#spectrumMass').innerHTML=svgSeg(8,131,612,131,'muted',1.5)+bars
 const pts=[];for(let i=-50;i<=50;i++)pts.push([i/10,generalDimension(i/10,p)])
 const hi=Math.max(1,...pts.map(v=>v[1]))
 plotChart('#spectrumPlot',[['Dimension of order q',pts,'red']],[-5,5,0,hi*1.1],'q','dimension',[[0,generalDimension(0,p),'q = 0','ink']])
 $('#spectrumRead').textContent='Box dimension (q = 0) '+round(generalDimension(0,p),3)+' · information dimension (q = 1) '+round(generalDimension(1,p),3)+' · correlation dimension (q = 2) '+round(generalDimension(2,p),3)+(p===.5?'. Even shares give one dimension for every q.':'')
})

// A signal with a chosen amount of memory, measured by detrended fluctuation analysis.
const waveLength=512
function remember(alpha,seed){
 const next=labRandom(seed),N=waveLength,out=new Array(N).fill(0),beta=2*alpha-1
 for(let k=1;k<=N/2;k++){const size=k**(-beta/2)*Math.abs(1+.15*bell(next)),turn=2*Math.PI*next();for(let i=0;i<N;i++)out[i]+=size*Math.cos(2*Math.PI*k*i/N+turn)}
 const m=out.reduce((s,v)=>s+v,0)/N,sd=Math.sqrt(out.reduce((s,v)=>s+(v-m)**2,0)/N)
 return out.map(v=>(v-m)/sd)
}
function fluctuation(data,n,detrend=true){
 const mean=data.reduce((s,v)=>s+v,0)/data.length;let sum=0
 const path=data.map(v=>sum+=v-mean);let total=0,count=0
 for(let s=0;s+n<=path.length;s+=n){
  const part=path.slice(s,s+n),mx=(n-1)/2,my=part.reduce((a,v)=>a+v,0)/n
  const m=detrend?part.reduce((a,v,i)=>a+(i-mx)*(v-my),0)/(n*(n*n-1)/12):0
  part.forEach((v,i)=>{total+=(v-my-m*(i-mx))**2;count++})
 }
 return Math.sqrt(total/count)
}
const windows=[8,12,16,24,32,48,64,96,128]
const fluctuationSlope=(data,detrend=true)=>slope(windows.map(n=>[Math.log(n),Math.log(fluctuation(data,n,detrend))]))
let memoryA=1,memorySeed=2
function showMemory(){
 const data=remember(memoryA,memorySeed),pts=windows.map(n=>[Math.log10(n),Math.log10(fluctuation(data,n))]),ys=pts.map(p=>p[1])
 $('#memoryDraw').innerHTML=svgSeg(0,75,620,75,'line',1.5)+'<path fill="none" stroke="var(--neg)" stroke-width="1.8" d="M'+data.map((v,i)=>(620*i/(waveLength-1)).toFixed(1)+' '+(75-22*Math.max(-3.2,Math.min(3.2,v))).toFixed(1)).join('L')+'"/>'
 plotChart('#memoryPlot',[['log₁₀ F(n)',pts,'red']],[.8,2.2,Math.min(...ys)-.15,Math.max(...ys)+.15],'log₁₀ of window length n','',pts.map(p=>[p[0],p[1],'','red']))
 const found=fluctuationSlope(data)
 $('#memoryRead').textContent='Built with α = '+round(memoryA,2)+' · measured slope '+round(found,2)+' · '+(memoryA<.45?'a high value tends to be followed by a low one.':memoryA<=.55?'each value ignores the ones before it.':memoryA<.95?'high values tend to follow high values, over long stretches.':memoryA<=1.05?'fluctuations of every length matter equally. This is called pink noise.':'the values drift, as the position in a random walk does.')
}
sliders('#memorySet',[['Memory α built into the signal',.2,1.5,.05,1]],a=>{memoryA=a;showMemory()})
$('#memoryNew').onclick=()=>{memorySeed++;showMemory()}

askSeries('claim',[
 ['A map of one coast is measured with rulers of 100, 50 and 25 km. The slope gives 1.24. The report says that the coast is a fractal of dimension 1.24.',1,'Three rulers cover a factor of four. The slope describes that range only, and nothing yet rules out a curve instead of a straight line.'],
 ['Box counts from 1 mm to 1 m lie on a line. The report gives the range, the spread over 40 grid positions and the fit without either end.',0,'The range covers a factor of 1,000, and the report tests what could have changed the answer. It claims a slope over a stated range.'],
 ['Ten patients are sorted into two groups by the dimension of a scan. The threshold was chosen to separate those same ten.',2,'A threshold chosen on the data it is tested on will look good by construction. New patients are the test.'],
 ['A lung model made by a branching rule matches the look of a lung. The report concludes that lungs grow by this rule.',2,'Different processes can make similar shapes. Growth has to be observed, or a prediction tested that other rules do not make.'],
 ['A scatter of 300 random dots gives a slope of 1.6 between two box sizes.',1,'Random dots pass from slope 2 to slope 0. Any value between can appear if you look at a narrow range.']
],['Supported as stated','Too narrow a range','The conclusion does not follow'],'Read what was measured and compare it with what is claimed.')

// Two ways to store an 8 by 8 picture in memory that is read eight pixels at a time.
const zOrder=(x,y)=>[0,1,2].reduce((s,k)=>s|(x>>k&1)<<2*k|(y>>k&1)<<2*k+1,0)
let zWay=0,tileX=2,tileY=2
const linesRead=(way,tx,ty,line=8)=>{const s=new Set();for(let y=ty;y<ty+4;y++)for(let x=tx;x<tx+4;x++)s.add(Math.floor((way?zOrder(x,y):8*y+x)/line));return s}
function showTile(){
 const lines=linesRead(zWay,tileX,tileY);let g=''
 const at=[]
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){const n=zWay?zOrder(x,y):8*y+x,hot=lines.has(Math.floor(n/8));at[n]=[x,y];g+='<rect x="'+(x*40+20)+'" y="'+(y*40+10)+'" width="40" height="40" fill="var(--'+(hot?'tint':'paper')+')" stroke="var(--line)"/>'+svgTag(x*40+40,y*40+36,n,hot?'red':'muted','middle')}
 g+='<path d="M'+at.map(([x,y])=>(x*40+40)+' '+(y*40+18)).join('L')+'" fill="none" stroke="var(--neg)" stroke-width="1.5" opacity=".7"/><rect x="'+(tileX*40+20)+'" y="'+(tileY*40+10)+'" width="160" height="160" fill="none" stroke="var(--ink)" stroke-width="4"/>'
 $('#tileDraw').innerHTML=g
 $('#tileRead').textContent=(zWay?'Z-order':'Row by row')+' · the 16 pixels in the frame touch '+lines.size+' memory blocks, so '+lines.size*8+' pixels are loaded.'
}
bank('#tileWay',['Row by row','Z-order'],i=>{zWay=i;showTile()})
sliders('#tileSet',[['Frame, columns from the left',0,4,1,2],['Frame, rows from the top',0,4,1,2]],(x,y)=>{tileX=x;tileY=y;showTile()})
practice('#dynamicsCheck',[
 ['Take c = −1 and start at 0.5. What is the position after two steps?','units',-.4375,.0005,'Square 0.5 and subtract 1, then repeat with the result.','0.5² − 1 = −0.75, and (−0.75)² − 1 = −0.4375.'],
 ['Use Newton’s method on z² − 2 from z = 1. What is the second new value?','units',17/12,.001,'The rule is z − (z² − 2)/(2z).','The first step gives 1.5 and the second gives 1.5 − 0.25/3 ≈ 1.4167.'],
 ['A mountain profile has H = 0.7. What dimension do you expect?','dimensions',1.3,.001,'A rougher profile has a smaller H.','D = 2 − H = 1.3.'],
 ['A box is glided over a pattern and holds 1, 1 or 4 points equally often. What is the lacunarity?','units',1.5,.001,'Divide the mean of the squares by the square of the mean.','The mean is 2 and the mean square is (1 + 1 + 16)/3 = 6. So 6/4 = 1.5.'],
 ['The number of dots within 2 cm is 12 and within 8 cm is 96. What is the mass dimension over this range?','dimensions',1.5,.001,'Compare the growth of the count with the growth of the radius.','log(96/12) / log(8/2) = log 8 / log 4 = 1.5.']
])
practice('#fractCheck',[
 ['Each of 5 disjoint copies has scale 1/4. Estimate the similarity dimension.','dimensions',Math.log(5)/Math.log(4),.001,'Solve 5 × 4⁻ᴰ = 1.','D = log 5 / log 4 ≈ 1.161.'],
 ['A grid shrinks by a factor of four and occupancy rises from 20 to 160. Estimate the slope.','dimensions',1.5,.001,'Take logs of both ratios.','log 8 / log 4 = 3/2.'],
 ['How many intervals remain at stage 7 of the middle-third construction?','intervals',128,0,'Stage zero has one interval.','Each interval has two descendants. 2⁷ = 128.']
])
})();
