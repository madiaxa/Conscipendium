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
