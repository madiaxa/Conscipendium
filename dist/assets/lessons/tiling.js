'use strict';
;(()=>{
const TAU=2*Math.PI,rad=d=>d*Math.PI/180
const xy=p=>p[0].toFixed(1)+' '+p[1].toFixed(1)
const shape=(pts,fill='soft',stroke='ink',w=1.5,more='')=>'<path d="M'+pts.map(xy).join('L')+'Z" fill="'+(fill==='none'?fill:'var(--'+fill+')')+'" stroke="var(--'+stroke+')" stroke-width="'+w+'" stroke-linejoin="round"'+more+'/>'
const line=(pts,stroke='red',w=2,dash='')=>'<path d="M'+pts.map(xy).join('L')+'" fill="none" stroke="var(--'+stroke+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
const dot=(p,r=7,c='red')=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+r+'" fill="var(--'+c+')"/>'
const chance=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const trim=n=>round(n,2).replace(/\.?0+$/,'')

// Polygons around a point. Each one starts where the previous one ended.
let around=[5,5]
const angleOf=n=>(n-2)*180/n
function showCorner(){
 const O=[310,195],side=56
 let turn=0,art=''
 around.forEach((n,i)=>{
  let p=O.slice(),h=rad(turn);const pts=[]
  for(let k=0;k<n;k++){pts.push(p);p=[p[0]+side*Math.cos(h),p[1]-side*Math.sin(h)];h+=TAU/n}
  turn+=angleOf(n)
  const c=pts.reduce((s,q)=>[s[0]+q[0]/n,s[1]+q[1]/n],[0,0])
  art+=shape(pts,turn>360.001?'tint':'soft',turn>360.001?'red':'ink',2)+svgTag(c[0],c[1]+6,n,'ink','middle')
 })
 $('#tlCornerArt').innerHTML=art+dot(O)
 const left=360-turn,names=around.join(', ')
 $('#tlCornerRead').textContent=!around.length?'Nothing yet. You have 360° to spend.':names+' · '+trim(turn)+'° used · '+(Math.abs(left)<1e-6?'the turn is filled exactly.':left>0?trim(left)+'° left.':'the last polygon overlaps by '+trim(-left)+'°.')
}
$('#tlCornerAdd').innerHTML=[3,4,5,6,7,8,10,12].map(n=>'<button type="button" data-sides="'+n+'">'+n+' sides</button>').join('')
$$('#tlCornerAdd button').forEach(b=>b.onclick=()=>{if(around.reduce((s,n)=>s+angleOf(n),0)<360-1e-6)around.push(+b.dataset.sides);showCorner()})
$('#tlCornerBack').onclick=()=>{around.pop();showCorner()}
$('#tlCornerClear').onclick=()=>{around=[];showCorner()}
showCorner()

// The eleven tilings. A row gives the lattice and every polygon that is not a triangle: sides, center, direction of one corner.
const r2=Math.SQRT2,r3=Math.sqrt(3),hexLat=a=>[[a,0],[a/2,a*r3/2]],mid=(L,a,b)=>[a*L[0][0]+b*L[1][0],a*L[0][1]+b*L[1][1]]
const tilings=(()=>{
 const H1=hexLat(1),H2=hexLat(2),Hr=hexLat(1+r3),H12=hexLat(2+r3),Hb=hexLat(3+r3),H6=hexLat(r3),w=Math.sqrt(2+r3)
 const between=(L,side)=>[[4,mid(L,.5,0),45],[4,mid(L,0,.5),105],[4,mid(L,-.5,.5),165]]
 return [
 ['3.3.3.3.3.3',H1,[],[[0,0]],'Regular. Six triangles at every vertex.'],
 ['4.4.4.4',[[1,0],[0,1]],[[4,[0,0],45]],[],'Regular. Four squares at every vertex.'],
 ['6.6.6',H6,[[6,[0,0],30]],[],'Regular. Three hexagons at every vertex.'],
 ['3.3.3.3.6',[[2.5,r3/2],[.5,1.5*r3]],[[6,[0,0],0]],[],'Snub hexagonal. The only one that differs from its mirror image.'],
 ['3.3.3.4.4',[[1,0],[.5,1+r3/2]],[[4,[.5,.5],45]],[],'Strips of squares alternate with strips of triangles.'],
 ['3.3.4.3.4',[[w,0],[0,w]],[[4,[0,0],30],[4,[w/2,w/2],60]],[],'Snub square. The squares lean two ways.'],
 ['3.4.6.4',Hr,[[6,[0,0],30],...between(Hr)],[],'Each hexagon has a ring of squares and triangles.'],
 ['3.6.3.6',H2,[[6,[0,0],0]],[],'Its lines run straight through every vertex.'],
 ['3.12.12',H12,[[12,[0,0],15]],[],'Twelve-sided tiles with triangles in the gaps.'],
 ['4.6.12',Hb,[[12,[0,0],15],...between(Hb),[6,mid(Hb,1/3,1/3),0],[6,mid(Hb,2/3,2/3),0]],[],'Three different polygons at every vertex.'],
 ['4.8.8',[[1+r2,0],[0,1+r2]],[[8,[0,0],22.5],[4,[(1+r2)/2,(1+r2)/2],0]],[],'Common in old kitchens and halls.']]
})()
const tint={4:'tint',6:'soft',8:'soft',12:'soft'}
function buildTiling(i,unit,W,H){
 const [,L,polys,points]=tilings[i],R=(W+H)/unit/1.2,corners=new Map(),faces=[],det=L[0][0]*L[1][1]-L[0][1]*L[1][0]
 const span=Math.ceil(R/Math.sqrt(Math.abs(det))*1.6)+2,ok=p=>Math.abs(p[0])*unit<W/2+unit*3&&Math.abs(p[1])*unit<H/2+unit*3
 const add=p=>corners.set(Math.round(p[0]*100)+','+Math.round(p[1]*100),p)
 for(let a=-span;a<=span;a++)for(let b=-span;b<=span;b++){
  const o=mid(L,a,b)
  points.forEach(p=>{const q=[o[0]+p[0],o[1]+p[1]];if(ok(q))add(q)})
  polys.forEach(([n,c,t])=>{
   const m=[o[0]+c[0],o[1]+c[1]];if(!ok(m))return
   const r=.5/Math.sin(Math.PI/n),pts=Array.from({length:n},(_,k)=>[m[0]+r*Math.cos(rad(t)+TAU*k/n),m[1]+r*Math.sin(rad(t)+TAU*k/n)])
   faces.push([n,pts]);pts.forEach(add)
  })
 }
 return {faces,corners:[...corners.values()]}
}
bank('#tlArchPick',tilings.map(t=>t[0]),i=>{
 const unit=i>7?40:46,{faces,corners}=buildTiling(i,unit,620,380),S=p=>[310+unit*p[0],190-unit*p[1]]
 let art='<rect width="620" height="380" fill="var(--paper)"/>'
 faces.forEach(([n,pts])=>art+=shape(pts.map(S),tint[n],'ink',1.5))
 for(let a=0;a<corners.length;a++)for(let b=0;b<a;b++)if(Math.abs(Math.hypot(corners[a][0]-corners[b][0],corners[a][1]-corners[b][1])-1)<.01)art+=line([S(corners[a]),S(corners[b])],'ink',1.5)
 const c=corners.reduce((s,p)=>Math.hypot(...p)<Math.hypot(...s)?p:s)
 $('#tlArchArt').innerHTML=art+dot(S(c),8)
 $('#tlArchRead').textContent=tilings[i][0]+' · '+tilings[i][4]
})

// A quadrilateral, its half-turned copy and the two diagonals as translations.
sliders('#tlQuadSet',[['Corner C, across',35,190,1,150],['Corner C, up',35,150,1,120]],(x,y)=>{
 const A=[0,0],B=[110,10],C=[x,y],D=[20,90],Q=[A,B,C,D],T=Q.map(p=>[B[0]+C[0]-p[0],B[1]+C[1]-p[1]])
 const u=C,v=[D[0]-B[0],D[1]-B[1]];let art=''
 for(let a=-8;a<=8;a++)for(let b=-8;b<=8;b++){
  const o=[250+a*u[0]+b*v[0],250-a*u[1]-b*v[1]]
  if(o[0]<-300||o[0]>920||o[1]<-300||o[1]>680)continue
  const put=pts=>pts.map(p=>[o[0]+p[0],o[1]-p[1]])
  art+=shape(put(Q),!a&&!b?'red':'soft')+shape(put(T),'tint')
 }
 $('#tlQuadArt').innerHTML=art
 const at=Q.map((p,i)=>{const n=Q[(i+1)%4],l=Q[(i+3)%4];let g=(Math.atan2(l[1]-p[1],l[0]-p[0])-Math.atan2(n[1]-p[1],n[0]-p[0]))*180/Math.PI;return (g+720)%360})
 const whole=at.slice(0,3).map(Math.round),last=360-whole.reduce((s,n)=>s+n,0)
 $('#tlQuadRead').textContent='Angles '+[...whole,last].map(n=>n+'°').join(' + ')+' = 360° · '+(at[2]>180.5?'the tile has a dent at C and still tiles.':'the tile is convex.')
})

// Bent edges. A curve is a list of places along the edge and offsets from it.
const curve=h=>[[0,0],[.3,0],[.2,.55*h],[.3,1.05*h],[.5,1.25*h],[.68,1.05*h],[.76,.55*h],[.66,0],[1,0]]
const twin=h=>{const c=curve(h*.62).map(([t,o])=>[t/2,o]);return [...c,...c.slice(0,-1).reverse().map(([t,o])=>[1-t,-o])]}
let bendKind=0,bendA=.2,bendB=.15
function bent(kind,a,b){
 const f=kind===1?twin:curve,A=f(a),B=f(b),back=l=>l.slice().reverse()
 const bottom=A.map(([t,o])=>[t,o])
 if(kind===2)return [...bottom,...back(B.map(([t,o])=>[1+o,1-t])),...B.map(([t,o])=>[1-t,1-o]),...back(A.map(([t,o])=>[-o,t]))]
 return [...bottom,...B.map(([t,o])=>[1+o,t]),...back(A.map(([t,o])=>[t,1+o])),...back(B.map(([t,o])=>[o,t]))]
}
function crosses(P){
 const n=P.length,s=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){
  const a=P[i],b=P[(i+1)%n],c=P[j],d=P[(j+1)%n]
  if(s(a,b,c)*s(a,b,d)<-1e-12&&s(c,d,a)*s(c,d,b)<-1e-12)return true
 }
 return false
}
function showBend(){
 const P=bent(bendKind,bendA,bendB),z=100;let art=''
 const put=(f,i,j,fill)=>{art+=shape(P.map(p=>{const q=f(p);return [60+z*(q[0]+i),340-z*(q[1]+j)]}),fill,'ink',2)}
 for(let i=-1;i<7;i++)for(let j=-1;j<5;j++){
  const odd=(i+j)&1
  if(bendKind===0)put(p=>p,i,j,odd?'tint':'soft')
  if(bendKind===1)put(odd?p=>[1-p[0],1-p[1]]:p=>p,i,j,odd?'tint':'soft')
  if(bendKind===2&&!(i&1)&&!(j&1)){put(p=>p,i,j,'soft');put(p=>[-p[1],p[0]],i,j,'tint');put(p=>[-p[0],-p[1]],i,j,'soft');put(p=>[p[1],-p[0]],i,j,'tint')}
 }
 $('#tlBendArt').innerHTML=art
 $('#tlBendRead').textContent=['Opposite sides carry the same curve. Neighbors differ by a slide.','Each side fits against itself after a half-turn. Shaded tiles are turned by 180°.','Two sides that meet at a corner carry the same curve. Four tiles swirl around that corner.'][bendKind]+(crosses(P)?' The outline crosses itself here, so this is not a tile.':' Area of each tile: exactly that of the square.')
}
bank('#tlBendPick',['Slides','Half-turns','Quarter turns'],i=>{bendKind=i;showBend()})
sliders('#tlBendSet',[['First curve',-.35,.35,.01,.2],['Second curve',-.35,.35,.01,.15]],(a,b)=>{bendA=a;bendB=b;showBend()})

// The L of three squares cut into four. An L is a corner and two arms.
sliders('#tlRepSet',[['Rounds',0,6,1,2]],k=>{
 let list=[[[0,0],[1,0],[0,1]]]
 const go=(c,...m)=>m.reduce((s,[v,t])=>[s[0]+v[0]*t,s[1]+v[1]*t],c),half=(v,s=.5)=>[v[0]*s,v[1]*s]
 for(let i=0;i<k;i++)list=list.flatMap(([c,u,v])=>[[c,half(u),half(v)],[go(c,[u,.5],[v,.5]),half(u),half(v)],[go(c,[u,2]),half(v),half(u,-.5)],[go(c,[v,2]),half(v,-.5),half(u)]])
 $('#tlRepArt').innerHTML=list.map(([c,u,v])=>shape([c,go(c,[u,2]),go(c,[u,2],[v,1]),go(c,[u,1],[v,1]),go(c,[u,1],[v,2]),go(c,[v,2])].map(p=>[130+180*p[0],370-180*p[1]]),u[0]>0&&v[1]>0?'tint':'paper','ink',k>4?.8:1.5)).join('')
 const same=list.filter(([,u,v])=>u[0]>0&&v[1]>0).length
 $('#tlRepRead').textContent=commas(4**k)+(k?' tiles':' tile')+' · '+2**k+' times as wide as one tile · '+commas(same)+' shaded'
})

// The seventeen groups. Each operation is written as x, y after the motion, in units of the block.
const S6='x,y;-y,x-y;-x+y,-x',P6=S6+';-x,-y;y,-x+y;x-y,x',P4='x,y;-x,-y;-y,x;y,-x',M1='-y,-x;-x+y,y;x,x-y',M2='y,x;x-y,-y;-x,-x+y'
const groups=[
 ['p1','o','skew','x,y','Slides only.'],
 ['p2','2222','skew','x,y;-x,-y','Four kinds of half-turn centers and no mirror.'],
 ['pm','**','rect','x,y;-x,y','Parallel mirrors of two kinds.'],
 ['pg','××','rect','x,y;-x,y+.5','Glides only. The comma walks like footprints.'],
 ['cm','*×','rect','x,y;-x,y;x+.5,y+.5;-x+.5,y+.5','Mirrors, with glides halfway between them.'],
 ['pmm','*2222','rect','x,y;-x,-y;-x,y;x,-y','Mirrors in two directions. Half-turns where they cross.'],
 ['pmg','22*','rect','x,y;-x,-y;-x+.5,y;x+.5,-y','Mirrors in one direction. The half-turn centers lie between them.'],
 ['pgg','22×','rect','x,y;-x,-y;-x+.5,y+.5;x+.5,-y+.5','Glides in two directions and half-turns, but no mirror.'],
 ['cmm','2*22','rect','x,y;-x,-y;-x,y;x,-y;x+.5,y+.5;-x+.5,-y+.5;-x+.5,y+.5;x+.5,-y+.5','Mirrors in two directions, and more half-turns away from them.'],
 ['p4','442','square',P4,'Two kinds of quarter-turn centers, one kind of half-turn center, no mirror.'],
 ['p4m','*442','square',P4+';-x,y;x,-y;y,x;-y,-x','The group of the square tiling. Mirrors in four directions.'],
 ['p4g','4*2','square',P4+';-x+.5,y+.5;x+.5,-y+.5;y+.5,x+.5;-y+.5,-x+.5','Quarter-turn centers away from the mirrors. Mirrors cross at half-turn centers.'],
 ['p3','333','hex',S6,'Three kinds of threefold centers, no mirror.'],
 ['p3m1','*333','hex',S6+';'+M1,'Every threefold center lies on mirrors.'],
 ['p31m','3*3','hex',S6+';'+M2,'One kind of threefold center lies on mirrors, another does not.'],
 ['p6','632','hex',P6,'Centers of order six, three and two, no mirror.'],
 ['p6m','*632','hex',P6+';'+M1+';'+M2,'The group of the triangular and the hexagonal tiling.']]
const blocks={skew:[[118,0],[38,96]],rect:[[132,0],[0,104]],square:[[128,0],[0,128]],hex:[[156,0],[-78,78*r3]]}
const motion=text=>text.split(',').map(t=>{const f=[0,0,0];(t.match(/[+-]?[^+-]+/g)||[]).forEach(p=>{const s=p[0]==='-'?-1:1,b=p.replace(/^[+-]/,'');if(b==='x')f[0]+=s;else if(b==='y')f[1]+=s;else f[2]+=s*Number(b)});return f})
// Where the first comma stands in its block, chosen so that its copies stay apart.
const commaAt=[[0.3,0.24],[0.3,0.24],[0.3,0.24],[0.3,0.24],[0.3,0.24],[0.3,0.24],[0.38,0.24],[0.3,0.24],[0.12,0.22],[0.3,0.24],[0.62,0.18],[0.26,0.48],[0.3,0.24],[0.28,0.3],[0.36,0.18],[0.3,0.24],[0.88,0.58]]
bank('#tlWallPick',groups.map(g=>g[0]),i=>{
 const [name,sign,kind,ops,say]=groups[i],[a,b]=blocks[kind],at=commaAt[i],det=a[0]*b[1]-b[0]*a[1]
 const real=(x,y)=>[x*a[0]+y*b[0],x*a[1]+y*b[1]],O=[235,120]
 let art=''
 for(const text of ops.split(';')){
  const [f,g]=motion(text),flip=f[0]*g[1]-f[1]*g[0]<0,c=[f[0]*at[0]+f[1]*at[1]+f[2],g[0]*at[0]+g[1]*at[1]+g[2]]
  // The linear part in ordinary coordinates: block, motion, inverse block.
  const p=real(f[0],g[0]),q=real(f[1],g[1]),m=[(p[0]*b[1]-q[0]*a[1])/det,(q[0]*a[0]-p[0]*b[0])/det,(p[1]*b[1]-q[1]*a[1])/det,(q[1]*a[0]-p[1]*b[0])/det]
  for(let s=-6;s<=6;s++)for(let t=-5;t<=5;t++){
   const z=real(c[0]+s,c[1]+t),X=O[0]+z[0],Y=O[1]+z[1]
   if(X>-30&&X<650&&Y>-30&&Y<410)art+='<path transform="matrix('+[m[0],m[2],m[1],m[3],X,Y].map(n=>n.toFixed(4)).join(' ')+')" d="M11-6a10 10 0 1 0-8 10c0 6-4 11-10 14c12-1 19-11 18-24Z" fill="var(--'+(flip?'neg':'red')+')"/>'
  }
 }
 $('#tlWallArt').innerHTML=art+'<path d="M'+[[0,0],[1,0],[1,1],[0,1]].map(p=>{const z=real(...p);return xy([O[0]+z[0],O[1]+z[1]])}).join('L')+'Z" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="7 5"/>'
 const n=ops.split(';').length
 $('#tlWallRead').textContent=name+' · orbifold '+sign+' · '+say+' Each block contains '+n+(n===1?' comma.':' commas.')
})

// Penrose rhombs from half rhombs. Kind 0 is half of a thin rhomb and kind 1 half of a thick one.
const gold=(1+Math.sqrt(5))/2
sliders('#tlPenSet',[['Rounds of inflation',0,6,1,3]],k=>{
 const mix=(a,b)=>[a[0]+(b[0]-a[0])/gold,a[1]+(b[1]-a[1])/gold],O=[0,0]
 let list=Array.from({length:10},(_,i)=>{const p=j=>[390*Math.cos((2*j-1)*Math.PI/10),390*Math.sin((2*j-1)*Math.PI/10)],b=p(i),c=p(i+1);return i%2?[0,O,b,c]:[0,O,c,b]})
 for(let i=0;i<k;i++)list=list.flatMap(([t,A,B,C])=>{
  if(!t){const P=mix(A,B);return [[0,C,P,B],[1,P,C,A]]}
  const Q=mix(B,A),R=mix(B,C);return [[1,R,C,A],[1,Q,R,B],[0,R,Q,A]]
 })
 const S=p=>[310+p[0],210+p[1]],seen=list.filter(([,...p])=>p.some(q=>Math.abs(q[0])<340&&Math.abs(q[1])<240))
 $('#tlPenArt').innerHTML='<g>'+[0,1].map(t=>'<path fill="var(--'+(t?'tint':'neg')+')" stroke="var(--'+(t?'tint':'neg')+')" stroke-width=".8" d="'+seen.filter(x=>x[0]===t).map(([,A,B,C])=>'M'+xy(S(A))+'L'+xy(S(B))+'L'+xy(S(C))+'Z').join('')+'"/>').join('')+'<path fill="none" stroke="var(--ink)" stroke-width="'+(k>4?.8:1.5)+'" stroke-linejoin="round" d="'+seen.map(([,A,B,C])=>'M'+xy(S(B))+'L'+xy(S(A))+'L'+xy(S(C))).join('')+'"/></g>'
 const thin=list.filter(x=>!x[0]).length/2,thick=list.length/2-thin
 $('#tlPenRead').textContent='Thick (light): '+commas(thick)+' · thin (dark): '+commas(thin)+' · ratio '+round(thick/thin,4)
})

// Truchet tiles.
let truTile=0,truRule=0,truSeed=3
const truSay=['Every square has the same orientation.','Orientations alternate along rows and columns.','Four orientations take turns in blocks of 2 by 2.','Each square was turned by chance.']
function showTru(){
 const next=chance(truSeed),n=40;let art='',arcs=''
 for(let j=0;j<10;j++)for(let i=0;i<16;i++){
  const t=[0,2*((i+j)%2),[[0,1],[3,2]][j%2][i%2],Math.floor(next()*4)][truRule],x=i*n-10,y=j*n-10
  if(truTile===0){const c=[[x,y],[x+n,y],[x+n,y+n],[x,y+n]];art+='M'+[c[t],c[(t+1)%4],c[(t+2)%4]].map(xy).join('L')+'Z'}
  else arcs+=(truRule===2?t<2:truRule===1?t:t%2)?'M'+(x+n/2)+' '+y+'A20 20 0 0 1 '+x+' '+(y+n/2)+'M'+(x+n)+' '+(y+n/2)+'A20 20 0 0 0 '+(x+n/2)+' '+(y+n):'M'+(x+n/2)+' '+y+'A20 20 0 0 0 '+(x+n)+' '+(y+n/2)+'M'+x+' '+(y+n/2)+'A20 20 0 0 1 '+(x+n/2)+' '+(y+n)
 }
 $('#tlTruArt').innerHTML='<rect width="620" height="380" fill="var(--soft)"/>'+(truTile?'<path d="'+arcs+'" fill="none" stroke="var(--red)" stroke-width="7"/>':'<path d="'+art+'" fill="var(--neg)"/>')
 $('#tlTruRead').textContent=truSay[truRule]+(truRule===3?' With '+(truTile?'two':'four')+' choices for each of 160 squares there are '+(truTile?'2':'4')+' to the power 160 patterns.':' The pattern repeats.')
}
bank('#tlTruTile',['Diagonal tile','Quarter-circle tile'],i=>{truTile=i;showTru()})
bank('#tlTruRule',['All alike','Alternate','Blocks of four','By chance'],i=>{truRule=i;showTru()},3)
$('#tlTruNew').onclick=()=>{truSeed++;truRule=3;$$('#tlTruRule button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===3)));showTru()}

// Voronoi cells by cutting a large square with perpendicular bisectors.
let vorSeed=1,vorJ=0,vorGap=62,vorView=0
function cell(sites,i){
 const s=sites[i];let P=[[-900,-900],[1500,-900],[1500,1300],[-900,1300]].map(p=>[p,-1])
 const order=sites.map((q,j)=>[Math.hypot(q[0]-s[0],q[1]-s[1]),j]).sort((a,b)=>a[0]-b[0])
 for(const [d,j] of order){
  if(j===i)continue
  if(d>2*Math.max(...P.map(([p])=>Math.hypot(p[0]-s[0],p[1]-s[1]))))break
  const q=sites[j],m=[(s[0]+q[0])/2,(s[1]+q[1])/2],n=[q[0]-s[0],q[1]-s[1]],f=p=>(p[0]-m[0])*n[0]+(p[1]-m[1])*n[1],out=[]
  P.forEach(([p,k],a)=>{
   // Each entry is a corner and the site across the side that begins there.
   const r=P[(a+1)%P.length][0],u=f(p),v=f(r)
   if(u<=0)out.push([p,k])
   if((u<0&&v>0)||(u>0&&v<0)){const t=u/(u-v),x=[p[0]+t*(r[0]-p[0]),p[1]+t*(r[1]-p[1])];out.push([x,u<0?j:k])}
   else if(u===0&&v>0)out[out.length-1][1]=j
  })
  P=out
 }
 return P.filter(([p],a)=>{const r=P[(a+1)%P.length][0];return Math.hypot(p[0]-r[0],p[1]-r[1])>.05})
}
function showVor(){
 const next=chance(vorSeed),sites=[]
 for(let y=-2*vorGap+190%vorGap;y<380+2.5*vorGap;y+=vorGap)for(let x=-2*vorGap+310%vorGap;x<620+2.5*vorGap;x+=vorGap)sites.push([x+(next()-.5)*2*vorJ*vorGap,y+(next()-.5)*2*vorJ*vorGap])
 let art='',links='',total=0,count=0;const tally={}
 sites.forEach((s,i)=>{
  const P=cell(sites,i),inside=s[0]>0&&s[0]<620&&s[1]>0&&s[1]<380
  art+=shape(P.map(p=>p[0]),P.length===6?'soft':'tint','ink',1.5)
  if(vorView)P.forEach(([,j])=>{if(j>i)links+='M'+xy(s)+'L'+xy(sites[j])})
  if(inside){total+=P.length;count++;tally[P.length]=(tally[P.length]||0)+1}
 })
 $('#tlVorArt').innerHTML=art+(vorView?'<path d="'+links+'" stroke="var(--neg)" stroke-width="2" fill="none"/>':'')+sites.map(s=>dot(s,4)).join('')
 $('#tlVorRead').textContent=count+' cells · average number of sides '+round(total/count,2)+' · '+Object.keys(tally).map(k=>tally[k]+' with '+k).join(', ')
}
bank('#tlVorView',['Cells','Cells and triangles'],i=>{vorView=i;showVor()})
sliders('#tlVorSet',[['Disturbance',0,1,.02,0],['Distance in the grid',45,100,1,62]],(j,g)=>{vorJ=j;vorGap=g;showVor()})
$('#tlVorNew').onclick=()=>{vorSeed++;if(!vorJ){vorJ=.4;$('#tlVorSetParam0').value='.4';$('#tlVorSetParam0Value').textContent='0.4'}showVor()}

// Regular tilings {p,q} grown by reflecting polygons in their sides. K is the sign of the curvature.
function growRegular(p,q){
 const K=Math.sign(4-(p-2)*(q-2)),at=(r,t)=>K>0?[Math.sin(r)*Math.cos(t),Math.sin(r)*Math.sin(t),Math.cos(r)]:K<0?[Math.sinh(r)*Math.cos(t),Math.sinh(r)*Math.sin(t),Math.cosh(r)]:[r*Math.cos(t),r*Math.sin(t),1]
 const c=1/(Math.tan(Math.PI/p)*Math.tan(Math.PI/q)),r=K>0?Math.acos(c):K<0?Math.acosh(c):36/Math.sin(Math.PI/p),turn=p%2?Math.PI/2:Math.PI/2+Math.PI/p
 const first=Array.from({length:p},(_,k)=>at(r,turn+TAU*k/p)),dotK=(a,b)=>a[0]*b[0]+a[1]*b[1]+K*a[2]*b[2]
 const mirror=(a,b)=>{
  if(!K){const d=[b[0]-a[0],b[1]-a[1]],l=d[0]**2+d[1]**2;return x=>{const t=((x[0]-a[0])*d[0]+(x[1]-a[1])*d[1])/l;return [2*(a[0]+t*d[0])-x[0],2*(a[1]+t*d[1])-x[1],1]}}
  const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],K*(a[0]*b[1]-a[1]*b[0])],l=dotK(n,n);return x=>{const t=2*dotK(x,n)/l;return [x[0]-t*n[0],x[1]-t*n[1],x[2]-t*n[2]]}
 }
 const key=m=>m.map(v=>Math.round(v*50)).join(),tiles=[[[0,0,1],first]],seen=new Set([key([0,0,1])])
 for(let i=0;i<tiles.length&&tiles.length<900;i++){
  const [m,P]=tiles[i]
  for(let k=0;k<p;k++){
   const f=mirror(P[k],P[(k+1)%p]),c2=f(m),id=key(c2)
   if(seen.has(id)||(K<0&&c2[2]>38)||(!K&&(Math.abs(c2[0])>400||Math.abs(c2[1])>300)))continue
   seen.add(id);tiles.push([c2,P.map(f)])
  }
 }
 return {K,tiles,side:K>0?Math.acos(dotK(first[0],first[1])):K<0?Math.acosh(-dotK(first[0],first[1])):null}
}
sliders('#tlPqSet',[['Sides of each polygon, p',3,9,1,5],['Polygons at each vertex, q',3,9,1,3]],(p,q)=>{
 const {K,tiles,side}=growRegular(p,q),R=200,O=[310,210]
 const tip=([x,y,z])=>{const a=p+q===6?.95:.42,b=.3,y1=y*Math.cos(a)-z*Math.sin(a),z1=y*Math.sin(a)+z*Math.cos(a);return [x*Math.cos(b)+z1*Math.sin(b),y1,z1*Math.cos(b)-x*Math.sin(b)]}
 const flat=v=>{
  if(!K)return [O[0]+v[0],O[1]-v[1]]
  if(K<0)return [O[0]+R*v[0]/(1+v[2]),O[1]-R*v[1]/(1+v[2])]
  const [x,y,z]=tip(v),s=z<0?1/Math.max(1e-9,Math.hypot(x,y)):1;return [O[0]+R*x*s,O[1]-R*y*s]
 }
 const path=P=>P.flatMap((a,k)=>{const b=P[(k+1)%p],n=K>0?40:K?10:1;return Array.from({length:n},(_,i)=>{const t=i/n,m=[0,1,2].map(j=>a[j]*(1-t)+b[j]*t),l=K?Math.sqrt(Math.abs(m[0]**2+m[1]**2+K*m[2]**2)):1;return m.map(v=>v/l)})})
 let art=K?'<circle cx="310" cy="210" r="200" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"'+(K<0?' stroke-dasharray="6 5"':'')+'/>':''
 tiles.map(([m,P],i)=>[P,i,K>0?tip(m)[2]:0]).sort((a,b)=>a[2]-b[2]).forEach(([P,i])=>{const pts=path(P);if(K>0&&pts.every(v=>tip(v)[2]<=0))return;art+=shape(pts.map(flat),i?'soft':'tint',i?'ink':'red',K<0&&i>60?.7:i?1.6:2.5)})
 $('#tlPqArt').innerHTML=art
 const product=(p-2)*(q-2),area=Math.abs(p*TAU/q-(p-2)*Math.PI)
 $('#tlPqRead').textContent='{'+p+','+q+'} · ('+p+' − 2) × ('+q+' − 2) = '+product+' · '+(K>0?'sphere, '+tiles.length+' tiles, each with area '+round(area,3)+' on a sphere of radius 1.':K<0?'hyperbolic plane. Each tile has area '+round(area,3)+' and sides of length '+round(side,3)+' when K = −1.':'flat plane. The tiles can have any size.')+' Each corner has '+trim(360/q)+'°, and in the plane it would have '+trim(angleOf(p))+'°.'
})

// Regular solids around an edge: name, first two numbers of the symbol, flat angle, angle when the corners reach infinity.
const solids=[['Tetrahedron','3,3',Math.acos(1/3),60],['Cube','4,3',Math.PI/2,60],['Octahedron','3,4',Math.acos(-1/3),90],['Dodecahedron','5,3',Math.acos(-1/Math.sqrt(5)),60],['Icosahedron','3,5',Math.acos(-Math.sqrt(5)/3),108]]
let solid=0,edgeN=5
function showEdge(){
 const [name,sym,t,ideal]=solids[solid],deg=t*180/Math.PI,O=[310,160],R=135,need=360/edgeN;let art=''
 for(let k=0;k<edgeN;k++){
  const a=k*t-Math.PI/2,b=a+t,over=(k+1)*deg>360.01,arc=Array.from({length:13},(_,i)=>[O[0]+R*Math.cos(a+(b-a)*i/12),O[1]+R*Math.sin(a+(b-a)*i/12)])
  art+=shape([O,...arc],over?'red':'soft','ink',2,over?' fill-opacity=".35"':'')
 }
 $('#tlEdgeArt').innerHTML=art+dot(O)
 const total=deg*edgeN,where=Math.abs(total-360)<.01?'They fill flat space.':total<360?'They would have to swell to '+trim(need)+'°, which happens in S³.':Math.abs(need-ideal)<.01?'They would have to shrink to '+trim(need)+'°, which happens in hyperbolic space when all corners lie at infinity.':need>ideal?'They would have to shrink to '+trim(need)+'°, which happens in hyperbolic space.':'Even in hyperbolic space the corners would lie beyond infinity, so no cells of finite size exist.'
 $('#tlEdgeRead').textContent=edgeN+' × '+round(deg,2)+'° = '+round(total,1)+'° · '+(Math.abs(total-360)<.01?'an exact fit':total<360?'a gap of '+round(360-total,1)+'°':'an overlap of '+round(total-360,1)+'°')+' · symbol {'+sym+','+edgeN+'}. '+where
}
bank('#tlEdgeSolid',solids.map(s=>s[0]),i=>{solid=i;showEdge()})
sliders('#tlEdgeSet',[['Solids around the edge',3,7,1,5]],n=>{edgeN=n;showEdge()})

// A walk in Nil. A step along y climbs by the present x.
sliders('#tlNilSet',[['Steps along x',1,6,1,3],['Steps along y',1,6,1,3]],(m,n)=>{
 const pts=[[0,0]];let x=0,z=0
 for(const [dx,dy,count] of [[1,0,m],[0,1,n],[-1,0,m],[0,-1,n]])for(let i=0;i<count;i++){z+=x*dy;x+=dx;pts.push([pts.length,z])}
 plotChart('#tlNilArt',[['Height',pts,'red']],[0,2*(m+n),0,Math.max(4,m*n)],'steps walked','stories')
 $('#tlNilRead').textContent='Along x, then y, then back and back. You stand over the starting point, '+m+' × '+n+' = '+z+(z===1?' story':' stories')+' higher. The path encloses an area of '+m*n+'.'
})

askSeries('tlCase',[
 ['A lopsided quadrilateral should cover a wall.',0,'Half-turns around the midpoints of the sides always work for four sides. The two diagonals are the translations.'],
 ['A convex nine-sided stone should cover a square, without any other shape.',2,'Nine corners average 140°. Points where corners meet allow at most 120°. The average rules it out.'],
 ['A shape can be cut into four half-sized copies of itself. Does it cover the plane?',1,'Enlarging again and again gives patches of every size, and the extension theorem does the rest.'],
 ['Regular octagons should cover a hyperbolic floor, three at each vertex.',3,'Shrink the corners from 135° to 120° by choosing the size, then use Poincaré’s theorem. There is no lattice of whole-number steps and no inflation in the hyperbolic plane.'],
 ['Seventeen T-shaped pieces of four squares should cover a board of 4 by 17.',2,'Color the board like a chessboard. It has 34 dark squares. Each T covers an odd number of them, and 17 odd numbers add up to an odd number.'],
 ['A parallelogram should cover the plane.',0,'Its two sides are the translations. Rounding down gives every point an address.']
],['Lattice or half-turns','Growing patches','Obstruction by counting','Gluing by angles'],'Choose the method you would try first.')
;(function(){
 const show=(key,s)=>$('#ut'+key).textContent=s
 let p=3,q=6,op=0
 function report(){
  const delta=2*p+2*q-p*q
  show('Sum',(delta>0?'Spherical':delta?'Hyperbolic':'Euclidean')+' · angle excess '+round(90*delta/(p*q),2)+'°')
  const faces=[Array(q).fill(p),[q,p*2,p*2],[p,q,p,q],[p,2*q,2*q],Array(p).fill(q),[p,4,q,4],[4,2*p,2*q],[3,3,p,3,q]][op]
  show('Result',faces.join(' . ')+' · '+faces.length+' faces · κ = '+round(1-faces.length/2+faces.reduce((s,n)=>s+1/n,0),5))
 }
 sliders('#utOrders',[['Order p',3,12,1,3],['Order q',3,12,1,6]],(a,b)=>{p=a;q=b;report()})
 bank('#utOps',['Parent','Truncate','Rectify','Bitruncate','Dual','Cantellate','Omnitruncate','Snub'],i=>{op=i;report()})
 const poly=(pts,c,fill='none')=>'<polygon points="'+pts.map(v=>v.join(',')).join(' ')+'" stroke="var(--'+c+')" stroke-width="2" fill="'+fill+'" fill-opacity=".25" stroke-linejoin="round"/>'
 sliders('#utWalk',[['Dots',3,18,1,8],['Requested step',1,17,1,3]],(n,k)=>{
  const d=Math.min(n-1,k),points=[],seen=new Set(),cycles=[]
  let g=''
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n,x=Math.sin(a),y=-Math.cos(a)
   points.push([210+120*x,160+120*y])
   g+='<text x="'+(210+140*x)+'" y="'+(166+140*y)+'" text-anchor="middle" fill="var(--ink)">'+i+'</text>'
  }
  for(let i=0;i<n;i++)if(!seen.has(i)){
   let j=i,walk=[]
   do{seen.add(j);walk.push(j);j=(j+d)%n}while(j!==i)
   cycles.push(walk)
   g+=poly(walk.map(j=>points[j]),i?'neg':'red')
  }
  $('#utStar').innerHTML=g
  show('Cycles','Step '+d+(d!==k?' (limited to one less than the dot count)':'')+' · '+cycles.length+' closed walk'+(cycles.length===1?'':'s')+' · '+cycles.map(a=>[...a,a[0]].join(' → ')).join(' / ')+(2*d===n?' · Each segment is retraced.':''))
 })
 const iso=([x,y,z])=>[156+111*(x-y),149+56*(x+y)-126*z]
 const front=([x,y,z])=>[471+164*(x-y)/Math.sqrt(2),154+164*(x+y-2*z)/Math.sqrt(6)]
 sliders('#utSlice',[['Coordinate sum',0,3,.05,1.5]],t=>{
  const points=new Map()
  let g=''
  for(let i=0;i<3;i++)for(let a=0;a<=1;a++)for(let b=0;b<=1;b++){
   const point=u=>[u,a,b].map((v,k,list)=>list[(i+k)%3])
   const u=t-a-b
   if(u>=0&&u<=1)points.set(point(u).join(),point(u))
   g+='<path d="M'+iso(point(0))+'L'+iso(point(1))+'" stroke="var(--muted)" fill="none"/>'
  }
  const angle=v=>{const [x,y]=front(v);return Math.atan2(y-154,x-471)}
  const vs=[...points.values()].sort((a,b)=>angle(a)-angle(b))
  for(const project of [iso,front]){
   if(vs.length>1)g+=poly(vs.map(project),'red','var(--red)')
   for(const [x,y] of vs.map(project))g+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="var(--red)"/>'
  }
  $('#utCut').innerHTML=g
  const u=Math.min(t,3-t),area=Math.sqrt(3)/2*(u*u-3*Math.max(0,u-1)**2)
  show('Area',(vs.length===1?'Point':vs.length===3?'Triangle':t===1.5?'Regular hexagon':'Hexagon')+' · area '+round(area,4)+(u>1?' · alternating lengths '+round((u-1)*Math.SQRT2)+' and '+round((2-u)*Math.SQRT2):''))
 })
})();
;(function(){
 // A frame that never turns and a pointer that turns by the same angle in every layer (S³ × E).
 const angles=[['1/5 turn',1/5],['3/8 turn',3/8],['55/144 turn',55/144],['Golden angle',(3-Math.sqrt(5))/2],['√2 − 1 turn',Math.SQRT2-1]]
 let turn=angles[0][1],shift=1
 function stack(left,first,name){
  let g='<text x="'+(left+120)+'" y="22" text-anchor="middle" fill="var(--ink)">'+name+'</text>'
  for(let i=0;i<8;i++){
   const y=300-36*i,a=2*Math.PI*turn*(first+i),x=left+120,c=15*Math.cos(a),s=15*Math.sin(a)
   g+='<rect x="'+left+'" y="'+(y-18)+'" width="240" height="36" fill="var(--paper)" stroke="var(--muted)"/><path d="M'+(left+22)+' '+y+'h44m-9 -5l9 5l-9 5" fill="none" stroke="var(--ink)" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="17" fill="var(--node)" stroke="var(--muted)"/><path d="M'+(x-c)+' '+(y+s)+'L'+(x+c)+' '+(y-s)+'" stroke="var(--red)" stroke-width="3"/><circle cx="'+(x+c)+'" cy="'+(y-s)+'" r="4.5" fill="var(--red)"/>'
  }
  return g
 }
 function draw(){
  $('#tlRodDraw').innerHTML=stack(50,0,'Tiling')+stack(330,shift,'After the shift')
  const part=turn*shift%1,miss=Math.min(part,1-part)*360
  $('#tlRodRead').textContent=shift+(shift===1?' layer':' layers')+' · '+(miss<1e-6?'Every pointer agrees again. This shift is a symmetry.':'Every pointer is off by '+(miss<.01?miss.toFixed(5):round(miss,2))+'°. This shift is not a symmetry.')
 }
 bank('#tlRodPick',angles.map(a=>a[0]),i=>{turn=angles[i][1];draw()})
 sliders('#tlRodSet',[['Shift in layers',1,150,1,1]],k=>{shift=k;draw()})
})();
;(function(){
 // Each boundary has an integer position in units of 1/q, even for unreduced p/q.
 function gcd(a,b){return b?gcd(b,a%b):a}
 sliders('#tlStack',[['Numerator p',1,8,1,3],['Denominator q',1,6,1,2],['Inserts per turn t',1,8,1,4]],(p,q,t)=>{
  const period=p*t/gcd(p*t,q),count=period*q/p,first=p/gcd(p,q)
  const X=h=>100+62*h
  function label(x,y,s){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="var(--ink)" font-size="15">'+s+'</text>'}
  let g=label(45,54,'Frames')+label(45,114,'Inserts')
  for(let h=period;h<=8;h+=period)g+=line([[X(h),28],[X(h),134]],'muted',2,'4 3')
  for(const [step,y,color] of [[q,49,'ink'],[p,109,'red']]){
   g+=line([[X(0),y],[X(8),y]],color,2)
   for(let i=0;i*step<=8*q;i++){
    const x=X(i*step/q)
    g+=line([[x,y-12],[x,y+12]],color,1.5)
    if(y===49)g+=label(x,20,i)
    else if(i%t===0)g+=dot([x,y],4,color)
   }
  }
  $('#tlStackDraw').innerHTML=g
  $('#tlStackRead').textContent='The boundaries first meet again at height '+first+'. The first common period is '+period+' ('+count+(count===1?' insert':' inserts')+' and '+period+(period===1?' frame':' frames')+').'
 })
})();
;(function(){
 // Integer ratios keep even the depth-86 witness exact. BigInt division
 // truncates toward zero, so negative box indices need a true floor.
 const slopes=[[1n,1n]]
 for(let n=0;n<129;n++){
  const [a,b]=slopes[n]
  slopes.push([a*(3n*a<4n*b?5n:3n),4n*b])
 }
 function floorAt(depth,i){
  const [a,b]=slopes[depth],x=BigInt(i)*a
  return Number(x<0n?(x-b+1n)/b:x/b)
 }
 const digit=(depth,i)=>floorAt(depth,i+1)-floorAt(depth,i)
 const word=(depth,i)=>[0,1,2,3].map(j=>digit(depth+1,4*i+j))
 sliders('#tlChildren',[['Depth',0,127,1,0],['Box number',-32,31,1,0]],(depth,i)=>{
  const [a,b]=slopes[depth],k=3n*a<4n*b?5:3
  const carry=j=>floorAt(depth+1,4*j)-k*floorAt(depth,j)
  const left=carry(i),right=carry(i+1),parent=digit(depth,i)
  const children=word(depth,i)
  const grandchildren=children.map((_,j)=>word(depth+1,4*i+j).join(''))
  function label(x,y,s,color='ink'){
   return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="19" fill="var(--'+color+')">'+s+'</text>'
  }
  let g=shape([[90,12],[530,12],[530,92],[90,92]])+label(310,45,'Parent digit '+parent)+label(310,73,'Multiplier '+k)
  g+=label(46,46,'Left')+label(46,73,left,'red')+label(574,46,'Right')+label(574,73,right,'red')
  children.forEach((d,j)=>{
   const x=90+110*j
   g+=shape([[x,92],[x+110,92],[x+110,158],[x,158]],d===2?'tint':'paper')+label(x+55,132,d)
  })
  $('#tlChildrenDraw').innerHTML=g
  $('#tlChildrenRead').textContent=children.join(' + ')+' = '+k+' × '+parent+' + '+right+' − '+left+' = '+children.reduce((s,d)=>s+d,0)+'. The next box starts with carry '+right+'. Grandchildren in groups of four — '+grandchildren.join(' · ')+'.'
 })
})();
})();
