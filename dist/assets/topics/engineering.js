'use strict'
// Engineering
window.simulations.engineering={
'bridge-builder'(k){
 const {view,panel}=k.split()
 // Joints stand on a grid with 2 m between points. The deck joints lie on the row y = 0.
 const G=60,OX=70,OY=300,SPAN=6
 const X=n=>OX+n.x*G*1.5,Y=n=>OY-n.y*G
 const plans={Warren:()=>{const n=deck();for(let i=0;i<SPAN;i++)n.push({x:i+.5,y:2});const b=floor();for(let i=0;i<SPAN;i++)b.push([i,7+i],[7+i,i+1]);for(let i=0;i<SPAN-1;i++)b.push([7+i,8+i]);return [n,b]},
  Pratt:()=>{const n=deck();for(let i=1;i<SPAN;i++)n.push({x:i,y:2});const b=floor();for(let i=1;i<SPAN;i++)b.push([i,6+i]);for(let i=1;i<SPAN-1;i++)b.push([6+i,7+i]);b.push([0,7],[6,11],[7,2],[8,3],[10,3],[11,4]);return [n,b]},
  'Deck only':()=>[deck(),floor()]}
 const deck=()=>Array.from({length:7},(_,x)=>({x,y:0,deck:true})),floor=()=>Array.from({length:6},(_,i)=>[i,i+1])
 let nodes,bars,chosen=-1,result=null,cursor={x:3,y:2}
 const L=([a,b])=>Math.hypot((nodes[a].x-nodes[b].x)*3,(nodes[a].y-nodes[b].y)*2)
 const c=k.canvas(view,680,400,'A side view of the bridge. Joints are dots and beams are lines.',pen=>{
  for(let x=0;x<=12;x++)for(let y=-1;y<=4;y++)k.dot(pen,OX+x*G*.75,OY-y*G,1.7,k.color('muted'))
  pen.fillStyle=k.color('line');pen.fillRect(0,OY+14,OX+12,90);pen.fillRect(OX+6*G*1.5-12,OY+14,90,90)
  const show=result&&!result.loose
  bars.forEach((b,i)=>{
   const f=show?result.force[i]:0,use=show?result.use[i]:0,P=j=>place(j)
   k.line(pen,[P(b[0]),P(b[1])],show?(Math.abs(f)<1?k.color('muted'):f>0?k.color('red'):k.color('neg')):k.color('ink'),show?3+7*Math.min(1,use):5,show&&f<-1?[12,7]:[])
   if(show&&use>=1){const [x,y]=P(b[0]),[u,v]=P(b[1]);k.text(pen,'✕',(x+u)/2,(y+v)/2+9,k.color('ink'),'center',26,'700')}
  })
  nodes.forEach((n,i)=>{k.dot(pen,...place(i),i===chosen?10:7,i===chosen?k.color('red'):k.color('paper'),k.color('ink'))})
  if(document.activeElement===c.el){pen.strokeStyle=k.color('red');pen.lineWidth=2;pen.strokeRect(X(cursor)-14,Y(cursor)-14,28,28)}
  const s=nodes.filter(n=>n.deck);for(const n of s.slice(1,-1)){k.line(pen,[[X(n),Y(n)+16],[X(n),Y(n)+44]],k.color('ink'),2);k.line(pen,[[X(n)-6,Y(n)+36],[X(n),Y(n)+45],[X(n)+6,Y(n)+36]],k.color('ink'),2)}
  k.text(pen,'18 m',340,392,k.color('muted'),'center',14)
 })
 // The movement is drawn larger than it is, but never more than 24 units.
 const place=i=>{const n=nodes[i],m=result&&!result.loose?result.move:null;if(!m)return [X(n),Y(n)];const s=Math.min(2000,24/Math.max(1e-9,...m.map(Math.abs)));return [X(n)+m[2*i]*s,Y(n)-m[2*i+1]*s]}
 k.select(panel,'Start from',Object.keys(plans),i=>{[nodes,bars]=Object.values(plans)[i]();chosen=-1;solve()})
 const load=k.slider(panel,'Load on the deck (tonnes)',0,200,5,60,()=>solve()),area=k.slider(panel,'Steel in each beam (cm²)',5,80,1,25,()=>solve())
 const box=k.status(panel),row=k.row(panel);k.button(row,'Remove the chosen joint',()=>{if(chosen<0||nodes[chosen].deck){box.textContent='Choose a joint above or below the deck first.';return}bars=bars.filter(b=>!b.includes(chosen)).map(b=>b.map(i=>i>chosen?i-1:i));nodes.splice(chosen,1);chosen=-1;solve()})
 k.note(panel,'Click an empty grid point to add a joint. Click two joints to add or remove a beam between them. With a keyboard, use the arrow keys and Enter. Solid red beams are pulled and dashed blue beams are pushed. The movement is exaggerated.')
 function touch(x,y){
  const i=nodes.findIndex(n=>n.x===x&&n.y===y)
  if(i<0){if(nodes.length>=40)return;nodes.push({x,y});if(chosen>=0)bars.push([chosen,nodes.length-1]);chosen=nodes.length-1}
  else if(chosen<0)chosen=i
  else if(chosen===i)chosen=-1
  else{const j=bars.findIndex(b=>b.includes(i)&&b.includes(chosen));if(j>=0)bars.splice(j,1);else bars.push([chosen,i]);chosen=-1}
  solve()
 }
 c.el.tabIndex=0
 c.el.onclick=e=>{const [px,py]=c.at(e),hit=nodes.findIndex(n=>Math.hypot(X(n)-px,Y(n)-py)<18),x=hit>=0?nodes[hit].x:Math.round((px-OX)/(G*.75))/2,y=hit>=0?nodes[hit].y:Math.round((OY-py)/G);if(x<0||x>6||y<-1||y>4)return;cursor={x,y};touch(x,y)}
 c.el.onkeydown=e=>{const d={ArrowLeft:[-.5,0],ArrowRight:[.5,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(d){e.preventDefault();cursor={x:Math.max(0,Math.min(6,cursor.x+d[0])),y:Math.max(-1,Math.min(4,cursor.y+d[1]))};c.draw()}if(e.key==='Enter'||e.key===' '){e.preventDefault();touch(cursor.x,cursor.y)}}
 c.el.onfocus=c.el.onblur=()=>c.draw()
 // Direct stiffness method: one equation for each direction in which a joint can move.
 function solve(){
  const n=nodes.length*2,K=Array.from({length:n},()=>new Float64Array(n+1)),A=area.value*1e-4,E=200e9
  bars.forEach(b=>{const l=L(b),cx=(nodes[b[1]].x-nodes[b[0]].x)*3/l,cy=(nodes[b[1]].y-nodes[b[0]].y)*2/l,s=E*A/l,v=[-cx,-cy,cx,cy],id=[2*b[0],2*b[0]+1,2*b[1],2*b[1]+1];for(let i=0;i<4;i++)for(let j=0;j<4;j++)K[id[i]][id[j]]+=s*v[i]*v[j]})
  const inner=nodes.map((q,i)=>i).filter(i=>nodes[i].deck&&nodes[i].x>0&&nodes[i].x<6);for(const i of inner)K[2*i+1][n]=-load.value*9810/inner.length
  const fixed=new Set([0,1,13]);nodes.forEach((_,i)=>{if(!bars.some(b=>b.includes(i))){fixed.add(2*i);fixed.add(2*i+1)}})
  for(const f of fixed){for(let j=0;j<=n;j++)K[f][j]=0;for(let j=0;j<n;j++)K[j][f]=0;K[f][f]=1}
  let loose=false;const big=E*A/6
  for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(K[r][i])>Math.abs(K[p][i]))p=r;if(Math.abs(K[p][i])<(fixed.has(i)?.5:big*1e-7)){loose=true;break}[K[i],K[p]]=[K[p],K[i]];for(let r=0;r<n;r++)if(r!==i&&K[r][i]){const m=K[r][i]/K[i][i];for(let j=i;j<=n;j++)K[r][j]-=m*K[i][j]}}
  const steel=bars.reduce((s,b)=>s+L(b),0)*A*7850
  if(loose||!bars.length){result={loose:true};box.innerHTML='<b>This frame is loose.</b> Some joint can move without stretching a beam. Triangles make a frame stiff. A square does not.<br>Steel: '+k.commas(steel)+' kg.';c.draw();return}
  const move=K.map((r,i)=>r[n]/r[i])
  const force=bars.map(b=>{const l=L(b),cx=(nodes[b[1]].x-nodes[b[0]].x)*3/l,cy=(nodes[b[1]].y-nodes[b[0]].y)*2/l;return E*A/l*((move[2*b[1]]-move[2*b[0]])*cx+(move[2*b[1]+1]-move[2*b[0]+1])*cy)})
  // Buckling of a hollow square tube whose wall is one tenth of its width: I = 0.38 A².
  const limit=bars.map((b,i)=>force[i]>0?250e6*A:Math.min(250e6*A,Math.PI**2*E*.38*A*A/L(b)**2)),use=force.map((f,i)=>Math.abs(f)/limit[i]),w=use.indexOf(Math.max(...use))
  result={move,force,use};const sag=-Math.min(...move.filter((_,i)=>i%2))*1000
  box.innerHTML=(use[w]>=1?'<b class="simBad">The bridge fails.</b> '+use.filter(u=>u>=1).length+' beam'+(use.filter(u=>u>=1).length===1?' is':'s are')+' overloaded.':'<b>The bridge holds.</b> Its busiest beam uses '+Math.round(use[w]*100)+'% of its strength.')+' That beam is '+(force[w]>0?'pulled':'pushed')+' with '+k.commas(Math.abs(force[w])/1000)+' kN.<br>Steel: <b>'+k.commas(steel)+' kg</b>. Lowest point: '+k.round(sag,1)+' mm down.'
  c.draw()
 }
 [nodes,bars]=plans.Warren();solve()
 k.test={get result(){return result},get bars(){return bars}}
},

'moon-landing'(k){
 const {view,panel}=k.split(),g=1.62,W=700,H=460,VE=3050,DRY=6800
 let s,state,ground,pad,keys={},trail
 const c=k.canvas(view,W,H,'The lander above the surface of the Moon.',pen=>{
  pen.fillStyle='#14161d';pen.fillRect(0,0,W,H);const r=k.random(7);for(let i=0;i<70;i++){pen.globalAlpha=.3+.6*r();k.dot(pen,r()*W,r()*H*.8,.6+r(),'#fff')}pen.globalAlpha=1
  const zoom=s.y<140?3:1,wx=zoom===1?500:s.x,X=x=>W/2+(x-wx)*zoom*.68,Y=y=>H-46-y*zoom*(zoom===1?.4:.68)
  pen.fillStyle='#8b8d94';pen.beginPath();pen.moveTo(0,H);for(let i=0;i<ground.length;i++)pen.lineTo(X(i*20-200),Y(ground[i]));pen.lineTo(W,H);pen.fill()
  k.line(pen,[[X(pad-20),Y(0)],[X(pad+20),Y(0)]],'#ffd35c',5)
  if(trail.length>1)k.line(pen,trail.map(([x,y])=>[X(x),Y(y)]),'#8aa6d8',1.5,[3,6])
  pen.save();pen.translate(X(s.x),Y(s.y)-(zoom===1?6:14));pen.rotate(s.a);const z=zoom===1?.55:1.25;pen.scale(z,z)
  if(state==='fly'&&burn()&&s.fuel>0){pen.fillStyle='#ffb347';pen.beginPath();pen.moveTo(-5,9);pen.lineTo(0,18+26*burn());pen.lineTo(5,9);pen.fill()}
  pen.fillStyle=state==='crash'?'#7a5548':'#e8e4d8';pen.fillRect(-10,-12,20,13);pen.fillStyle='#d9a441';pen.fillRect(-13,1,26,8);pen.strokeStyle='#e8e4d8';pen.lineWidth=2;pen.beginPath();pen.moveTo(-11,8);pen.lineTo(-17,16);pen.moveTo(11,8);pen.lineTo(17,16);pen.stroke();pen.restore()
 })
 const throttle=k.slider(panel,'Engine power',0,100,5,0,null,v=>v+'%'),burn=()=>keys.up?1:throttle.value/100
 const row=k.row(panel),fly=k.player(row,dt=>step(dt),'Start the descent'),turn=(label,name)=>{const b=k.button(row,label,()=>{});b.onpointerdown=()=>keys[name]=true;b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[name]=false;b.onkeydown=e=>{if(e.key===' '||e.key==='Enter')keys[name]=true};b.onkeyup=b.onblur=()=>keys[name]=false}
 turn('Tilt left','left');turn('Tilt right','right');k.button(row,'New try',()=>{fly.stop();fresh()})
 const level=k.choice(panel,'Begin',['Straight above','Drifting','Fast and far'],()=>{fly.stop();fresh()}),box=k.status(panel)
 k.note(panel,'Keys work too: hold the up arrow for full power and tilt with the left and right arrows. The view moves closer below 140 m.')
 k.listen(document,'keydown',e=>{if(!fly.on||e.target.matches('input,select')&&e.key!=='ArrowUp')return;const n={ArrowUp:'up',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(n){keys[n]=true;e.preventDefault()}})
 k.listen(document,'keyup',e=>{const n={ArrowUp:'up',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(n)keys[n]=false});k.listen(window,'blur',()=>keys={})
 const height=x=>{const i=Math.max(0,Math.min(ground.length-2,(x+200)/20)),j=i|0;return ground[j]+(ground[j+1]-ground[j])*(i-j)}
 function step(dt){
  if(state!=='fly')return false
  // Steps of at most 1/60 s keep the numbers steady.
  for(let i=0;i<3;i++){const h=dt/3*1.6;if(keys.left)s.a-=.9*h;if(keys.right)s.a+=.9*h;if(!keys.left&&!keys.right)s.a*=1-.8*h;s.a=Math.max(-1,Math.min(1,s.a))
   const F=s.fuel>0?45000*burn():0,m=DRY+s.fuel;s.fuel=Math.max(0,s.fuel-F/VE*h);s.vx+=F/m*Math.sin(s.a)*h;s.vy+=(F/m*Math.cos(s.a)-g)*h;s.x+=s.vx*h;s.y+=s.vy*h;s.t+=h
   if(s.y<=height(s.x)){s.y=height(s.x);const on=Math.abs(s.x-pad)<=22,soft=-s.vy<=3&&Math.abs(s.vx)<=1.5&&Math.abs(s.a)<.2;state=soft&&on?'down':'crash';s.why=!on?'You missed the marked pad by '+Math.round(Math.abs(s.x-pad)-20)+' m.':-s.vy>3?'You came down at '+k.round(-s.vy,1)+' m/s. The legs hold up to 3 m/s.':Math.abs(s.vx)>1.5?'You slid sideways at '+k.round(Math.abs(s.vx),1)+' m/s and tipped over.':'The craft leaned too far and tipped over.';break}
  }
  if(!trail.length||Math.hypot(trail.at(-1)[0]-s.x,trail.at(-1)[1]-s.y)>9)trail.push([s.x,s.y])
  show();if(state!=='fly'){keys={};return false}if(s.y>1400||Math.abs(s.x-500)>900){state='lost';show();return false}
 }
 function show(){
  const stopAt=s.vy<0?s.vy**2/2/(45000/(DRY+s.fuel)-g):0
  box.innerHTML=(state==='down'?'<b>The craft has landed.</b> You touched down at '+k.round(-s.vy,1)+' m/s with '+k.commas(s.fuel)+' kg of fuel left.':state==='crash'?'<b class="simBad">The landing failed.</b> '+s.why:state==='lost'?'<b class="simBad">You drifted out of reach.</b>':'Height <b>'+k.commas(Math.max(0,s.y-height(s.x)))+' m</b>. Down <b>'+k.round(-s.vy,1)+'</b> m/s, sideways '+k.round(s.vx,1)+' m/s, '+k.commas(Math.abs(s.x-pad))+' m '+(s.x<pad?'left':'right')+' of the pad.<br>Fuel '+k.commas(s.fuel)+' kg. Full power would need '+k.commas(stopAt)+' m to stop the fall.');c.draw()
 }
 function fresh(){keys={};const r=k.random(Date.now());pad=[500,440,640][level.value];ground=Array.from({length:71},(_,i)=>{const d=Math.abs(i*20-200-pad);return d<45?0:Math.min(1,(d-40)/90)*22*r()});s={x:[500,250,60][level.value],y:900,vx:[0,14,34][level.value],vy:[-8,-14,-26][level.value],a:0,fuel:[1100,1150,1250][level.value],t:0};state='fly';trail=[];throttle.value=0;show()}
 fresh();k.test={step,get s(){return s},get state(){return state},throttle}
},

'steady-drone'(k){
 const {view,panel}=k.split();let y,v,f,sum,t,log,wind
 const c=k.canvas(view,680,430,'A drone at the left and a chart of its height over time at the right.',pen=>{
  const Y=h=>380-h*22;pen.fillStyle=k.color('line');pen.fillRect(0,380,150,50);k.line(pen,[[10,Y(10)],[140,Y(10)]],k.color('neg'),2,[7,6])
  const h=Math.min(16.6,y);k.line(pen,[[40,Y(h)-9],[110,Y(h)-9]],k.color('ink'),4);pen.fillStyle=k.color('red');pen.beginPath();pen.roundRect(58,Y(h)-14,34,14,5);pen.fill();for(const x of [40,110]){k.line(pen,[[x-17,Y(h)-16],[x+17,Y(h)-16]],k.color('ink'),3)}
  pen.save();pen.translate(150,0);const [X,Z]=k.axes(pen,{x0:Math.max(0,t-20),x1:Math.max(20,t),y0:0,y1:20,w:530,h:430,xname:'Time (s)',yname:'Height (m)',digits:0});k.line(pen,[[X(Math.max(0,t-20)),Z(10)],[X(Math.max(20,t)),Z(10)]],k.color('neg'),2,[7,6]);k.line(pen,log.filter(p=>p[0]>=t-20).map(([a,b])=>[X(a),Z(Math.max(0,Math.min(20,b)))]),k.color('red'),3);pen.restore()
 })
 const P=k.slider(panel,'P: answer to the error now',0,12,.1,2,null,v=>k.round(v,1)),I=k.slider(panel,'I: answer to the error so far',0,6,.1,0,null,v=>k.round(v,1)),D=k.slider(panel,'D: answer to its speed',0,8,.1,0,null,v=>k.round(v,1))
 const row=k.row(panel),run=k.player(row,dt=>{for(let i=0;i<4;i++)step(dt/4);show()},'Fly');k.button(row,'Gust of wind',()=>{v-=5;if(!run.on)box.textContent='Press Fly first. The gust will wait.'});k.button(row,'Start over',()=>{run.stop();fresh()})
 const extra=k.choice(panel,'Hanging weight',['None','Half a kilogram'],null),box=k.status(panel)
 k.choice(panel,'Try these settings',['Only P','P and D','All three'],i=>{[[P,[4,6,6]],[I,[0,0,2]],[D,[0,4,4.5]]].forEach(([s,a])=>s.value=a[i])},-1)
 function step(h){const e=10-y;sum=Math.max(-20,Math.min(20,sum+e*h));const want=Math.max(0,Math.min(40,1.5*9.81+P.value*e+I.value*sum-D.value*v));f+=(want-f)*Math.min(1,h/.15);const m=1.5+(extra.value?.5:0);wind+=(-wind*.6+(Math.random()-.5)*14)*h;v+=(f/m-9.81+wind/m*.5-.12*v)*h;y+=v*h;if(y<0){y=0;v=Math.max(0,v)}t+=h;log.push([t,y]);if(log.length>12000)log.shift()}
 function show(){const near=log.filter(p=>p[0]>t-5),off=near.reduce((s,p)=>s+Math.abs(p[1]-10),0)/Math.max(1,near.length),lo=Math.min(...near.map(p=>p[1])),hi=Math.max(...near.map(p=>p[1]))
  box.innerHTML='Height <b>'+k.round(y,1)+' m</b>. '+(t>6?'In the last 5 seconds it was <b>'+k.round(off,2)+' m</b> away from the goal on average. '+(off<.35?'That is steady.':hi-lo>2.5&&lo<10&&hi>10?'It swings past the goal again and again. D can brake it.':off>.35&&hi-lo<1.6?'It hangs beside the goal. I can remove a lasting error.':'It is still settling.'):'It takes off from the ground.');c.draw()}
 function fresh(){y=0;v=0;f=1.5*9.81;sum=0;t=0;log=[[0,0]];wind=0;box.textContent='Press Fly. The goal is a height of 10 m.';c.draw()}
 fresh();k.test={step,P,I,D,get y(){return y}}
}
}

// The Factory: a 3D line that makes everyday products, and a floor on which the reader builds one.
// topics.py packs this file behind engineering.js.
;(function(){
'use strict'
// ---------- A small 3D painter. World units: x and y on the floor, z up. The camera has no perspective, as in an isometric drawing. ----------
const VS=`attribute vec3 p,n;uniform mat3 R;uniform vec3 s,t,rt,up,fw,eye,L;uniform vec2 half_,taper;uniform float flat_;varying vec3 vn;
void main(){float k=mix(taper.x,taper.y,p.z);vec3 q=R*(vec3(p.xy*k,p.z)*s)+t;
vec3 m=vec3(n.xy,n.z+(taper.x-taper.y)*length(n.xy)*s.x/s.z);vn=normalize(R*(m/vec3(s.xy,1.)*vec3(s.x,s.x,1.)));
if(flat_>.5)q=vec3(q.xy-L.xy*q.z/L.z,.012);vec3 d=q-eye;gl_Position=vec4(dot(d,rt)/half_.x,dot(d,up)/half_.y,dot(d,fw)/90.,1.);}`
const FS=`precision highp float;uniform vec4 c;uniform vec3 L,fw;uniform float glow,shine,flat_;varying vec3 vn;
void main(){if(flat_>.5){gl_FragColor=c;return;}vec3 n=normalize(vn);float d=max(dot(n,L),0.),h=max(dot(n,normalize(L-fw)),0.);
vec3 q=c.rgb*mix(.56+.12*n.z+.42*d,1.,glow)+vec3(shine*pow(h,24.));gl_FragColor=vec4(q*c.a,c.a);}`
function meshes(){
 const out={},T=Math.PI*2
 const cube=[];for(const [n,a,b] of [[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]])
  for(const [u,v] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,-.5],[.5,.5],[-.5,.5]])cube.push(...[0,1,2].map(i=>n[i]*.5+a[i]*u+b[i]*v+(i===2?.5:0)),...n)
 out.box=cube
 const tube=(m,flat)=>{const v=[];for(let i=0;i<m;i++){const a=i/m*T,b=(i+1)/m*T,A=[Math.cos(a),Math.sin(a)],B=[Math.cos(b),Math.sin(b)],M=[Math.cos((a+b)/2),Math.sin((a+b)/2)],na=flat?M:A,nb=flat?M:B
   v.push(...A,0,...na,0,...B,0,...nb,0,...B,1,...nb,0,...A,0,...na,0,...B,1,...nb,0,...A,1,...na,0)
   v.push(0,0,1,0,0,1,...A,1,0,0,1,...B,1,0,0,1,0,0,0,0,0,-1,...B,0,0,0,-1,...A,0,0,0,-1)}return v}
 out.cyl=tube(28);out.hex=tube(6,true)
 const ball=[],at=(i,j)=>{const a=i/16*T,b=j/10*Math.PI;return [Math.cos(a)*Math.sin(b),Math.sin(a)*Math.sin(b),-Math.cos(b)]}
 for(let i=0;i<16;i++)for(let j=0;j<10;j++)for(const q of [at(i,j),at(i+1,j),at(i+1,j+1),at(i,j),at(i+1,j+1),at(i,j+1)])ball.push(...q.slice(0,2),q[2]/2+.5,...q)
 out.ball=ball
 return out
}
function painter(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:false})
 if(!gl)return null
 let U,buf,prog
 const setup=()=>{
  prog=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(prog,h)}
  gl.bindAttribLocation(prog,0,'p');gl.bindAttribLocation(prog,1,'n');gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog)
  U={};for(const n of ['R','s','t','rt','up','fw','eye','L','half_','taper','flat_','c','glow','shine'])U[n]=gl.getUniformLocation(prog,n)
  buf={};for(const [k,v] of Object.entries(meshes())){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);buf[k]={b,n:v.length/6}}
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 }
 setup()
 // Drawing calls are collected first, because shadows go under everything and glass goes over it.
 let list=[],base={x:0,y:0,z:0,r:0,k:1}
 function add(mesh,x,y,z,sx,sy,sz,c,o={}){
  const b=base,C=Math.cos(b.r),S=Math.sin(b.r)
  const R0=o.ax==='x'?[0,0,-1, 0,1,0, 1,0,0]:o.ax==='y'?[1,0,0, 0,0,-1, 0,1,0]:null // columns
  const turn=o.rot||0,tc=Math.cos(turn),ts=Math.sin(turn)
  let R=R0||[tc,ts,0,-ts,tc,0,0,0,1]
  if(o.spin&&R0){const c2=Math.cos(o.spin),s2=Math.sin(o.spin),a=R.slice(0,3),d=R.slice(3,6);R=[...a.map((v,i)=>v*c2+d[i]*s2),...a.map((v,i)=>-v*s2+d[i]*c2),...R.slice(6)]}
  const G=[0,3,6].flatMap(i=>[R[i]*C-R[i+1]*S,R[i]*S+R[i+1]*C,R[i+2]])
  // A lying cylinder is placed by its middle, a standing one by its foot.
  let px=x,py=y;if(o.ax==='x')px-=sz/2;if(o.ax==='y')py-=sz/2
  list.push({m:mesh,R:G,s:[sx*b.k,sy*b.k,sz*b.k],t:[b.x+(px*C-py*S)*b.k,b.y+(px*S+py*C)*b.k,b.z+z*b.k],c,a:o.a??1,glow:o.glow||0,shine:o.shine||0,tp:[1,o.r2??1],no:o.noShadow})
 }
 const g={
  gl,box:(x,y,z,sx,sy,sz,c,o)=>add('box',x,y,z,sx,sy,sz,c,o),
  cyl:(x,y,z,r,h,c,o)=>add(o?.six?'hex':'cyl',x,y,z,r,r,h,c,o),
  ball:(x,y,z,r,c,o)=>add('ball',x,y,z,r,r,(o?.h??2*r),c,o),
  put(x,y,z,r,k,fn){const old=base,C=Math.cos(old.r),S=Math.sin(old.r);base={x:old.x+(x*C-y*S)*old.k,y:old.y+(x*S+y*C)*old.k,z:old.z+z*old.k,r:old.r+r,k:old.k*k};fn();base=old},
  show(cam,colors){
   if(gl.isContextLost()){list=[];return}
   const f=v=>gl.uniform3fv(U[v[0]],v[1]),L=[-.42,-.5,.757]
   gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(...colors.back,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   f(['rt',cam.rt]);f(['up',cam.up]);f(['fw',cam.fw]);f(['eye',cam.eye]);f(['L',L]);gl.uniform2f(U.half_,cam.hw,cam.hh)
   let last='';const one=(d,flat)=>{
    if(d.m!==last){last=d.m;gl.bindBuffer(gl.ARRAY_BUFFER,buf[d.m].b);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12)}
    gl.uniformMatrix3fv(U.R,false,d.R);gl.uniform3fv(U.s,d.s);gl.uniform3fv(U.t,d.t);gl.uniform2fv(U.taper,d.tp)
    if(!flat){gl.uniform4f(U.c,d.c[0],d.c[1],d.c[2],d.a);gl.uniform1f(U.glow,d.glow);gl.uniform1f(U.shine,d.shine)}
    gl.drawArrays(gl.TRIANGLES,0,buf[d.m].n)}
   gl.disable(gl.BLEND);gl.uniform1f(U.flat_,1);gl.uniform4f(U.c,...colors.shade,1);list.forEach(d=>d.no||one(d,true))
   gl.uniform1f(U.flat_,0);list.forEach(d=>d.a===1&&one(d))
   gl.enable(gl.BLEND);list.forEach(d=>d.a<1&&one(d));list=[]
  },
  restore:setup
 }
 return g
}
// ---------- Camera ----------
function camera(){
 const c={x:0,y:0,yaw:Math.PI/4,pitch:.6155,span:20,
  frame(w,h){const C=Math.cos(c.yaw),S=Math.sin(c.yaw),p=Math.sin(c.pitch),q=Math.cos(c.pitch);c.w=w;c.h=h
   c.rt=[C,S,0];c.f=[-S,C,0];c.up=[-S*p,C*p,q];c.fw=[-S*q,C*q,-p];c.eye=[c.x,c.y,.6];c.hw=c.span/2;c.hh=c.span*h/w/2;return c},
  // From the world to canvas units, and from the canvas to the floor.
  see(x,y,z){const d=[x-c.x,y-c.y,z-.6],m=c.w/c.span;return [c.w/2+m*(d[0]*c.rt[0]+d[1]*c.rt[1]),c.h/2-m*(d[0]*c.up[0]+d[1]*c.up[1]+d[2]*c.up[2])]},
  floor(X,Y,z=0){const m=c.span/c.w,a=(X-c.w/2)*m,b=((c.h/2-Y)*m-(z-.6)*c.up[2])/Math.sin(c.pitch);return [c.x+a*c.rt[0]+b*c.f[0],c.y+a*c.rt[1]+b*c.f[1]]},
  // Show a box of the world, whatever the angle.
  fit(x0,y0,x1,y1,w,h,top=2.6){c.frame(w,h);let a=1e9,b=-1e9,d=1e9,e=-1e9;for(const x of [x0,x1])for(const y of [y0,y1])for(const z of [0,top]){const u=x*c.rt[0]+y*c.rt[1],v=x*c.up[0]+y*c.up[1]+z*c.up[2];a=Math.min(a,u);b=Math.max(b,u);d=Math.min(d,v);e=Math.max(e,v)}
   const span=1.04*Math.max(b-a,(e-d)*w/h),mu=(a+b)/2,mv=((d+e)/2-.6*c.up[2])/Math.sin(c.pitch);return {x:mu*c.rt[0]+mv*c.f[0],y:mu*c.rt[1]+mv*c.f[1],span}}
 };return c
}
const rgb=s=>{s=s.trim();if(s[0]==='#'){if(s.length===4)s='#'+[...s.slice(1)].map(c=>c+c).join('');return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255)}const m=s.match(/[\d.]+/g);return m?m.slice(0,3).map(v=>v/255):[.5,.5,.5]}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),wave=u=>Math.sin(Math.PI*Math.max(0,Math.min(1,u)))
// Colors of materials. They are the subject of the picture, so they do not follow the palette of the reader.
const M={silver:[.78,.8,.83],sand:[.87,.77,.56],wood:[.8,.58,.38],lead:[.25,.25,.28],yellow:[.95,.74,.2],pink:[.93,.55,.55],bean:[.5,.3,.18],dark:[.3,.17,.1],choc:[.36,.2,.12],hot:[1,.5,.12],glass:[.35,.62,.48],white:[.96,.95,.92],pulp:[.8,.72,.6],card:[.78,.62,.42],brick:[.83,.2,.16],ink:[.13,.13,.15],blue:[.2,.42,.68],foil:[.86,.75,.42],water:[.45,.68,.85]}
// ---------- Things that travel on the belt. Each receives the painter and the number of finished steps. ----------
const heap=(g,c,n=9,s=.1,h=.16)=>{for(let i=0;i<n;i++){const a=i*2.4,r=.075*Math.sqrt(i)*1.25;g.ball(Math.cos(a)*r,Math.sin(a)*r,h+(n-i)*.012,s,i%3?c:mix(c,[1,1,1],.18),{h:s*1.3})}}
const tray=(g,c,s=.86)=>{g.box(0,0,0,s,s*.86,.07,c);for(const d of [-1,1]){g.box(d*s/2,0,0,.06,s*.86,.2,c);g.box(0,d*s*.43,0,s,.06,.2,c)}}
const pot=(g,c,liquid,shine=.1)=>{g.cyl(0,0,0,.4,.4,c,{r2:1.08,shine:.2});g.cyl(0,0,.36,.385,.05,liquid,{shine,r2:1.02})}
const carton=(g,c,mark)=>{g.box(0,0,0,.86,.7,.5,M.card);g.box(0,0,.5,.87,.12,.012,mix(M.card,[1,1,1],.35));for(const y of [-.356,.356])g.box(0,y,.12,.4,.01,.22,c);mark&&mark()}
const own={name:'My product',shape:0,color:'#2f7f86'}
function shape(g,c,shine=0,z=0){
 g.put(0,0,z,0,1,()=>{
  if(own.shape===0){g.cyl(0,0,0,.26,.5,c,{shine});g.cyl(0,0,.49,.22,.02,mix(c,[0,0,0],.35));g.box(.35,0,.1,.18,.07,.06,c);g.box(.35,0,.36,.18,.07,.06,c);g.box(.42,0,.1,.06,.07,.32,c)}
  if(own.shape===1){g.cyl(0,0,0,.17,.2,c,{r2:1.7,shine});g.cyl(0,0,.2,.29,.26,c,{r2:.42,shine});g.cyl(0,0,.46,.122,.16,c,{r2:1.5,shine});g.cyl(0,0,.615,.15,.012,mix(c,[0,0,0],.4))}
  if(own.shape===2){g.cyl(0,0,.12,.17,.42,c,{shine});g.cyl(0,0,.54,.17,.3,c,{r2:.03,shine});for(let i=0;i<4;i++){const a=i*Math.PI/2;g.box(Math.cos(a)*.22,Math.sin(a)*.22,0,.18,.05,.24,c,{rot:a})}for(const y of [-.15,.15])g.ball(0,y,.36,.07,M.white)}
  if(own.shape===3){g.ball(0,0,0,.33,c,{shine})}
 })
}
const label=(g,c)=>{if(own.shape===0)g.cyl(0,0,.16,.266,.16,c);if(own.shape===1)g.cyl(0,0,.2,.295,.05,c);if(own.shape===2)g.cyl(0,0,.2,.176,.07,c);if(own.shape===3)g.cyl(0,0,.27,.332,.1,c)}
const THINGS={
 can(g,s){
  const m=M.silver,o={shine:.35}
  if(s===0){g.box(0,0,0,.95,.8,.03,m,o);g.cyl(0,0,.03,.34,.006,mix(m,[0,0,0],.18))}
  else if(s===1){g.cyl(0,0,0,.36,.2,m,o);g.cyl(0,0,.185,.33,.02,mix(m,[0,0,0],.45))}
  else{
   const h=s===2?.78:.7,c=s>=5?M.brick:s>=4?mix(m,[1,1,1],.35):m
   g.cyl(0,0,0,.2,.05,m,{r2:1.2,...o});g.cyl(0,0,.05,.24,h-.05-(s>=6?.1:0),c,o)
   if(s===2)for(let i=0;i<7;i++)g.box(Math.cos(i*.9)*.22,Math.sin(i*.9)*.22,h-.01,.07,.07,.03+.03*(i%3),m)
   if(s>=5){g.cyl(0,0,.24,.243,.17,M.white);g.cyl(0,0,.29,.246,.07,M.brick)}
   if(s>=6)g.cyl(0,0,h-.1,.24,.1,m,{r2:.8,...o})
   if(s<7)g.cyl(0,0,h-.005,s>=6?.175:.215,.012,mix(m,[0,0,0],.5));else{g.cyl(0,0,h,.2,.025,m,o);g.box(.03,0,h+.025,.13,.07,.015,mix(m,[0,0,0],.25))}
  }
 },
 bottle(g,s){
  const make=(c,o,k=1)=>{g.cyl(0,0,0,.2*k,.44*k,c,o);g.cyl(0,0,.44*k,.2*k,.16*k,c,{...o,r2:.4});g.cyl(0,0,.6*k,.08*k,.24*k,c,o);g.cyl(0,0,.8*k,.1*k,.05*k,c,o)}
  if(s===0){tray(g,M.silver);heap(g,M.sand,12,.11);g.ball(.2,.1,.14,.09,M.glass);g.ball(-.2,-.14,.14,.08,M.white)}
  else if(s===1){tray(g,M.silver);g.cyl(0,0,.06,.32,.2,mix(M.sand,M.white,.35),{r2:.2})}
  else if(s===2){g.cyl(0,0,0,.15,.36,M.hot,{glow:.85,r2:.9});g.ball(0,0,.22,.14,mix(M.hot,[1,1,.6],.4),{glow:1})}
  else if(s===3){g.cyl(0,0,0,.11,.36,M.hot,{glow:.8,r2:.85});g.cyl(0,0,.36,.075,.2,M.hot,{glow:.7});g.cyl(0,0,.52,.1,.05,M.hot,{glow:.7})}
  else if(s===4)make(M.hot,{glow:.55})
  else{make(M.glass,{a:.62,shine:s>=6?.75:.3});if(s>=7)g.cyl(0,0,.16,.204,.17,M.white)}
 },
 pencil(g,s){
  const w=.78,L=.98,n=6,Y=i=>(i-(n-1)/2)*w/n
  if(s<4){g.box(0,0,0,L,w,.09,M.wood);if(s>=1)for(let i=0;i<n;i++)g.box(0,Y(i),.088,L,.05,.006,mix(M.wood,[0,0,0],.45));if(s>=2)for(let i=0;i<n;i++)g.cyl(0,Y(i),.095,.027,L,M.lead,{ax:'x'});if(s>=3)g.box(0,0,.1,L,w,.09,mix(M.wood,[1,1,1],.12))}
  else if(s<7)for(let i=0;i<n;i++){const y=Y(i)*1.12,c=s>=5?M.yellow:M.wood;g.cyl(0,y,.06,.055,L-.16,c,{ax:'x',six:1,shine:s>=5?.25:0});g.cyl(-(L-.16)/2-.004,y,.06,.02,.012,M.lead,{ax:'x'});if(s>=6){g.cyl(.44,y,.06,.052,.07,M.silver,{ax:'x',shine:.4});g.cyl(.5,y,.06,.046,.07,M.pink,{ax:'x'})}}
  else{g.box(0,0,0,L,w*.8,.26,M.blue);g.box(0,0,.26,L*.62,w*.5,.008,M.yellow);g.cyl(-L/2-.02,.12,.13,.05,.05,M.yellow,{ax:'x',six:1})}
 },
 chocolate(g,s){
  if(s===0){tray(g,M.wood);heap(g,M.bean,14,.095)}
  if(s===1){tray(g,M.silver);heap(g,M.dark,14,.095)}
  if(s===2){tray(g,M.silver);heap(g,mix(M.dark,M.bean,.4),22,.06,.1)}
  if(s===3)pot(g,M.silver,mix(M.choc,M.bean,.7),0)
  if(s===4)pot(g,M.silver,mix(M.choc,M.bean,.25),.35)
  if(s===5)pot(g,M.silver,M.choc,.8)
  if(s===6){g.box(0,0,0,.92,.56,.07,M.choc,{shine:.2});for(let i=0;i<4;i++)for(let j=0;j<2;j++)g.box((i-1.5)*.225,(j-.5)*.27,.07,.19,.23,.05,mix(M.choc,M.bean,.15),{shine:.3})}
  if(s===7){g.box(0,0,0,.96,.6,.13,M.foil,{shine:.4});g.box(0,0,-.002,.7,.61,.137,M.blue);g.box(0,0,.135,.4,.2,.006,M.white)}
 },
 paper(g,s){
  if(s===0)for(let i=0;i<16;i++)g.box(((i*7)%5-2)*.17,((i*3)%4-1.5)*.18,.03+(i%4)*.05,.2,.1,.04,i%3?M.wood:mix(M.wood,M.white,.3),{rot:i})
  if(s===1)pot(g,M.silver,mix(M.pulp,M.wood,.5))
  if(s===2)pot(g,M.silver,M.white)
  if(s===3){g.box(0,0,0,1.02,.8,.05,mix(M.white,M.water,.45),{shine:.5});g.box(0,0,-.001,1.06,.86,.02,mix(M.water,M.white,.2),{shine:.4})}
  if(s===4)for(let i=0;i<9;i++)g.box((i-4)*.113,0,i%2?.02:0,.115,.8,.04,M.white)
  const roll=(y,w)=>{g.cyl(0,y,.27,.27,w,M.white,{ax:'y'});g.cyl(0,y,.27,.1,w+.01,M.card,{ax:'y'});g.cyl(0,y,.27,.075,w+.02,mix(M.card,[0,0,0],.6),{ax:'y'})}
  if(s===5)roll(0,.9)
  if(s===6)for(const y of [-.36,-.12,.12,.36])roll(y,.19)
  if(s===7){for(const x of [-.21,.21])for(const y of [-.21,.21])for(const z of [0,.32]){g.cyl(x,y,z,.19,.3,M.white);g.cyl(x,y,z+.295,.07,.012,M.card)}g.box(0,0,0,.86,.86,.64,M.water,{a:.25,shine:.3});for(const y of [-.435,.435])g.box(0,y,.18,.5,.006,.28,M.blue)}
 },
 brick(g,s){
  const c=M.brick,B=(z=0)=>{g.box(0,0,z,.8,.42,.24,c,{shine:.2});for(let i=0;i<4;i++)for(let j=0;j<2;j++)g.cyl((i-1.5)*.2,(j-.5)*.2,z+.24,.065,.06,c,{shine:.2})}
  if(s===0){tray(g,M.silver);heap(g,c,18,.06,.1)}
  if(s===1){g.cyl(0,0,0,.3,.14,mix(c,M.hot,.4),{glow:.5,r2:.9});g.cyl(0,0,.14,.2,.1,mix(c,M.hot,.5),{glow:.6,r2:.6})}
  if(s===2){g.box(0,0,0,.92,.54,.05,M.silver,{shine:.3});g.put(0,0,.05,0,1,()=>{g.box(0,0,0,.8,.42,.24,mix(c,M.hot,.25),{glow:.35});for(let i=0;i<4;i++)for(let j=0;j<2;j++)g.cyl((i-1.5)*.2,(j-.5)*.2,.24,.065,.06,mix(c,M.hot,.25),{glow:.35})})}
  if(s===3||s===4)B()
  if(s===4)for(const y of [-.212,.212]){g.box(-.16,y,.11,.08,.01,.09,M.ink);g.box(.16,y,.11,.08,.01,.09,M.ink);g.box(0,y,.04,.22,.01,.03,M.ink)}
  if(s===5)carton(g,c,()=>{for(const y of [-.363,.363]){g.box(-.08,y,.23,.05,.006,.05,M.white);g.box(.08,y,.23,.05,.006,.05,M.white)}})
 },
 own(g,s){
  const c=rgb(own.color),raw=[.74,.68,.62]
  if(s===0){g.box(0,0,0,.6,.5,.36,raw)}
  if(s===1)shape(g,raw);if(s===2)shape(g,mix(raw,M.white,.55));if(s===3)shape(g,c,.35);if(s===4){shape(g,c,.35);label(g,M.white)}
  if(s===5)carton(g,c)
 }
}
// ---------- Machines. The belt passes through the middle along x, 0.5 above the floor. u runs from 0 to 1 while the machine works. ----------
const body=(g,C,w=1.5,h=1.5)=>{g.box(0,.72,0,w,.42,h,C.body);g.box(0,.72,h,w+.06,.48,.06,C.dark);g.box(-w/2+.2,.505,h-.42,.2,.01,.2,C.dark);g.box(-w/2+.2,.5,h-.3,.08,.01,.05,C.accent,{glow:.6})}
const legs=(g,C,x=.7,y=.58,h=1.35)=>{for(const a of [-x,x])for(const b of [-y,y])g.box(a,b,0,.1,.1,h,C.dark)}
const MACHINE={
 press(g,C,u){body(g,C,1.3,1.9);g.box(0,.2,1.6,1.1,1.1,.3,C.accent);const d=.62*wave(u);g.cyl(0,0,1.45-d,.09,.35+d,C.metal,{shine:.4});g.cyl(0,0,1.32-d,.36,.16,C.metal,{shine:.3})},
 iron(g,C,u){body(g,C,1.5,1.7);g.box(0,.2,1.75,.9,1,.2,C.accent);const d=.5*wave(u);for(const z of [1.3,1.42,1.54])g.cyl(0,0,z,.34,.07,C.metal,{shine:.4});g.cyl(0,0,1.4-d,.13,.55+d,C.dark);for(const x of [-.55,.55])g.cyl(x,.1,0,.06,1.75,C.metal,{shine:.4})},
 saw(g,C,u,t){body(g,C,1.3,1.5);const d=.34*wave(u);g.box(0,.35,1.5-d,.24,.7,.16,C.accent);g.cyl(.16,.02,1.32-d,.34,.03,C.metal,{ax:'x',spin:t*9,shine:.6});g.cyl(.16,.02,1.32-d,.08,.08,C.dark,{ax:'x'});for(let i=0;i<8;i++){const a=i*Math.PI/4+t*9;g.box(.16,.02+Math.cos(a)*.34,1.29-d+Math.sin(a)*.34,.03,.06,.06,C.metal)}},
 spray(g,C,u,t){for(const x of [-.55,.55])g.box(x,.62,0,.14,.14,1.55,C.dark);g.box(0,.32,1.5,1.4,.86,.16,C.body);g.cyl(-.3,.95,0,.24,1.2,C.cool,{shine:.2});g.cyl(.3,.95,0,.24,1.2,C.cool,{shine:.2});for(const x of [-.36,0,.36])g.cyl(x,0,1.36,.05,.14,C.accent,{r2:1.6});if(u>0&&u<1)for(let i=0;i<18;i++){const f=(i*.618+t*1.7)%1;g.ball(((i%3)-1)*.36+Math.sin(i*5)*.12*f,Math.cos(i*7)*.3*f,1.32-f*.75,.03,C.drop,{glow:.4,noShadow:1})}},
 oven(g,C,u,t,o){const k=o?.cold?C.cool:M.hot;g.box(0,.66,0,1.75,.2,1.45,C.body);g.box(0,.36,1.45,1.75,.8,.14,C.body);for(const x of [-.55,-.18,.18,.55])g.box(x,.55,.75,.22,.03,.5,k,{glow:.55+.35*wave(u)});g.box(0,.2,1.4,1.5,.36,.05,k,{glow:.7});if(o?.cold)for(const x of [-.42,.42]){g.cyl(x,.38,1.59,.28,.12,C.dark);g.box(x,.38,1.71,.48,.08,.02,C.metal,{rot:t*6})}else{g.cyl(.5,.4,1.59,.13,.7,C.dark);g.cyl(.5,.4,2.29,.17,.06,C.accent)}},
 furnace(g,C,u){g.box(0,.75,0,1.6,.5,1.5,C.body);g.box(0,.72,.9,1.1,.5,.42,M.hot,{glow:.9});for(const x of [-.75,.75])g.box(x,.5,0,.12,.12,1.6,C.dark);g.cyl(-.45,.8,1.5,.15,.9,C.dark);g.cyl(.45,.8,1.5,.15,.6,C.dark);g.box(0,.35,1.35,.42,.9,.2,C.dark);g.cyl(0,0,1.22,.17,.18,C.metal);if(u>0&&u<.5)g.cyl(0,0,1.2-1.1*u,.09,.2,M.hot,{glow:.9})},
 mold(g,C,u){const d=.5*(1-wave(u));body(g,C,1.2,1.6);g.box(0,.25,1.55,.3,1,.14,C.accent);g.cyl(0,0,1.25-.28*wave(u),.08,.35,C.metal,{shine:.4});for(const s of [-1,1]){g.box(0,s*(.2+d*.8),.5,.6,.3,.72,C.metal,{shine:.2,a:s<0?.6:1});g.box(0,s*(.4+d*.8),.72,.16,.3,.14,C.dark)}},
 rollers(g,C,u,t,o){body(g,C,1.6,1.25);for(const s of [-.6,.6])g.box(0,s*1,0,1.45,.1,1.6,C.dark,{a:s<0?.35:1});const w=t*4*(u>0&&u<1?1:0);for(const [x,z,r,c] of [[-.42,1.2,.2,C.metal],[.02,1.24,.22,o?.ink||C.accent],[.46,1.2,.2,C.metal]]){g.cyl(x,0,z,r,1.16,c,{ax:'y',shine:.2});g.box(x+Math.cos(w)*r*.98,0,z+Math.sin(w)*r*.98-.02,.04,1.1,.04,C.dark)}},
 drum(g,C,u,t){g.box(0,.75,0,1.6,.4,.5,C.body);for(const x of [-.62,.62])g.box(x,.75,.5,.12,.3,.6,C.dark);g.cyl(0,.68,1.35,.52,1.3,C.metal,{ax:'x',shine:.25});for(let i=0;i<5;i++){const a=i*Math.PI*2/5-t*2.4*(u>0&&u<1?1:0);g.box(0,.68+Math.cos(a)*.52,1.33+Math.sin(a)*.52,1.25,.07,.05,C.accent)}g.box(0,.12,1.12,.34,.5,.08,C.dark);g.box(0,.68,.5,1,.3,.1,M.hot,{glow:.8})},
 vat(g,C,u,t,o){const q=o?.fill||M.choc;legs(g,C,.55,.95,.7);g.cyl(0,.62,.62,.62,.95,C.metal,{shine:.25});g.cyl(0,.62,1.5,.56,.09,q,{shine:.3});const a=t*3*(u>0&&u<1?1:0);g.box(0,.62,1.6,1,.08,.05,C.dark,{rot:a});g.cyl(0,.62,1.5,.05,.55,C.dark);g.box(0,.62,2.02,.26,.26,.24,C.accent);g.box(0,.05,1.15,.14,.4,.12,C.dark);g.cyl(0,-.08,1.02,.07,.2,C.dark);if(u>.25&&u<.75)g.cyl(0,-.08,.72,.04,.32,q,{shine:.3})},
 fan(g,C,u,t){body(g,C,1.4,1.2);g.box(0,.2,1.2,1.1,1.1,.12,C.dark);g.cyl(0,.15,1.32,.42,.3,C.accent,{r2:1.35});const on=u>0&&u<1;g.cyl(-.5,.5,.95,.24,.1,C.dark,{ax:'y'});g.box(-.5,.42,.93,.4,.03,.05,C.metal);if(on)for(let i=0;i<14;i++){const f=(i*.618+t)%1;g.box(-.2+f*1.1+Math.sin(i)*.1,-.35-f*.4,.85+Math.sin(f*3)*.4,.06,.03,.015,mix(M.wood,M.white,.3),{rot:i+t*3,noShadow:1})}},
 yankee(g,C,u,t){for(const s of [-1,1])g.box(0,s*.66,0,.5,.12,1.5,C.dark,{a:s<0?.45:1});g.cyl(0,0,1.62,.88,1.14,C.metal,{ax:'y',shine:.35});const a=-t*2*(u>0&&u<1?1:0);for(let i=0;i<4;i++){const b=a+i*Math.PI/2;g.box(Math.cos(b)*.86,0,1.6+Math.sin(b)*.86,.05,1.1,.05,M.white)}g.box(.72,0,.86,.3,1.1,.05,C.accent);g.box(0,.9,0,1.5,.3,1.1,C.body);g.box(0,0,2.55,1.1,1,.12,C.body)},
 robot(g,C,u,t,o){const a=u>0&&u<1?wave(u):0;g.box(.1,.95,0,1.5,.36,.55,C.body);for(let i=0;i<4;i++)g.box(-.4+i*.3,.95,.55,.18,.2,.14,o?.part||C.accent);g.cyl(-.72,.55,0,.26,.5,C.dark);const r=.9-1.35*a,q=Math.sin(Math.PI*2*Math.min(1,u))**2*.12;g.put(-.72,.55,.5,r,1,()=>{g.cyl(0,0,0,.2,.2,C.accent);g.box(.1,0,.2,.18,.18,.85,C.accent);g.box(.42,0,.98,.85,.16,.16,C.accent);g.cyl(.82,0,.55-q,.05,.5,C.metal);g.box(.82,0,.48-q,.22,.22,.08,C.dark);if(a>.05&&u<.6)g.box(.82,0,.36-q,.16,.16,.12,o?.part||C.accent)})},
 scan(g,C,u,t){g.box(0,.68,0,.5,.2,1.6,C.body);g.box(0,-.68,0,.5,.2,1.6,C.body);g.box(0,0,1.55,.6,1.56,.22,C.body);g.box(0,0,1.5,.34,.8,.05,C.cool,{glow:.8});if(u>0&&u<1)g.box(-.35+.7*u,0,.5,.03,1.1,1,C.cool,{a:.35,glow:1,noShadow:1});g.box(.0,-.79,1.1,.26,.02,.2,C.dark);g.cyl(0,-.5,1.77,.07,.14,u>0?C.accent:C.metal,{glow:.4})},
 fill(g,C,u){legs(g,C,.72,.62,1.6);g.cyl(0,.25,1.6,.62,.6,C.metal,{shine:.35});g.cyl(0,.25,2.2,.62,.1,C.accent,{r2:.6});for(const x of [-.4,0,.4]){const d=x?0:.25*wave(u);g.cyl(x,0,1.35-d,.06,.3,C.dark);g.cyl(x,0,1.3-d,.09,.06,C.metal)}if(u>.15&&u<.45)g.cyl(0,0,1.02,.025,.25,[.35,.18,.1])},
 wind(g,C,u,t){body(g,C,1.6,1.1);const w=u>0&&u<1?u:0;g.cyl(-.1,.5,1.7,.46-.12*w,1,M.white,{ax:'y'});g.cyl(-.1,.5,1.7,.1,1.1,M.card,{ax:'y'});g.box(-.1,1.02,0,.2,.08,1.8,C.dark);g.box(.38,.1,1.05,.9,.9,.015,M.white);g.cyl(.6,0,1.2,.1,1.1,C.accent,{ax:'y'});g.cyl(.22,0,1.18,.1,1.1,C.metal,{ax:'y',shine:.4})},
 pack(g,C,u){for(const x of [-.72,.72])g.box(x,.64,0,.12,.12,1.5,C.dark);g.box(0,.36,1.5,1.6,.76,.16,C.body);const d=.34*wave(u);for(const s of [-1,1]){g.box(s*(.82-d),0,.95,.08,.7,.4,C.accent);g.cyl(s*(.95-d/2),0,1.12,.04,.4,C.metal,{ax:'x'})}g.cyl(0,.55,1.85,.24,.9,M.card,{ax:'x'});g.box(0,0,1.25-d*.9,.7,.6,.08,C.metal);g.cyl(0,0,1.3-d*.9,.05,.4,C.metal)}
}
function belt(g,C,x0,y0,x1,y1){const w=Math.abs(x1-x0),h=Math.abs(y1-y0),x=(x0+x1)/2,y=(y0+y1)/2,L=w>h;g.box(x,y,.36,(w||0)+(L?0:1),(h||0)+(L?1:0),.12,C.belt);for(const s of [-1,1])L?g.box(x,y+s*.52,.3,w,.05,.22,C.metal):g.box(x+s*.52,y,.3,.05,h,.22,C.metal);const n=Math.max(1,Math.round((w+h)/2));for(let i=0;i<n;i++){const f=(i+.5)/n;for(const s of [-1,1])L?g.box(x0+(x1-x0)*f,y+s*.4,0,.07,.07,.36,C.dark):g.box(x+s*.4,y0+(y1-y0)*f,0,.07,.07,.36,C.dark)}}
function store(g,C,thing){g.box(-.2,0,0,1.3,1.4,.34,C.body);g.box(-.72,0,.34,.1,1.4,1.5,C.dark);for(const s of [-1,1])g.box(-.2,s*.66,.34,1.1,.08,1.1,C.body);g.box(-.2,0,1.44,1.15,1.4,.08,C.accent);g.put(-.2,0,.5,0,.95,thing)}
function truck(g,C){g.box(.1,0,.32,1.9,1.3,.12,C.dark);g.box(1.02,0,.44,.08,1.3,1.35,C.body);for(const s of [-1,1]){g.box(.1,s*.63,.44,1.9,.06,1.35,C.body,s<0?{a:.45}:{});for(const x of [-.5,.5,1.5])g.cyl(x,s*.55,.2,.2,.16,C.belt,{ax:'y'})}g.box(.1,0,1.79,1.9,1.32,.07,C.accent);g.box(1.5,0,.32,.62,1.2,.95,C.accent);g.box(1.79,0,.75,.06,1,.42,C.cool)}
// ---------- The products. A step is: name, machine, what happens, options, then the invented seconds and price for the reader's own factory. ----------
const num=v=>Math.round(v).toLocaleString('en-US')
const PRODUCTS=[
 {id:'can',name:'Drink can',one:'can',many:'cans',ask:'A drink can has no seam along its side. How does a flat sheet become a tall can?',
  raw:'Coils of aluminum sheet about 0.3 mm thick arrive at the plant. One coil can weigh nine tons.',
  count:s=>'one printing machine colors about '+num(s*30)+' cans',base:'at 1,800 cans a minute',
  from:[['https://courses.ems.psu.edu/matse81/book/export/html/2216','How are aluminum cans made?, Penn State'],['https://www.asme.org/topics-resources/content/comeback-aluminum-can-part-2','The comeback of the aluminum can, ASME']],
  steps:[
   ['Cup','press','A press punches a disk 14 cm wide out of the sheet and bends it into a shallow cup. The leftover sheet goes back to be melted.',{},2,250],
   ['Iron','iron','Here is the answer. A punch pushes the cup through a row of tight rings. The metal has to go somewhere, so the wall becomes thinner and taller. It ends about 0.075 mm thick, a quarter of the sheet it came from. The bottom is then pressed inward into a dome, which resists the pressure of the drink.',{},5,450],
   ['Trim','saw','Ironing leaves a ragged edge, because the metal does not stretch equally in every direction. A cutter trims every can to one height.',{},2,150],
   ['Wash','spray','Six washes remove the oil that protected the metal and the tools. Hot air dries the cans. Ink and varnish would not stick to an oily wall.',{},3,250],
   ['Print','rollers','Rollers print up to five colors on each can. Varnish covers the ink, and an oven hardens both. A spray then coats the inside, so that the drink does not taste of metal.',{},3,350],
   ['Neck','mold','Tools squeeze the top narrower in 11 small steps, because one large step would wrinkle the wall. A narrow lid needs less metal than a wide one. The rim is then bent outward to hold the lid.',{},3,300],
   ['Fill and seal','fill','The drinks company fills the can, then folds the edges of the can and the lid together. A sealing compound inside this double seam keeps the gas in.',{},2.5,400]],risk:4},
 {id:'bottle',name:'Glass bottle',one:'bottle',many:'bottles',ask:'The bottle has its final shape, and yet it goes back into an oven. Why?',
  raw:'Sand is the main ingredient. Soda ash, limestone and broken old glass go in with it.',
  count:s=>'a typical factory makes about '+num(s*23)+' glass containers',base:'at 2 million a day, the middle of the range in the source',
  from:[['https://en.wikipedia.org/wiki/Glass_production','Glass production, Wikipedia']],
  steps:[
   ['Mix','vat','Machines weigh and mix the raw materials. Soda ash lowers the temperature at which sand melts.',{fill:M.sand},2,200],
   ['Melt','furnace','The furnace melts the mixture at up to 1,575 °C. The glass cools on its way out to between 1,050 and 1,200 °C. Blades then cut off a glowing lump, the <b>gob</b>, with the weight of one bottle.',{},3,500],
   ['First mold','mold','The gob falls into a first mold. Air or a plunger makes a hollow shape with a finished neck and a short, thick body. It is called a <b>parison</b>.',{},3,300],
   ['Blow','mold','The parison moves to a second mold. Compressed air blows it outward against the walls, and it takes its final shape.',{},5,400],
   ['Anneal','oven','Here is the answer. The outside of a bottle cools before the inside. The difference leaves strain in the glass, which can crack it later. A long oven holds the bottle at about 580 °C and then cools it slowly, over 20 to 60 minutes.',{},3,400],
   ['Coat','spray','A thin wax layer makes the bottles slippery, so that they do not scratch one another on the line. Scratched glass breaks more easily.',{},2,200],
   ['Inspect and label','scan','Machines check every bottle for cracks, stones and bubbles. Faulty ones can be crushed and melted again. The good ones get a label.',{},2.5,300]],risk:3},
 {id:'pencil',name:'Pencil',one:'box of pencils',many:'boxes of pencils',ask:'It would be hard to drill a hole that long and thin through every pencil. How does the core get inside the wood?',
  raw:'Slats of cedar or a similar wood arrive, about 18 cm long, 7 cm wide and 6 mm thick.',
  count:s=>'the world makes about '+num(s*190)+' pencils',base:'at 6 billion a year. Another source says 14 billion',
  from:[['https://www.encyclopedia.com/literature-and-arts/art-and-architecture/art-general/pencil','Pencil, Encyclopedia.com'],['https://www.discoveryuk.com/how-its-made/how-are-pencils-made/','How are pencils made?, Discovery UK'],['https://blackwing602.com/blogs/blackwing-blog/how-blackwing-pencils-are-made','How Blackwing pencils are made']],
  steps:[
   ['Groove','saw','A cutter mills shallow, parallel grooves into the slat. Each is a half circle, half as deep as the core is thick.',{},2,200],
   ['Lay the cores','robot','One core drops into each groove. The core is not lead. It is graphite mixed with clay, and more clay makes a harder pencil. The cores were fired at about 1,000 °C before they came here.',{part:M.lead},3,350],
   ['Glue','press','Here is the answer. A second grooved slat is glued on top, and the two halves close around the cores like a sandwich. A press holds them together until the glue is dry.',{},5,300],
   ['Shape','rollers','Cutters above and below carve the sandwich into six to nine separate pencils. Flat sides keep a pencil from rolling off the desk.',{ink:M.wood},2.5,350],
   ['Paint','spray','The pencils are painted again and again, because each coat is thin. One maker gives some designs more than ten coats.',{},3,250],
   ['Eraser','robot','A machine presses a metal ring, the <b>ferrule</b>, onto one end and an eraser into the ring.',{part:M.pink},3,350],
   ['Stamp and box','pack','Heat and pressure stamp the name into the paint. After a last check the pencils go into boxes.',{},2,250]],risk:2},
 {id:'chocolate',name:'Chocolate bar',one:'bar',many:'bars',ask:'A good bar shines and snaps. Melt it at home, let it cool, and it turns dull and soft. What did the factory do?',
  raw:'Cocoa beans arrive fermented and dried. They are bitter and hardly smell of chocolate.',
  count:s=>'the machine that stirs the chocolate has done about '+(s/144).toFixed(2)+'% of its shortest job',base:'which takes four hours. The longest takes three days',
  from:[['https://www.ift.org/food-technology-magazine/how-dark-chocolate-is-processed','How dark chocolate is processed, Institute of Food Technologists']],
  steps:[
   ['Roast','drum','The beans turn in an oven at 105 to 150 °C for 20 to 30 minutes. Heat dries them and creates much of the flavor.',{},3,300],
   ['Winnow','fan','A machine cracks the shells, and a fan blows the light pieces away. The heavy bits that remain are the <b>nibs</b>. About half of their weight is cocoa butter.',{},2,200],
   ['Grind','rollers','Rollers crush the nibs. The cocoa butter melts, so the solid nibs become a thick liquid. Sugar joins it. The grains end about 0.025 mm wide, too small for the tongue to notice.',{ink:M.metal},3,350],
   ['Conche','vat','A machine stirs the warm liquid for four hours to three days. Sharp smells escape, and fat covers every grain.',{},5,400],
   ['Temper','vat','Here is the answer. Cocoa butter can harden into six kinds of crystal, and one of them gives the best shine and snap. The factory melts them all at 45 °C, cools the chocolate to about 27 °C and warms it to 31 °C. The less stable kinds melt again, and the right one stays.',{},3,350],
   ['Mold and cool','oven','The chocolate flows into molds and cools. It shrinks a little as it hardens, which frees the bar from the mold.',{cold:1},2.5,300],
   ['Wrap','pack','Foil and paper protect the bar from light, air and the smells of other foods.',{},2,250]],risk:4},
 {id:'paper',name:'Toilet paper',one:'pack',many:'packs',ask:'The sheet begins as 99.5% water. How can a machine dry it while it moves as fast as a car on a highway?',
  raw:'Wood without its bark arrives and is cut into chips. Many mills use old paper instead.',
  count:s=>'one paper machine makes up to '+num(s*33)+' m of sheet, 5.5 m wide',base:'at 1,981 m a minute',
  from:[['https://encyclopedia.com/manufacturing/news-wires-white-papers-and-books/toilet-paper','Toilet paper, Encyclopedia.com']],
  steps:[
   ['Cook','vat','A pressure cooker 18 m tall heats the chips with chemicals for up to three hours. The natural glue that holds wood together dissolves, and the fibers come loose.',{fill:M.wood},3,350],
   ['Wash and bleach','spray','Water carries the chemicals and the dissolved glue away. Bleach removes the brown color that is left.',{},2.5,250],
   ['Form','rollers','Water with 0.5% fiber flows onto a moving mesh. The water runs through, and the fibers stay behind as a wet sheet.',{ink:M.water},3,400],
   ['Dry and crepe','yankee','Here is the answer. The wet sheet is thin, and it sticks to one huge heated drum, the <b>Yankee dryer</b>. The drum dries it until only about 5% water is left. A blade then scrapes it off, which folds it into tiny wrinkles. They make the paper soft and stretchy.',{},5,500],
   ['Wind','wind','The giant reel, which can weigh five tons, is unwound again. A machine winds the right length onto each long cardboard tube.',{},2.5,250],
   ['Cut','saw','Blades cut the long roll into the short rolls that fit the holder at home.',{},2,150],
   ['Pack','pack','A machine wraps the rolls in packs. They are light but take up much room, so a truck is full long before it is heavy.',{},2,250]],risk:4},
 {id:'brick',name:'Toy brick',one:'box of bricks',many:'boxes of bricks',ask:'A brick made decades ago still clicks onto a new one. What has to be exact to make that work?',
  raw:'Grains of a tough plastic called ABS arrive. A silo at a large plant holds 33 tons of them.',
  count:s=>'one molding machine has finished '+num(Math.floor(s/10))+(Math.floor(s/10)===1?' shot':' shots'),base:'at about 10 seconds each. One shot can make several bricks',
  from:[['https://www.lego.com/en-ch/service/help-topics/article/lego-bricks-in-the-making','LEGO bricks in the making, LEGO Group'],['https://entertainment.howstuffworks.com/lego1.htm','How LEGO bricks work, HowStuffWorks']],
  steps:[
   ['Melt','furnace','A machine melts the grains at about 230 °C. The color runs all the way through the plastic, so a scratch shows the same color underneath.',{},3,350],
   ['Mold','press','Here is the answer. The machine presses the plastic into a metal mold with a force of 25 to 150 tons. The mold is exact to as little as 0.002 mm, and every brick copies it. Making one mold is slow. Copying it is quick.',{},5,500],
   ['Cool','oven','Plastic shrinks as it hardens, so the mold is cut slightly too large. After about 10 seconds the mold opens and the brick falls out.',{cold:1},3,250],
   ['Print','rollers','Some bricks get a face or a pattern. Printers add it after the molding, so one mold serves many designs.',{ink:M.ink},2.5,300],
   ['Count and pack','pack','Bins release the exact number of pieces for each box. A set can hold thousands.',{},2.5,300]],risk:1},
 {id:'own',name:'Your own product',one:'piece',many:'pieces',ask:'Give your product a name, a shape and a color. If you had to save money, which of these five steps would you give up first?',
  raw:'Blocks of soft clay arrive, cut to size.',count:null,from:[],
  steps:[
   ['Shape','press','A press gives the clay its shape. The mold costs the same for one piece as for a thousand, so a large number makes each piece cheaper.',{},3,300],
   ['Bake','oven','Heat drives out the water and hardens the clay. Nobody can reshape the piece after this step, so a dent made earlier stays.',{},5,400],
   ['Paint','spray','A spray covers the piece in your color.',{},2.5,250],
   ['Decorate','rollers','A band of white goes around the piece. Change only this step and you have a second model without a second mold.',{ink:M.white},2.5,300],
   ['Box','pack','A machine folds a box around each piece. The box has to protect it and fit well on a truck.',{},2,250]],risk:0}
]
// ---------- The reader's factory. Every tile of the floor holds one piece at most. Directions: 0 right, 1 back, 2 left, 3 front. ----------
const W=16,H=9,DX=[1,0,-1,0],DY=[0,1,0,-1],MID=4,SPEED=2,FEE={b:5,s:60,c:200}
const at=(x,y)=>y*W+x
// The first plan: one machine for each step in a row, with a belt between them.
function plan(product){
 const f=Array(W*H).fill(null);product.steps.forEach((_,i)=>f[at(2+2*i,MID)]={t:'m',k:i,d:0});for(let x=1;x<W-1;x++)f[at(x,MID)]??={t:'b',d:0};return f
}
const price=(product,floor)=>floor.reduce((a,c)=>a+(!c?0:c.t==='m'?product.steps[c.k][5]:FEE[c.t]),0)
const budget=product=>Math.ceil(price(product,plan(product))*2.1/100)*100
function plant(product,floor,chance){
 const N=product.steps.length,cells=floor.slice(),slot=Array(W*H).fill(null),busy=new Float64Array(W*H),turn=new Uint8Array(W*H),why={}
 cells[at(0,MID)]={t:'in',d:0};cells[at(W-1,MID)]={t:'out',d:0}
 const p={cells,slot,busy,why,time:0,good:0,bad:0,thrown:0,used:0,stay:0,items:[]}
 const next=(i,d)=>{const x=i%W+DX[d],y=(i/W|0)+DY[d];return x<0||y<0||x>=W||y>=H?-1:at(x,y)}
 // Can tile j take a piece that comes in direction d? The answer is '' or the reason against it.
 const refuse=(j,d,it)=>{const c=j<0?null:cells[j];if(!c||c.t==='in')return 'end';if(c.t!=='s'&&c.t!=='out'&&c.d===(d+2)%4)return 'head';if(c.t==='m'&&it.stage!==c.k)return 'order';if(c.t==='out'&&it.stage<N)return 'early';return ''}
 const need=c=>c.t==='m'?product.steps[c.k][4]-1/SPEED:c.t==='c'?.4:0
 const drop=it=>{slot[it.i]=null;p.items.splice(p.items.indexOf(it),1)}
 p.tick=dt=>{
  p.time+=dt
  const src=at(0,MID);if(!slot[src]){const it={i:src,a:0,b:0,p:.5,stage:0,bad:false,work:0,born:p.time};slot[src]=it;p.items.push(it);p.used++}
  for(const it of [...p.items]){
   const c=cells[it.i];it.wait=''
   if(it.p<.5){it.p=Math.min(.5,it.p+dt*SPEED);if(c.t==='m')busy[it.i]+=dt;continue}
   if(!it.done){
    if(c.t==='out'){drop(it);it.bad?p.bad++:p.good++;p.stay+=p.time-it.born;continue}
    if(c.t==='s'){
     // A splitter takes its exits in turn and skips one that is full or cannot use the piece.
     const ways=[0,1,2,3].filter(d=>d!==(it.a+2)%4&&!refuse(next(it.i,d),d,it));let go=-1
     for(let q=0;q<4&&go<0;q++){const d=(turn[it.i]+q)%4;if(ways.includes(d)&&!slot[next(it.i,d)])go=d}
     if(go<0){it.wait=ways.length?'full':'end';if(!ways.length)why[it.i]='end';continue}
     it.b=go;turn[it.i]=(go+1)%4
    }else{
     it.b=c.d;const n=need(c);if(n){it.work+=dt;if(c.t==='m')busy[it.i]+=dt;if(it.work<n)continue}
     if(c.t==='c'&&it.bad){drop(it);p.thrown++;continue}
     if(c.t==='m'){it.stage++;if(c.k===product.risk&&chance()<.1)it.bad=true}
    }
    it.done=true
   }
   if(it.p<1){it.p=Math.min(1,it.p+dt*SPEED);if(c.t==='m')busy[it.i]+=dt;if(it.p<1)continue}
   const j=next(it.i,it.b),no=refuse(j,it.b,it)
   if(no){it.wait=no;why[it.i]=no;continue}
   if(slot[j]){it.wait='full';continue}
   delete why[it.i];slot[it.i]=null;slot[j]=it;it.i=j;it.a=it.b;it.p=0;it.work=0;it.done=false
  }
 }
 // The reader may rebuild while the line runs. A piece on a changed tile is taken away.
 p.change=(i,c)=>{cells[i]=c;busy[i]=0;if(slot[i])drop(slot[i]);for(const k of Object.keys(why))delete why[k]}
 p.place=it=>{const x=it.i%W,y=it.i/W|0,q=it.p<.5?it.a:it.b,f=it.p-.5;return [x+DX[q]*f,y+DY[q]*f,q]}
 return p
}
// Pieces a minute that all machines for one step can finish together.
const capacity=(product,floor)=>product.steps.map((s,k)=>floor.filter(c=>c?.t==='m'&&c.k===k).length*60/s[4])
const LIMIT=180,SALE=12,STUFF=2,BACK=8,ORDERS=[20,40,50]
// ---------- The page ----------
function open(k){
 const P=4/3,tidy=s=>k.esc(String(s))
 let mode=0,pi=0,step=-1,cam=camera(),still=()=>k.still()
 const modes=k.choice(k.box,'What do you want to do?',['Watch a product being made','Build your own factory'],i=>{mode=i;enter()})
 const goods=k.choice(k.box,'Product',PRODUCTS.map(p=>p.name),i=>{pi=i;enter()})
 const mine=k.add(k.box,'div','facOwn')
 const saved=(()=>{try{return JSON.parse(k.keep('own')||'{}')}catch{return {}}})()
 own.name=String(saved.name||'My mug').slice(0,30);own.shape=[0,1,2,3].includes(saved.shape)?saved.shape:0;own.color=/^#[0-9a-f]{6}$/i.test(saved.color)?saved.color:'#2f7f86'
 const store2=()=>{k.keep('own',JSON.stringify(own));names();draw()}
 const nameIn=k.field(mine,'Name of your product',own.name,v=>{own.name=v.trim().slice(0,30)||'My product';store2()});nameIn.maxLength=30
 k.select(mine,'Shape',['Mug','Vase','Rocket','Ball'],i=>{own.shape=i;store2()},own.shape)
 k.field(mine,'Color',own.color,v=>{own.color=v;store2()},'color')
 const ask=k.add(k.box,'p','facAsk')
 const small=k.box.clientWidth<640,CW=small?400:1120,CH=small?350:540
 const top=k.add(k.box,'div'),frame=k.add(k.box,'div','facView'),glass=k.add(frame,'canvas','facGl');glass.setAttribute('aria-hidden','true')
 const g=painter(glass)
 const c=k.canvas(frame,CW,CH,'A factory line in three dimensions',pen=>paint(pen))
 const live=k.add(frame,'span','simQuiet');live.setAttribute('aria-live','polite')
 if(!g)k.note(k.box,'This browser does not offer WebGL, so the 3D picture stays empty. The steps below still explain how each product is made.')
 const look=k.row(k.box);look.classList.add('facLook')
 for(const [t,f] of [['Turn left',()=>spin(-Math.PI/4)],['Turn right',()=>spin(Math.PI/4)],['Closer',()=>zoom(.75)],['Farther',()=>zoom(1/.75)],['Show everything',()=>{step=mode?step:-1;follow=-1;home(true);if(!mode)tell()}]])k.button(look,t,f)
 const panel=k.add(k.box,'div','facPanel')
 const product=()=>PRODUCTS[pi],steps=()=>product().steps,thing=s=>THINGS[product().id](g,s)
 let colors={}
 const paints=()=>{const q=n=>rgb(k.color(n)),dark=document.body.classList.contains('dark'),ink=q('ink'),soft=q('soft'),paper=q('paper')
  colors={soft,paper,ink,line:q('line'),accent:q('red'),cool:q('neg'),back:soft,shade:dark?mix(soft,[0,0,0],.4):mix(soft,ink,.13),
   body:dark?mix(soft,[1,1,1],.42):mix(paper,ink,.1),dark:dark?mix(soft,[1,1,1],.2):mix(paper,ink,.52),metal:dark?[.62,.65,.7]:[.74,.77,.81],belt:dark?mix(soft,[1,1,1],.1):mix(paper,ink,.68),drop:M.water}}
 // ----- Moving the camera -----
 let from,goal,part=1
 const glide=k.clock(dt=>{part=Math.min(1,part+dt/.5);const e=part*part*(3-2*part);for(const q of ['x','y','yaw','span'])cam[q]=from[q]+(goal[q]-from[q])*e;if(!ticker.on)c.draw();return part<1})
 function go(to){goal={x:cam.x,y:cam.y,yaw:cam.yaw,span:cam.span,...(glide.on?goal:{}),...to};if(still()||!to.soft){Object.assign(cam,goal);glide.stop();part=1;c.draw();return}from={x:cam.x,y:cam.y,yaw:cam.yaw,span:cam.span};part=0;glide.start()}
 const boxOf=()=>{if(mode)return [-2.2,-1.2,W*2+1.4,H*2-.8];const n=rowA();return [-1.4,-6.4,Math.max((n-1)*4+3.6,8),1.3]}
 let whole=true
 function home(soft){whole=true;const q=camera();q.yaw=glide.on?goal.yaw:cam.yaw;q.pitch=cam.pitch;go({...q.fit(...boxOf(),CW,CH),soft})}
 function spin(d){const yaw=(glide.on?goal.yaw:cam.yaw)+d;if(whole){const q=camera();q.yaw=yaw;q.pitch=cam.pitch;go({...q.fit(...boxOf(),CW,CH),yaw,soft:1})}else go({yaw,soft:1})}
 function zoom(f){whole=false;go({span:Math.max(5,Math.min(60,(glide.on?goal.span:cam.span)*f)),soft:1})}
 // ----- Watching -----
 const rowA=()=>Math.ceil(steps().length/2),stop=i=>i<rowA()?2+3*i:2+3*i+5,last=()=>stop(steps().length-1)+2
 // A place on the path. The line runs right, turns twice and comes back in front.
 function path(s){const a=(rowA()-1)*3+4,b=a+4;if(s<=a)return [(s-2)*P,0,0];if(s<=b)return [(a-2)*P,-(s-a)*P,-Math.PI/2];return [(a-2-(s-b))*P,-4*P,-Math.PI]}
 const heading=s=>{const a=path(s-.25),b=path(s+.25);return a[2]===b[2]?a[2]:a[2]+(b[2]-a[2])*(()=>{const A=(rowA()-1)*3+4,q=[A,A+4].find(v=>Math.abs(v-s)<=.25);return (s-q+.25)/.5})()}
 let phase=.99,elapsed=0,follow=-1,until=-1,ticker,parts={}
 const HOLD=.42,PERIOD=2.8,ease=t=>t*t*(3-2*t)
 const spot=i=>{const e=ease(Math.min(1,phase/HOLD));return i+e}
 function watchTick(dt){
  elapsed+=dt;phase+=dt/PERIOD
  if(until>=0&&follow+1===stop(until)&&phase>=.98){phase=.98;step=until;until=-1;tell();return false}
  if(phase>=1){phase-=1;if(follow>=0)follow++;if(follow>=last()){follow=-1;tell()}}
  if(follow>=0){const q=path(spot(follow));if(still()){cam.x=q[0];cam.y=q[1]}else{cam.x+=(q[0]-cam.x)*Math.min(1,dt*5);cam.y+=(q[1]-cam.y)*Math.min(1,dt*5)}}
  count();c.draw()
 }
 function guide(){
  // Follow one piece to the next machine, and stop there so that the reader has time to read.
  if(ticker.on&&until>=0)return
  const n=steps().length
  if(follow<0||follow+1>=stop(n-1)){follow=0;phase=0;step=-1;until=0}else until=steps().findIndex((_,i)=>stop(i)>follow+1)
  whole=false;if(cam.span>13||cam.span<6)go({span:small?7:12,soft:1})
  parts.next.textContent='On the way…';ticker.start()
 }
 function choose(i){step=i;follow=-1;until=-1;whole=false;const [x,y]=path(stop(i));go({x,y,span:small?6.5:10,soft:1});tell()}
 function count(){
  if(!parts.count)return
  const p=product();parts.count.textContent=p.count?(elapsed<1?'Start the line to see how much a real one makes in the same time.':'In the '+num(elapsed)+' s that you have watched, '+p.count(elapsed)+', '+p.base+'.'):'This line is invented, so there is no real one to compare it with.'
 }
 function tell(){
  if(mode||!parts.box)return
  const p=product(),n=steps().length
  parts.box.innerHTML=step<0?'<b>What goes in.</b> '+p.raw+' Follow a piece through '+n+' machines, or choose a machine.':'<b>Step '+(step+1)+' of '+n+' · '+p.steps[step][0]+'.</b> '+p.steps[step][2]
  parts.steps.value=step
  const at2=follow>=0?steps().findIndex((_,i)=>stop(i)>follow+1):0
  parts.next.textContent=follow<0||at2<0?(follow<0?'Follow one piece':'Follow another piece'):'Next: '+steps()[at2][0]
  c.el.setAttribute('aria-label','A factory line in three dimensions that makes: '+title()+'. '+(step<0?'The whole line is in view.':'The camera shows step '+(step+1)+', '+steps()[step][0]+'.'))
 }
 const title=()=>product().id==='own'?own.name:product().name
 function names(){if(!mode)tell()}
 function watchPanel(){
  const row=k.row(panel);parts.next=k.button(row,'Follow one piece',guide,true);parts.play=k.button(row,'Start the line',()=>{until=-1;if(ticker.on)ticker.stop();else{if(follow>=0){follow=-1}ticker.start()}})
  parts.box=k.status(panel);parts.count=k.add(panel,'p','note')
  parts.steps=k.choice(panel,'Machines',steps().map((s,i)=>(i+1)+' '+s[0]),choose,-1)
  const f=product().from;if(f.length)k.note(panel,'Read 29 December 2026: '+f.map(([u,n])=>'<a href="'+u+'">'+n+'</a>').join(' · '))
 }
 const pipe=(x,y,z)=>cam.see(x,y,z)
 function paintWatch(pen){
  const p=product(),S=last(),u=phase<HOLD?0:(phase-HOLD)/(1-HOLD),t=elapsed,A=(rowA()-1)*3+4
  const pt=s=>path(s).slice(0,2)
  g.put(0,0,0,0,1,()=>{
   const a=pt(0),b=pt(A),d=pt(A+4),e=pt(S);belt(g,colors,a[0],a[1],b[0]+.5,b[1]);belt(g,colors,b[0],b[1]-.5,d[0],d[1]+.5);belt(g,colors,d[0]+.5,d[1],e[0]+.3,e[1])
   // Slats show that the belt moves.
   const e2=ease(Math.min(1,phase/HOLD));for(let s=e2%(1/2);s<S;s+=.5){const q=path(s);g.box(q[0],q[1],.478,.05,.94,.012,colors.dark,{rot:q[2],noShadow:1})}
   g.put(a[0]-.2,a[1],0,0,1,()=>store(g,colors,()=>thing(0)));g.put(e[0]-.75,e[1],0,Math.PI,1,()=>truck(g,colors))
   p.steps.forEach((s,i)=>{const [x,y]=pt(stop(i));g.put(x,y,0,0,1,()=>MACHINE[s[1]](g,colors,u,t+i,s[3]))
    if(i===step){for(const q of [-1,1]){g.box(x,y+q*1.25,.013,2.1,.06,.02,colors.accent,{glow:.6});g.box(x+q*1.05,y,.013,.06,2.56,.02,colors.accent,{glow:.6})}}})
   for(let i=0;i<S;i++){const s=spot(i),[x,y]=path(s);let q=p.steps.filter((_,j)=>stop(j)<=i).length;if(p.steps.some((_,j)=>stop(j)===i+1)&&u>.5)q++
    g.put(x,y,.49,heading(s),1,()=>thing(q));if(i===follow)g.cyl(x,y,.488,.56,.012,colors.accent,{glow:.7,noShadow:1})}
  })
  finish()
  p.steps.forEach((s,i)=>{const [x,y]=pt(stop(i)),[X,Y]=pipe(x,y,3);badge(pen,X,Y,String(i+1),i===step,(i===step||(!small&&cam.span>14))?s[0]:'')})
 }
 function badge(pen,X,Y,s,on,name){
  const r=small?15:14;k.dot(pen,X,Y,r,k.color(on?'red':'paper'),k.color(on?'red':'ink'));k.text(pen,s,X,Y+5.5,k.color(on?'paper':'ink'),'center',small?16:15,'700')
  if(name){pen.font='600 15px '+k.color('sans');const w=pen.measureText(name).width+14,right=X+r+6+w<CW,x=right?X+r+5:X-r-5-w;pen.fillStyle=k.color('paper');pen.beginPath();pen.roundRect?pen.roundRect(x,Y-12,w,24,6):pen.rect(x,Y-12,w,24);pen.fill();pen.fillStyle=k.color('ink');pen.textAlign='left';pen.fillText(name,x+7,Y+5)}
 }
 const finish=()=>g.show(cam.frame(CW,CH),colors)
 function paint(pen){
  if(!g)return
  if(glass.width!==c.el.width||glass.height!==c.el.height){glass.width=c.el.width;glass.height=c.el.height}
  paints();cam.frame(CW,CH);mode?paintBuild(pen):paintWatch(pen)
  pen.font='600 17px '+k.color('sans');const wide=pen.measureText(title()).width;pen.fillStyle=k.color('paper');pen.fillRect(0,0,wide+28,36);pen.fillStyle=k.color('ink');pen.fillText(title(),14,24)
 }
 const draw=()=>c.draw()
 // ----- Building -----
 let floor=[],past=[],line=null,tool={t:'look'},cur=null,laying=null,face=0,order=1,rate=1,said='',over=false,seen=0
 const other=[['Move the view',{t:'look'}],['Belt, $'+FEE.b,{t:'b'}],['Splitter, $'+FEE.s,{t:'s'}],['Checkpoint, $'+FEE.c,{t:'c'}],['Turn',{t:'turn'}],['Remove',{t:'no'}]]
 const fixed=i=>i===at(0,MID)||i===at(W-1,MID)
 const load=()=>{let f=null;try{f=JSON.parse(k.keep('plan-'+product().id)||'null')}catch{}
  const fine=Array.isArray(f)&&f.length===W*H&&f.every((q,i)=>q===null||!fixed(i)&&['b','s','c','m'].includes(q.t)&&[0,1,2,3].includes(q.d)&&(q.t!=='m'||Number.isInteger(q.k)&&q.k>=0&&q.k<steps().length))
  return fine?f:plan(product())}
 const save=()=>k.keep('plan-'+product().id,JSON.stringify(floor))
 const fresh=()=>{line=plant(product(),floor,k.random(11));over=false;said=''}
 const NAMES={b:'Belt',s:'Splitter',c:'Checkpoint'},SIDE=['right','to the back','left','to the front']
 const about=i=>{const q=floor[i];return 'Column '+(i%W+1)+', row '+((i/W|0)+1)+': '+(i===at(0,MID)?'raw material':i===at(W-1,MID)?'truck':!q?'empty':(q.t==='m'?steps()[q.k][0]:NAMES[q.t])+(q.t==='s'?'':', facing '+SIDE[q.d]))}
 function commit(changes){
  // changes is a list of [tile, new content]. The whole change is refused if it costs too much.
  changes=changes.filter(([i,q])=>!fixed(i)&&JSON.stringify(floor[i])!==JSON.stringify(q));if(!changes.length)return false
  const f=floor.slice();changes.forEach(([i,q])=>f[i]=q)
  if(price(product(),f)>budget(product())&&price(product(),f)>price(product(),floor)){say('That would cost more than the budget of $'+num(budget(product()))+'. Remove something first. You get the full price back.');return false}
  past.push(floor);if(past.length>60)past.shift();floor=f;changes.forEach(([i,q])=>line.change(i,q));save();money();return true
 }
 const whole2=f=>{past.push(floor);floor=f;save();ticker.stop();fresh();money();hint()}
 function use(i){
  if(i<0)return
  const q=floor[i]
  if(fixed(i)){say(i===at(0,MID)?'Raw material enters here and moves right.':'The truck stands here. It takes finished pieces from any side.');return}
  if(tool.t==='look')return
  if(tool.t==='no'){if(q)commit([[i,null]])}
  else if(tool.t==='turn'){if(q){if(q.t==='s')say('A splitter has no direction. It sends pieces out on every free side.');else{face=(q.d+3)%4;commit([[i,{...q,d:face}]])}}}
  else{const same=q&&q.t===tool.t&&q.k===tool.k;if(same){if(q.t!=='s')face=(q.d+3)%4}else{
    // A new machine follows the belt that it replaces, or the one that leads to it.
    const feeds=[0,1,2,3].filter(d=>{const x=i%W-DX[d],y=(i/W|0)-DY[d],n=x<0||y<0||x>=W||y>=H?null:line.cells[at(x,y)];return n&&n.t!=='s'&&n.t!=='out'&&n.d===d})
    face=q&&q.t!=='s'?q.d:feeds.length?feeds[0]:face}
   commit([[i,{...tool,d:face}]])}
  hint(true);c.draw()
 }
 const say=s=>{if(s===said)return;said=s;parts.box.innerHTML=s}
 function trouble(){
  for(const [i,no] of Object.entries(line.why)){
   const it=line.slot[i];if(!it)continue
   const q=line.cells[i],to=it.b,j=+i+DX[to]+DY[to]*W,m=line.cells[j],lacks=steps()[it.stage]?.[0],place='column '+(i%W+1)+', row '+((i/W|0)+1)
   if(no==='order')return m.k<it.stage?'<b>The line is stuck.</b> A piece at '+place+' has already been through '+steps()[m.k][0]+' and meets it again.':'<b>The line is stuck.</b> A piece at '+place+' waits for '+steps()[m.k][0]+', but it still needs '+lacks+' first.'
   if(no==='early')return '<b>The line is stuck.</b> The truck takes only finished pieces, and this one still needs '+lacks+'.'
   if(no==='head')return '<b>The line is stuck.</b> At '+place+' a piece runs against the exit of the next tile. Turn one of them.'
   return '<b>The line is stuck.</b> The way ends at '+place+'. Lay a belt from there.'
  }return ''
 }
 const slowest=f=>{const a=capacity(product(),f),m=Math.min(...a);return [a.indexOf(m),m,a]}
 // Advice before the run and after each change
 function hint(changed){
  if(over&&changed)over=false
  const a=capacity(product(),floor),lack=a.findIndex(v=>!v)
  if(lack>=0){say('Your factory has no machine for step '+(lack+1)+', '+steps()[lack][0]+'. Choose it below and place it on the floor.');return}
  const [i,m]=slowest(floor);if(changed&&!line.time)say('All '+a.length+' steps have a machine. The slowest step is '+steps()[i][0]+', at '+num(m)+' pieces a minute. Nothing can leave the factory faster than that.')
  else if(!changed)say('This factory already works, but is it fast enough for the order? Predict how many '+product().many+' it will ship in 3 minutes, then start it.')
 }
 function money(){
  if(!parts.live)return
  const p=product(),spent=price(p,floor),left=Math.max(0,LIMIT-line.time),m=Math.floor(left/60),s=Math.floor(left%60)
  const cells=[['Shipped',line.good+' of '+ORDERS[order]],['Time left',m+':'+String(s).padStart(2,'0')],['Equipment','$'+num(spent)+' of $'+num(budget(p))],['In progress',line.items.length],['Faulty',(line.bad+line.thrown)+(line.bad?' ('+line.bad+' shipped)':'')],['Balance',(b=>(b<0?'−$':'$')+num(Math.abs(b)))(balance())]]
  parts.live.innerHTML=cells.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')
 }
 const balance=()=>line.good*SALE-line.used*STUFF-line.bad*BACK
 function finishRun(){
  over=true;ticker.stop();seen=line.time
  const p=product(),goal2=ORDERS[order],[i,m,a]=slowest(floor),won=line.good>=goal2
  const more=floor.concat({t:'m',k:i,d:0}),[i2,m2]=slowest(more)
  let s=won?'<b>Order filled.</b> You shipped '+line.good+' '+p.many+' with '+num(Math.floor(LIMIT-line.time))+' s to spare.':'<b>Time is up.</b> You shipped '+line.good+' '+p.many+', '+(goal2-line.good)+' short of the order.'
  const t=trouble();if(t&&!won)s+=' '+t.replace(/<\/?b>/g,'')
  else if(!won)s+=' '+steps()[i][0]+' is the slowest step, at '+num(m)+' a minute. '+(i2===i?'More machines there would help most.':'One more machine there would lift the limit to '+num(m2)+', set by '+steps()[i2][0]+'.')+(m>=goal2/2.4?' Pieces also need time to travel, so shorten the belts.':'')
  if(line.bad)s+=' '+line.bad+(line.bad===1?' faulty piece':' faulty pieces')+' came back, at a loss of $'+BACK+(line.bad===1?'':' each')+'. A checkpoint after '+steps()[p.risk][0]+' would catch '+(line.bad===1?'it.':'them.')
  if(line.good)s+=' An average piece spent '+num(line.stay/(line.good+line.bad))+' s in your factory, although the machines need only '+num(steps().reduce((q,v)=>q+v[4],0))+' s.'
  if(won&&order<2)s+=' Now try the '+(order?'large':'medium')+' order.'
  say(s);parts.run.textContent='Run again';money();c.draw()
 }
 let lag=0
 function buildTick(dt){
  lag+=dt*rate;while(lag>=1/60&&!over){lag-=1/60;line.tick(1/60);if(line.time>=LIMIT||line.good>=ORDERS[order]){finishRun();return false}}
  if(Math.floor(line.time*3)!==seen){seen=Math.floor(line.time*3);money();const t=trouble();if(t)say(t);else if(said.includes('stuck'))say('The line moves again.')}
  c.draw()
 }
 function tools(){
  const two=k.add(panel,'div','facTools');let a,b
  a=k.choice(two,'Machines',steps().map((s,i)=>(i+1)+' '+s[0]+', '+s[4]+' s, $'+s[5]),i=>{tool={t:'m',k:i};b.value=-1;c.el.style.touchAction='none'},-1)
  b=k.choice(two,'Tools',other.map(q=>q[0]),i=>{tool=other[i][1];a.value=-1},0);tool=other[0][1]
 }
 function buildPanel(){
  parts.live=k.add(top,'dl','facLive')
  tools()
  const row=k.row(panel);parts.run=k.button(row,'Start',()=>{if(over){fresh();money()}ticker.on?ticker.stop():(said.includes('Predict')&&say('The line runs. Watch where the pieces pile up.'),ticker.start())},true)
  k.button(row,'Back to 0:00',()=>{ticker.stop();fresh();parts.run.textContent='Start';money();hint();c.draw()})
  k.button(row,'Undo',()=>{if(!past.length){say('Nothing to undo yet.');return}floor=past.pop();save();ticker.stop();fresh();parts.run.textContent='Start';money();hint(true);c.draw()})
  k.button(row,'Clear the floor',()=>{whole2(Array(W*H).fill(null));parts.run.textContent='Start';c.draw()})
  k.button(row,'Use the example',()=>{whole2(plan(product()));parts.run.textContent='Start';c.draw()})
  parts.box=k.status(panel)
  const three=k.add(panel,'div','facTools')
  k.choice(three,'Order for the next 3 minutes',ORDERS.map((n,i)=>['Small','Medium','Large'][i]+', '+n+' pieces'),i=>{order=i;ticker.stop();fresh();parts.run.textContent='Start';money();hint();c.draw()},order)
  k.choice(three,'Speed',['Normal','2 times','4 times'],i=>rate=[1,2,4][i],[1,2,4].indexOf(rate))
  k.note(panel,'Choose a machine or a tool, then select a tile. Drag to lay a belt. Select a tile again with the same tool to turn what stands there. A splitter shares pieces among its free sides, and belts can run into each other to join. A checkpoint throws faulty pieces away. The number of seconds is the time for one piece. Your plan stays in this browser.')
  k.note(panel,'With a keyboard, choose a tool, move to the picture and use the arrow keys. Enter uses the tool, Shift and an arrow lay a belt, R turns and Delete removes.')
 }
 const chevron=(x,y,z,d,col,s=1)=>g.put(x,y,z,d*Math.PI/2,s,()=>{g.box(-.02,.1,0,.34,.07,.014,col,{rot:-.75,glow:.3,noShadow:1});g.box(-.02,-.1,0,.34,.07,.014,col,{rot:.75,glow:.3,noShadow:1})})
 function paintBuild(pen){
  const C=colors;g.box(W-1,H-1,-.1,W*2,H*2,.1,C.paper,{noShadow:1})
  for(let x=0;x<=W;x++)g.box(x*2-1,H-1,0,.06,H*2,.004,C.line,{noShadow:1});for(let y=0;y<=H;y++)g.box(W-1,y*2-1,0,W*2,.06,.004,C.line,{noShadow:1})
  g.put(-.3,MID*2,0,0,1,()=>store(g,C,()=>{}));g.box(.6,MID*2,.36,.8,1,.12,C.belt);g.put((W-1)*2+.1,MID*2,0,0,1,()=>truck(g,C))
  const run=line.time*SPEED%1
  floor.forEach((q,i)=>{if(!q)return;const x=i%W*2,y=(i/W|0)*2
   g.put(x,y,0,q.d*Math.PI/2,1,()=>{
    if(q.t==='s'){g.box(0,0,0,1.5,1.5,.36,C.dark);g.box(0,0,.36,2,1,.12,C.belt);g.box(0,0,.361,1,2,.12,C.belt);g.cyl(0,0,.48,.42,.03,C.accent)}
    else{
     // A belt in a bend starts at the side where pieces come in.
     g.box(0,0,.36,2,1,.12,C.belt);for(const s of [-1,1]){g.box(.62,s*.52,.3,.76,.05,.22,C.metal);g.box(-.62,s*.52,.3,.76,.05,.22,C.metal);g.box(.7,s*.4,0,.07,.07,.36,C.dark);g.box(-.7,s*.4,0,.07,.07,.36,C.dark)}
     if(q.t==='m'){const it=line.slot[i],s=steps()[q.k],n=s[4]-1/SPEED,u=it&&!it.done?Math.min(1,it.work/n):0;MACHINE[s[1]](g,C,u,u?line.time:0,s[3])}
     if(q.t==='c')MACHINE.scan(g,C,line.slot[i]?Math.min(.99,line.slot[i].work/.4):0,0)
    }
    if(q.t==='b')chevron(-.25+run*.5,0,.484,0,C.metal);else if(q.t!=='s')chevron(.8,0,.484,0,C.accent,.8)
   })
   if(q.t==='b')for(let d=0;d<4;d++){if(d===q.d||d===(q.d+2)%4)continue;const j=i-DX[d]-DY[d]*W,n=line.cells[j];if(n&&((i%W)-DX[d]>=0&&(i%W)-DX[d]<W)&&(n.t==='s'||n.d===d))g.box(x-DX[d]*.75,y-DY[d]*.75,.36,DX[d]?.5:1,DX[d]?1:.5,.118,C.belt)}
  })
  for(const it of line.items){const [x,y,d]=line.place(it);g.put(x*2,y*2,.49,d*Math.PI/2+(it.bad?.5:0),.92,()=>thing(it.stage));if(it.bad)g.cyl(x*2,y*2,.488,.55,.014,C.ink,{noShadow:1})}
  const mark=(i,col)=>{const x=i%W*2,y=(i/W|0)*2;for(const s of [-1,1]){g.box(x,y+s*.95,.015,2,.1,.03,col,{glow:.7,noShadow:1});g.box(x+s*.95,y,.015,.1,2,.03,col,{glow:.7,noShadow:1})}}
  if(cur!==null&&tool.t!=='look'||cur!==null&&document.activeElement===c.el&&c.el.matches(':focus-visible')){mark(cur,C.accent);if(!floor[cur]&&!['look','no','turn','s'].includes(tool.t))chevron(cur%W*2,(cur/W|0)*2,.02,face,C.accent,1.6)}
  finish()
  floor.forEach((q,i)=>{if(q?.t!=='m')return;const x=i%W*2,y=(i/W|0)*2,[X,Y]=pipe(x,y,2.75);if(X<-20||X>CW+20||Y<-20||Y>CH+20)return
   badge(pen,X,Y,String(q.k+1),false,'')
   if(line.time>5){const f=Math.min(1,line.busy[i]/line.time),w=34;pen.fillStyle=k.color('paper');pen.fillRect(X-w/2-1,Y+17,w+2,8);pen.strokeStyle=k.color('ink');pen.lineWidth=1;pen.strokeRect(X-w/2-1,Y+17,w+2,8);pen.fillStyle=k.color('red');pen.fillRect(X-w/2,Y+18,w*f,6)}})
  for(const i of Object.keys(line.why)){if(!line.slot[i])continue;const [X,Y]=pipe(i%W*2,(i/W|0)*2,1.7);badge(pen,X,Y,'!',true,'')}
 }
 // ----- Pointer and keyboard -----
 const tile=(X,Y)=>{const [x,y]=cam.floor(X,Y,.3),a=Math.round(x/2),b=Math.round(y/2);return a<0||b<0||a>=W||b>=H?-1:at(a,b)}
 let hold=null
 const el=c.el;el.tabIndex=0;el.setAttribute('role','application')
 el.onpointerdown=e=>{const [X,Y]=c.at(e);hold={X,Y,x:X,y:Y,far:false};if(mode&&tool.t!=='look'){const i=tile(X,Y);cur=i<0?null:i;hold.i=i;if(tool.t==='b'){laying=i}}el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{
  const [X,Y]=c.at(e)
  if(!hold){if(mode&&tool.t!=='look'){const i=tile(X,Y);if((i<0?null:i)!==cur){cur=i<0?null:i;c.draw()}el.style.cursor='crosshair'}else el.style.cursor='grab';return}
  if(Math.hypot(X-hold.X,Y-hold.Y)>7)hold.far=true
  if(mode&&tool.t!=='look'){
   const i=tile(X,Y);if(i<0||i===cur)return;const was=cur;cur=i
   if(tool.t==='b'&&laying>=0&&laying!==null)lay(laying,i);else if(tool.t==='no'&&was!==null){if(!hold.cut){hold.cut=true;use(hold.i)}use(i)}
   c.draw();return
  }
  if(!hold.far)return
  const dx=X-hold.x,dy=Y-hold.y;hold.x=X;hold.y=Y;glide.stop()
  if(mode){const m=cam.span/CW,q=dy*m/Math.sin(cam.pitch);cam.x+=-dx*m*cam.rt[0]+q*cam.f[0];cam.y+=-dx*m*cam.rt[1]+q*cam.f[1];whole=false}
  else{cam.yaw-=dx*.006;if(e.pointerType!=='touch')cam.pitch=Math.max(.3,Math.min(1.2,cam.pitch+dy*.004));if(whole)Object.assign(cam,cam.fit(...boxOf(),CW,CH))}
  c.draw()
 }
 el.onpointerup=()=>{
  const q=hold;hold=null;if(!q)return
  if(mode){if(tool.t!=='look'&&!q.cut&&(laying===null||cur===laying)&&cur===(q.i<0?null:q.i))use(q.i);laying=null;return}
  if(!q.far){let best=-1,d=small?46:60;steps().forEach((s,i)=>{const [x,y]=path(stop(i));for(const z of [3,1.6,.6]){const [X,Y]=cam.see(x,y,z),r=Math.hypot(X-q.X,Y-q.Y);if(r<d){d=r;best=i}}});if(best>=0)choose(best)}
 }
 el.onpointercancel=()=>{hold=null;laying=null}
 el.onpointerleave=()=>{if(!hold&&cur!==null&&document.activeElement!==el){cur=null;c.draw()}}
 // Lay a belt from tile a toward tile b, one step at a time, so that a fast pointer leaves no gap.
 function lay(a,b){
  const list=[];let i=a
  while(i!==b){const x=i%W,y=i/W|0,u=b%W-x,v=(b/W|0)-y,d=Math.abs(u)>=Math.abs(v)?(u>0?0:2):(v>0?1:3),j=i+DX[d]+DY[d]*W;face=d
   if(!floor[i]||floor[i].t==='b')list.push([i,{t:'b',d}]);if(j===b&&!floor[j])list.push([j,{t:'b',d}]);i=j}
  commit(list);laying=b;hint(true)
 }
 el.onkeydown=e=>{
  const v={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
  if(!mode){if(v){e.preventDefault();cam.yaw-=v[0]*.12;cam.pitch=Math.max(.3,Math.min(1.2,cam.pitch+v[1]*.08));if(whole)Object.assign(cam,cam.fit(...boxOf(),CW,CH));c.draw()}return}
  if(cur===null&&(v||e.key==='Enter'||e.key===' '))cur=at(1,MID)
  else if(v){
   // Choose the direction on the floor that lies closest to the arrow on the screen.
   let d=0,most=-9;for(let q=0;q<4;q++){const s=(DX[q]*cam.rt[0]+DY[q]*cam.rt[1])*v[0]+(DX[q]*cam.f[0]+DY[q]*cam.f[1])*v[1]+(q%2?0:.001);if(s>most+1e-6){most=s;d=q}}
   const x=cur%W+DX[d],y=(cur/W|0)+DY[d];if(x>=0&&y>=0&&x<W&&y<H){const j=at(x,y);if(e.shiftKey){lay(cur,j)}cur=j}
  }
  else if(e.key==='Enter'||e.key===' ')use(cur)
  else if((e.key==='r'||e.key==='R')&&cur!==null&&!e.metaKey&&!e.ctrlKey){const q=floor[cur];face=((q?q.d:face)+3)%4;if(q&&q.t!=='s')commit([[cur,{...q,d:face}]])}
  else if((e.key==='Delete'||e.key==='Backspace')&&cur!==null)commit([[cur,null]])
  else return
  e.preventDefault();live.textContent=cur===null?'':about(cur);hint(true);c.draw()
 }
 el.onfocus=el.onblur=()=>c.draw()
 if(g){k.listen(glass,'webglcontextlost',e=>e.preventDefault());k.listen(glass,'webglcontextrestored',()=>{g.restore();c.draw()});k.ends(()=>g.gl.getExtension('WEBGL_lose_context')?.loseContext())}
 // ----- Changing the mode or the product -----
 ticker=k.clock(dt=>mode?buildTick(dt):watchTick(dt),on=>{if(mode)parts.run.textContent=on?'Pause':over?'Run again':line.time?'Continue':'Start';else{parts.play.textContent=on?'Pause the line':'Start the line';if(!on)tell()}})
 function enter(){
  if(ticker.on)ticker.stop()
  panel.innerHTML=top.innerHTML='';parts={};mine.hidden=product().id!=='own';step=-1;follow=until=-1;phase=.99;elapsed=0;cur=null;past=[];cam.yaw=mode?.42:.5;cam.pitch=.6155
  ask.innerHTML=mode?'Your factory gets raw material on the left and a truck on the right. Ship the order within 3 minutes and stay within the budget.':product().ask
  el.style.touchAction=mode?'none':'pan-y'
  if(mode){floor=load();fresh();buildPanel();money();hint();c.el.setAttribute('aria-label','The floor of your factory, 16 by 9 tiles. The numbers name the steps.')}else{watchPanel();count();tell()}
  // A phone starts close to the raw material, because the whole floor would be too small to touch.
  if(mode&&small){whole=false;go({x:7,y:7.5,span:15})}else home(false)
 }
 enter()
}
Object.assign(window.simulations.engineering,{
'the-factory'(k){open(k)}
})
// The parts without a picture, for tests of the rules
Object.assign(window.simulations.engineering['the-factory'],{PRODUCTS,plan,plant,price,budget,capacity,at})
})();
