'use strict';
;(function(){
// The solver below is src/fluid.js. The article shows the same file in parts.
// == grid ==
// A flow of air on a grid of square cells. Every part can be run without a web page.
const WALL = 0, PLATE = 1, AIR = 2, OPEN = 3   // A PLATE is a wall that keeps its own smoke and warmth.

function makeFluid(nx, ny, h) {
  const row = () => new Float32Array(nx * ny)
  return {
    nx, ny, h,                                 // cells across, cells up, width of one cell
    kind: new Uint8Array(nx * ny).fill(AIR),
    u: row(), v: row(),                        // speed through the left side and the bottom side of each cell
    p: row(),                                  // pressure divided by density
    smoke: row(), warm: row(),                 // carried along with the air
    wallU: row(), wallV: row(),                // speed of the wall cells
    was: row(), there: row(),                  // scratch space
    viscosity: 0, lift: 0, layering: 0,
    sweeps: 40, leftover: 0
  }
}

// == walls ==
// The air at a wall moves with the wall.
function holdWalls(f) {
  const { nx, ny, kind, u, v, smoke, warm } = f
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = i + j * nx
    if (kind[c] > PLATE) continue
    u[c] = f.wallU[c]; if (i < nx - 1) u[c + 1] = f.wallU[c]
    v[c] = f.wallV[c]; if (j < ny - 1) v[c + nx] = f.wallV[c]
    if (kind[c] === PLATE) continue
    // An ordinary wall copies smoke and warmth from the air beside it, so it neither adds nor removes any.
    let n = 0, s = 0, w = 0
    for (const d of [i && c - 1, i < nx - 1 && c + 1, j && c - nx, j < ny - 1 && c + nx])
      if (d && kind[d] > PLATE) { n++; s += smoke[d]; w += warm[d] }
    if (n) { smoke[c] = s / n; warm[c] = w / n }
  }
}

// == carry ==
// Read a quantity between grid points, as a mix of the four nearest values.
function look(q, nx, ny, x, y) {
  x = Math.max(0, Math.min(nx - 1.001, x)); y = Math.max(0, Math.min(ny - 1.001, y))
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, c = i + j * nx
  return (1 - b) * ((1 - a) * q[c] + a * q[c + 1]) + b * ((1 - a) * q[c + nx] + a * q[c + nx + 1])
}

// Move one quantity with the wind. side is 0 for cell centers, 1 for left sides, 2 for bottom sides.
function carry(f, q, side, dt, U, V) {
  const { nx, ny, kind, was, there } = f, k = dt / f.h
  was.set(q); there.set(q)
  const each = work => {
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx; i++) {
      const c = i + j * nx
      if (kind[c] < AIR || (side === 1 && kind[c - 1] < AIR) || (side === 2 && kind[c - nx] < AIR)) continue
      const r = i < nx - 1 ? c + 1 : c          // the last column has no right-hand neighbor
      const a = side === 1 ? U[c] : side === 2 ? (U[c] + U[r] + U[c - nx] + U[r - nx]) / 4 : (U[c] + U[r]) / 2
      const b = side === 2 ? V[c] : side === 1 ? (V[c] + V[c - 1] + V[c + nx] + V[c + nx - 1]) / 4 : (V[c] + V[c + nx]) / 2
      work(c, i, j, a * k, b * k)
    }
  }
  // First guess: what was upstream a moment ago is here now.
  each((c, i, j, a, b) => { there[c] = look(was, nx, ny, i - a, j - b) })
  // Carry the guess back. It should return the old value. Half of the miss corrects the guess.
  each((c, i, j, a, b) => {
    const guess = there[c] + (was[c] - look(there, nx, ny, i + a, j + b)) / 2
    const x = Math.max(0, Math.min(nx - 1.001, i - a)), y = Math.max(0, Math.min(ny - 1.001, j - b))
    const d = Math.floor(x) + Math.floor(y) * nx, A = was[d], B = was[d + 1], C = was[d + nx], D = was[d + nx + 1]
    q[c] = Math.max(Math.min(A, B, C, D), Math.min(Math.max(A, B, C, D), guess))
  })
}

// == push ==
// Warm air is pushed up. In layered air, rising brings a parcel among warmer neighbors.
function push(f, dt) {
  const { nx, ny, kind, v, warm } = f
  if (!f.lift) return
  for (let c = nx; c < nx * (ny - 1); c++) if (kind[c] === AIR) {
    if (f.layering) warm[c] -= dt * f.layering * (v[c] + v[c + nx]) / 2
    if (kind[c - nx] === AIR) v[c] += dt * f.lift * (warm[c] + warm[c - nx]) / 2
  }
}

// == rub ==
// Viscosity shares speed between neighbors. Warmth spreads in the same way.
function rub(f, dt) {
  if (!f.viscosity) return
  const { nx, ny, h, kind, was } = f, parts = Math.ceil(dt * f.viscosity / (h * h) / .2), k = dt * f.viscosity / (h * h) / parts
  const speed = (q, wall, back) => {            // back is the step to the other cell that shares the side
    was.set(q)
    const from = (c, d) => {
      if (d < 0 || d >= nx * ny) return 0
      const one = kind[d] < AIR, two = kind[d - back] < AIR
      if (!one && !two) return was[d] - was[c]
      if (one && two) return 2 * (wall[d] - was[c])   // the wall is only half a cell away
      return was[d] - was[c]
    }
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const c = i + j * nx
      if (kind[c] >= AIR && kind[c - back] >= AIR) q[c] += k * (from(c, c - 1) + from(c, c + 1) + from(c, c - nx) + from(c, c + nx))
    }
  }
  const heat = q => {
    was.set(q)
    const from = (c, d) => kind[d] === WALL ? 0 : (kind[d] === PLATE ? 2 : 1) * (was[d] - was[c])
    for (let c = nx; c < nx * (ny - 1); c++) if (kind[c] === AIR) q[c] += k * (from(c, c - 1) + from(c, c + 1) + from(c, c - nx) + from(c, c + nx))
  }
  for (let n = 0; n < parts; n++) { speed(f.u, f.wallU, 1); speed(f.v, f.wallV, nx); if (f.lift) heat(f.warm) }
}

// == pressure ==
// Find the pressure that stops air from piling up, then let it push.
function balance(f, dt) {
  const { nx, ny, h, kind, u, v, p, there } = f, k = h / dt
  const gas = c => kind[c] >= AIR ? 1 : 0, cells = []
  // Take the cells like the squares of a chessboard, one color first and then the other.
  for (const color of [0, 1]) for (let c = nx; c < nx * (ny - 1); c++) if (kind[c] === AIR && (c % nx + Math.floor(c / nx)) % 2 === color) {
    there[c] = k * (u[c + 1] - u[c] + v[c + nx] - v[c])   // net outflow
    const W = gas(c - 1), E = gas(c + 1), S = gas(c - nx), N = gas(c + nx)
    if (W + E + S + N) cells.push(c, W, E, S, N)
  }
  const list = Int32Array.from(cells)
  for (let n = 0; n < f.sweeps; n++) for (let m = 0; m < list.length; m += 5) {
    const c = list[m], W = list[m + 1], E = list[m + 2], S = list[m + 3], N = list[m + 4]
    const wanted = (W * p[c - 1] + E * p[c + 1] + S * p[c - nx] + N * p[c + nx] - there[c]) / (W + E + S + N)
    p[c] += 1.9 * (wanted - p[c])            // step a little past the wanted value, which settles sooner
  }
  for (let c = nx; c < nx * (ny - 1); c++) if (kind[c] >= AIR) {
    if (c % nx && kind[c - 1] >= AIR) u[c] -= (p[c] - p[c - 1]) / k
    if (kind[c - nx] >= AIR) v[c] -= (p[c] - p[c - nx]) / k
  }
  f.leftover = 0
  for (let m = 0; m < list.length; m += 5) {
    const c = list[m]
    f.leftover = Math.max(f.leftover, Math.abs(u[c + 1] - u[c] + v[c + nx] - v[c]) / h)
  }
}

// == step ==
function fastest(f) {
  let m = 1e-6
  for (let c = 0; c < f.u.length; c++) m = Math.max(m, Math.abs(f.u[c]), Math.abs(f.v[c]))
  return m
}
function step(f, dt) {
  holdWalls(f)
  const U = f.u.slice(), V = f.v.slice()        // the wind that does the carrying
  carry(f, f.u, 1, dt, U, V); carry(f, f.v, 2, dt, U, V)
  carry(f, f.smoke, 0, dt, U, V)
  if (f.lift) carry(f, f.warm, 0, dt, U, V)
  push(f, dt)
  rub(f, dt)
  holdWalls(f)
  balance(f, dt)
}

// ---------------------------------------------------------------- The simulator
const canvas=$('#flScreen'),ctx=canvas.getContext('2d')
const frameOf=(f,wind,slide=true,floor=true)=>{
 for(let j=0;j<f.ny;j++)for(let i=0;i<f.nx;i++){
  const c=i+j*f.nx,y=(j-.5)*f.h
  f.u[c]=wind(y)
  if(!i){f.kind[c]=PLATE;f.wallU[c]=wind(y)}
  else if(!j||j===f.ny-1){f.kind[c]=WALL;f.wallU[c]=slide||(j&&!floor)?wind(y):0}
  else if(i===f.nx-1)f.kind[c]=OPEN
 }
}
const box=f=>{for(let j=0;j<f.ny;j++)for(let i=0;i<f.nx;i++)if(!i||!j||i===f.nx-1||j===f.ny-1)f.kind[i+j*f.nx]=WALL}
const streaks=(f,wide)=>{for(let j=1;j<f.ny-1;j++){const s=Math.floor((j-1)/(f.ny-2)*wide)%2?0:1;for(let i=0;i<f.nx;i++)f.smoke[i+j*f.nx]=s}}
const solid=(f,inside)=>{for(let j=1;j<f.ny-1;j++)for(let i=1;i<f.nx-1;i++)if(inside((i-.5)*f.h,(j-.5)*f.h)){const c=i+j*f.nx;f.kind[c]=WALL;f.u[c]=0;f.body[c]=1}}
const g=9.81
// high is the real height of the picture in meters. The picture is always 2.4 times as long.
const scenes=[
 {name:'Round post',high:1,pace:1,view:0,size:.15,wind:1,
  set:[['Reynolds number',10,600,10,150]],
  make(f,re){f.viscosity=.15/re;frameOf(f,()=>1);streaks(f,17);solid(f,(x,y)=>Math.hypot(x-.5,y-.49)<.075)},
  hint:'Set the Reynolds number to 30 and wait until the flow settles. Then try 150. The chart below shows the up-and-down speed at the marked point behind the post.',spot:[.95,.49]},
 {name:'Wing',high:1,pace:1,view:1,size:.5,wind:1,
  set:[['Angle to the wind (°)',-10,40,1,8],['Reynolds number',100,3000,100,1500]],
  make(f,a,re){f.viscosity=.5/re;frameOf(f,()=>1);streaks(f,17);const s=Math.sin(a*Math.PI/180),c=Math.cos(a*Math.PI/180)
   solid(f,(x,y)=>{const X=x-.62,Y=y-.5,k=(X*c-Y*s)/.5+.3,t=(X*s+Y*c)/.5;return k>0&&k<1&&Math.abs(t)<Math.max(.75*(.2969*Math.sqrt(k)-.126*k-.3516*k*k+.2843*k**3-.1036*k**4),.014)})},
  hint:'Look at the pressure view. Raise the angle in small steps and watch the lift. At what angle does the flow leave the top?',spot:[1.4,.5]},
 {name:'Two streams',high:1,pace:1,view:0,size:.06,wind:1,
  set:[['Speed of the lower stream (m/s)',.1,1,.05,.35],['Viscosity (cm²/s)',1,40,1,2]],
  make(f,low,nu){f.viscosity=nu*1e-4;f.shake=.09;frameOf(f,y=>(1+low)/2+(1-low)/2*Math.tanh((y-.5)/.025));for(let j=1;j<f.ny-1;j++)for(let i=0;i<f.nx;i++)f.smoke[i+j*f.nx]=(j-.5)*f.h<.5?1:0},
  hint:'The two streams meet at a sharp edge. Rows of clouds that look like breaking waves form in the same way. Make the speeds equal and the rolls disappear.',spot:[1.4,.5]},
 {name:'Warm ground',high:1000,pace:1,view:2,size:1000,wind:3,
  set:[['Ground warmer than the air above by (K)',.5,8,.5,3],['Mixing by small eddies (m²/s)',2,40,1,6]],
  make(f,d,nu){f.viscosity=nu;f.lift=g/300;box(f);for(let i=0;i<f.nx;i++){f.kind[i]=f.kind[i+(f.ny-1)*f.nx]=PLATE;f.warm[i]=d/2;f.warm[i+(f.ny-1)*f.nx]=-d/2}
   for(let j=1;j<f.ny-1;j++)for(let i=1;i<f.nx-1;i++)f.warm[i+j*f.nx]=.12*d*Math.sin(i*1.7+j*2.3)*Math.sin(i*.31)},
  hint:'Nothing sets the size of the bubbles in advance. Warm air leaves the ground in narrow plumes, and cooler air sinks in between.',spot:[1.2,.5]},
 {name:'Cold pool',high:1000,pace:1,view:2,size:400,wind:10,
  set:[['Colder than its surroundings by (K)',1,12,.5,6],['Depth of the cold air (m)',150,800,50,400]],
  make(f,d,deep){f.viscosity=3;f.lift=g/300;box(f);for(let j=0;j<f.ny;j++)for(let i=0;i<f.nx;i++)if((i-.5)*f.h<500&&(j-.5)*f.h<deep){f.warm[i+j*f.nx]=-d;f.smoke[i+j*f.nx]=1}},
  hint:'Rain has cooled the air under a storm. Watch the front run along the ground and lift the warm air ahead of it. The result gives the speed of the front.',spot:[1.2,.1]},
 {name:'Hill in stable air',high:10000,pace:1,view:3,size:1000,wind:10,
  set:[['Warming with height, θ (K per km)',0,12,1,4],['Wind (m/s)',5,20,1,10]],
  make(f,s,w){f.viscosity=12;f.lift=g/300;f.layering=s/1000;frameOf(f,()=>w,true);streaks(f,21);for(let i=1;i<f.nx-1;i++)f.wallU[i]=w
   solid(f,(x,y)=>y<1000/(1+((x-6500)/1000)**2)-90)},
  hint:'Behind the hill the air swings up and down like a weight on a spring. Compare the length of one wave with 2πU/N. Then take the stability away.',spot:[1.2,.4]},
 {name:'Empty room',high:1,pace:1,view:0,size:1,wind:1,
  set:[['Viscosity (cm²/s)',.5,50,.5,2]],
  make(f,nu){f.viscosity=nu*1e-4;f.lift=g/300;box(f)},
  hint:'Drag to blow on the air, or choose a tool and build a room of your own. Warm the air at one end and see where the current goes.',spot:[1.2,.5]}
]
let scene=scenes[0],values=[],detail=64,f,clock=0,view=0,tool=0,timer=0,trace=[],cursor=null,arrows=false,kicked=false
const views=['Smoke','Pressure','Warmth','Up and down','Spin','Speed']
const buffer=document.createElement('canvas');let bctx,image
const shades=()=>{
 const st=typeof getComputedStyle==='function'?getComputedStyle(document.body):null,read=(k,d)=>{const s=(st?.getPropertyValue?.('--'+k)||'').trim(),m=s.replace('#','');return /^[0-9a-f]{6}$/i.test(m)?[0,2,4].map(i=>parseInt(m.slice(i,i+2),16)):/^[0-9a-f]{3}$/i.test(m)?[...m].map(x=>parseInt(x+x,16)):d}
 return {paper:read('paper',[255,255,255]),ink:read('ink',[33,33,34]),red:read('red',[173,50,37]),neg:read('neg',[86,112,143]),muted:read('muted',[102,104,109])}
}
function build(){
 const ny=detail+2,nx=Math.round(2.4*detail)+2
 f=makeFluid(nx,ny,scene.high/detail);f.body=new Uint8Array(nx*ny)
 scene.make(f,...values);holdWalls(f)
 clock=0;trace=[];kicked=false
 buffer.width=nx;buffer.height=ny;bctx=buffer.getContext?.('2d');image=bctx?.createImageData?.(nx,ny)
 f.sweeps=sweeps
 paint();report()
}
// Net push of the air on the body, for one meter of width and a density of 1.2 kg/m³.
function grip(){
 let x=0,y=0;const {nx,ny,kind,p,u,v,body,h}=f,r=2*f.viscosity
 for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
  const c=i+j*nx;if(!body[c])continue
  if(kind[c-1]===AIR){x+=p[c-1]*h;y+=r*v[c-1]}if(kind[c+1]===AIR){x-=p[c+1]*h;y+=r*v[c+1]}
  if(kind[c-nx]===AIR){y+=p[c-nx]*h;x+=r*u[c-nx]}if(kind[c+nx]===AIR){y-=p[c+nx]*h;x+=r*u[c+nx]}
 }
 return [x,y]
}
function advance(){
 const cap=f.h/scene.wind,dt=Math.min(cap,.8*f.h/fastest(f))
 if(f.shake)for(let j=1;j<f.ny-1;j++)f.wallV[j*f.nx]=f.shake*(Math.sin(clock*9)+.6*Math.sin(clock*4.5))*Math.exp(-((((j-.5)*f.h-.5)/.05)**2))
 if(!kicked&&(scene===scenes[0])&&clock>.3){for(let j=1;j<f.ny-1;j++)for(let i=Math.round(.62/f.h);i<Math.round(.75/f.h);i++)f.v[i+j*f.nx]+=.25*Math.exp(-((((j-.5)*f.h-.5)/.1)**2));kicked=true}
 step(f,dt);clock+=dt
 const [sx,sy]=scene.spot,c=Math.round(sx*scene.high/f.h)+Math.round(sy*scene.high/f.h)*f.nx
 trace.push([clock,f.v[c]]);if(trace.length>900)trace.shift()
}
const spinAt=c=>(f.v[c+1]-f.v[c-1]+f.v[c+1+f.nx]-f.v[c-1+f.nx])/(4*f.h)-(f.u[c+f.nx]-f.u[c-f.nx]+f.u[c+1+f.nx]-f.u[c+1-f.nx])/(4*f.h)
function paint(){
 if(!image?.data)return
 const {nx,ny,kind,p,smoke,warm,u,v}=f,s=shades(),d=image.data,q=scene.wind*scene.wind
 let mean=0,n=0,hot=.01;for(let c=0;c<nx*ny;c++)if(kind[c]===AIR){mean+=p[c];n++;hot=Math.max(hot,Math.abs(warm[c]))}mean/=n||1
 if(scene.set.length>1&&scene!==scenes[6])hot=Math.max(hot*.7,.01)
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const c=i+j*nx,a=4*(i+(ny-1-j)*nx);let r
  if(kind[c]<AIR&&i&&i<nx-1&&j&&j<ny-1)r=s.muted
  else{
   const k=Math.min(Math.max(i,1),nx-2)+Math.min(Math.max(j,1),ny-2)*nx
   let t=view===0?smoke[k]*.8:view===1?1.3*(p[k]-(scene.high===1?0:mean))/q:view===2?warm[k]/hot*.85:view===3?(v[k]+v[k+nx])/2/scene.wind*1.6:view===4?spinAt(k)*scene.high/scene.wind/14:Math.hypot(u[k]+u[k+1],v[k]+v[k+nx])/2/scene.wind*.55
   if(!(view===1||view===3||view===2||view===4))t=Math.max(0,t)
   t=Math.max(-1,Math.min(1,t));const to=view===0?s.ink:t>0?s.red:s.neg,m=Math.abs(t)
   r=[0,1,2].map(z=>s.paper[z]+(to[z]-s.paper[z])*m)
  }
  d[a]=r[0];d[a+1]=r[1];d[a+2]=r[2];d[a+3]=255
 }
 bctx.putImageData(image,0,0)
 const W=canvas.width,H=canvas.height,sx=W/(nx-2),sy=H/(ny-2)
 ctx.imageSmoothingEnabled=true;ctx.drawImage(buffer,1,1,nx-2,ny-2,0,0,W,H)
 const css=z=>'rgb('+z.join(',')+')'
 if(arrows){
  ctx.strokeStyle=ctx.fillStyle=css(s.ink);ctx.lineWidth=1.6
  const gap=Math.round(detail/12)
  for(let j=gap>>1;j<ny-1;j+=gap)for(let i=gap>>1;i<nx-1;i+=gap){
   const c=i+j*nx;if(kind[c]!==AIR)continue
   const a=(u[c]+u[c+1])/2/scene.wind,b=(v[c]+v[c+nx])/2/scene.wind,m=Math.hypot(a,b);if(m<.03)continue
   const L=Math.min(1.5,m)/m*gap*sx*.62,x=(i-.5)*sx,y=H-(j-.5)*sy,X=x+a*L,Y=y-b*L,t=Math.atan2(Y-y,X-x)
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.moveTo(X-7*Math.cos(t-.45),Y-7*Math.sin(t-.45));ctx.lineTo(X,Y);ctx.lineTo(X-7*Math.cos(t+.45),Y-7*Math.sin(t+.45));ctx.stroke()
  }
 }
 const [px,py]=scene.spot;ctx.strokeStyle=css(s.red);ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(px/2.4*W,H-py*H,7,0,7);ctx.stroke()
 if(cursor){const x=cursor[0]*sx,y=H-cursor[1]*sy;ctx.strokeStyle=css(s.ink);ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(x,y,16,0,7);ctx.moveTo(x-24,y);ctx.lineTo(x+24,y);ctx.moveTo(x,y-24);ctx.lineTo(x,y+24);ctx.stroke();ctx.setLineDash([])}
}
// Upward crossings of the middle value give the period of a regular swing.
function rhythm(){
 const late=trace.slice(-600);if(late.length<120)return null
 const v=late.map(a=>a[1]),lo=Math.min(...v),hi=Math.max(...v);if(hi-lo<.12*scene.wind)return null
 const mid=(lo+hi)/2,at=[];let low=false
 late.forEach(([t,x])=>{if(x<mid-.15*(hi-lo))low=true;else if(low&&x>mid){at.push(t);low=false}})
 return at.length>3?(at.at(-1)-at[0])/(at.length-1):null
}
function report(){
 const real=scene.high>1,time=real?round(clock/60,1)+' min':round(clock,2)+' s',cn=.8,k=scenes.indexOf(scene)
 let s=(real?commas(scene.high*2.4)+' m by '+commas(scene.high)+' m':'2.4 m by 1 m')+' · Time '+time+' · Fastest air '+round(fastest(f),real?1:2)+' m/s. '
 if(k===0){const T=rhythm(),[x]=grip();s+='Reynolds number '+commas(.15/f.viscosity)+'. '+(clock>1?'Drag '+round(1.2*x,3)+' N for each meter of post, drag coefficient '+round(x/(.5*.15),2)+'. ':'')+(T?'One swing takes '+round(T,2)+' s, so thickness ÷ (wind × period) = '+round(.15/T,2)+'.':clock>6?'No regular swing at the marked point.':'')}
 if(k===1){const [x,y]=grip();s+=clock>1?'Lift '+round(1.2*y,2)+' N and drag '+round(1.2*x,2)+' N for each meter of span. Lift coefficient '+round(y/.25,2)+'.':'The forces appear after one second.'}
 if(k===2)s+='Difference in speed '+round(1-values[0],2)+' m/s.'
 if(k===3)s+='Convection carries warm air up in plumes and cool air down between them.'
 if(k===4){let far=0;for(let i=2;i<f.nx-2;i++)if(f.warm[i+2*f.nx]<-.35*values[0])far=i;const x=far*f.h;if(!f.marks)f.marks=[];if(x>800&&x<2100&&(!f.marks.length||x>f.marks.at(-1)[1]))f.marks.push([clock,x]);const m=f.marks,sp=m.length>5?(m.at(-1)[1]-m[0][1])/(m.at(-1)[0]-m[0][0]):0,ref=Math.sqrt(g*values[0]/300*values[1]);s+='The front is '+commas(Math.max(0,x-500))+' m from the edge of the storm. '+(sp?'It moves at '+round(sp,1)+' m/s. √(g′d) is '+round(ref,1)+' m/s, so the ratio is '+round(sp/ref,2)+'.':'')}
 if(k===5){const N=Math.sqrt(g/300*f.layering);s+=N?'N = '+round(N,4)+' per second. 2πU/N is '+round(2*Math.PI*values[1]/N/1000,1)+' km. U/(N × 1,000 m) is '+round(values[1]/N/1000,2)+'.':'Without layering nothing pulls the air back.'}
 s+=' Leak: '+(f.leftover*scene.high/scene.wind<1e-3?'below 0.001':round(f.leftover*scene.high/scene.wind,3))+'.'
 $('#flRead').textContent=s
 if(trace.length>3){
  const t1=trace.at(-1)[0],t0=trace[0][0],m=Math.max(.02*scene.wind,...trace.map(a=>Math.abs(a[1])))*1.1,z=scene.high>1?60:1
  plotChart('#flTrace',[['Upward speed at the ring',trace.map(([t,x])=>[t/z,x]),'red']],[t0/z,t1/z,-m,m],scene.high>1?'Time (min)':'Time (s)','Speed (m/s)')
 }else plotChart('#flTrace',[['Upward speed at the ring',[[0,0],[1,0]],'red']],[0,1,-1,1],scene.high>1?'Time (min)':'Time (s)','Speed (m/s)')
}
let beat=0
function animate(){
 const start=performance.now();let n=0
 do{advance();n++}while(n<3&&performance.now()-start<9)
 paint();if(++beat%12===0)report()
 timer=requestAnimationFrame(animate)
}
function stopFluid(){if(timer)cancelAnimationFrame(timer);timer=0;$('#flGo').textContent='Start the air'}
$('#flGo').onclick=()=>{if(timer){stopFluid();report();return}$('#flGo').textContent='Pause';timer=requestAnimationFrame(animate)}
$('#flStep').onclick=()=>{stopFluid();advance();paint();report()}
$('#flReset').onclick=()=>{stopFluid();build()}
addEventListener('pagehide',stopFluid)
let sweeps=40
function choose(i){
 stopFluid();scene=scenes[i];values=scene.set.map(r=>r[4]);view=scene.view
 $('#flHint').textContent=scene.hint
 $('#flVars').innerHTML=''
 scene.set.forEach(([name,lo,hi,st,val],n)=>range($('#flVars'),'flVarsParam'+n,name,lo,hi,st,val,x=>{values[n]=x;const on=timer;stopFluid();build();if(on)$('#flGo').onclick()}))
 bank('#flView',views,k=>{view=k;paint()},view)
 build()
}
bank('#flTool',['Blow on the air','Add warm air','Add cold air','Build a wall','Remove a wall'],i=>{tool=i})
bank('#flDetail',['Coarse, 40 rows','Medium, 64 rows','Fine, 100 rows'],i=>{detail=[40,64,100][i];if(f){stopFluid();build()}},1)
bank('#flScene',scenes.map(s=>s.name),choose)
range($('#flMore'),'flSweeps','Rounds of pressure correction in each step',1,100,1,40,n=>{sweeps=n;f.sweeps=n})
$('#flArrows').onchange=()=>{arrows=$('#flArrows').checked;paint()}
function act(x,y,dx,dy){
 const {nx,ny,kind}=f,R=tool>2?1.6:detail/16,reach=Math.ceil(R*2),k=scene.wind*.35*64/detail
 for(let j=Math.max(1,Math.round(y)-reach);j<=Math.min(ny-2,Math.round(y)+reach);j++)for(let i=Math.max(1,Math.round(x)-reach);i<=Math.min(nx-2,Math.round(x)+reach);i++){
  const c=i+j*nx,r=Math.hypot(i-x,j-y),near=Math.exp(-r*r/(R*R))
  if(tool>2){if(r<=R+.3&&kind[c]!==OPEN){kind[c]=tool===3?WALL:AIR;f.body[c]=tool===3?1:0;if(tool===3)f.wallU[c]=f.wallV[c]=f.warm[c]=f.smoke[c]=0}}
  else if(kind[c]===AIR){
   if(!tool){f.u[c]+=k*near*dx;f.v[c]+=k*near*dy;f.smoke[c]=Math.min(1,f.smoke[c]+near*.5)}
   else{const heat=(scene.high===1?25:5)*(tool===1?1:-1);if(!f.lift)f.lift=g/300;f.warm[c]+=(heat-f.warm[c])*near*.6;f.smoke[c]=Math.min(1,f.smoke[c]+near*.5)}
  }
 }
}
let held=null
const place=e=>{const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)/b.width*(f.nx-2)+.5,(1-(e.clientY-b.top)/b.height)*(f.ny-2)+.5]}
canvas.onpointerdown=e=>{held=place(e);canvas.setPointerCapture?.(e.pointerId);act(...held,0,0);paint()}
canvas.onpointermove=e=>{if(!held)return;const q=place(e),n=Math.max(1,Math.ceil(Math.hypot(q[0]-held[0],q[1]-held[1])/1.5)),cap=z=>Math.max(-3,Math.min(3,z));for(let i=1;i<=n;i++)act(held[0]+(q[0]-held[0])*i/n,held[1]+(q[1]-held[1])*i/n,cap(q[0]-held[0])/n,cap(q[1]-held[1])/n);held=q;if(!timer)paint()}
canvas.onpointerup=canvas.onpointercancel=()=>{held=null}
canvas.onfocus=()=>{if(canvas.matches?.(':focus-visible')&&!cursor){cursor=[f.nx/2,f.ny/2];paint()}}
canvas.onblur=()=>{cursor=null;paint()}
canvas.onkeydown=e=>{
 const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
 if(!m&&e.key!==' ')return
 e.preventDefault();if(!cursor)cursor=[f.nx/2,f.ny/2]
 if(m){const q=[Math.max(1,Math.min(f.nx-2,cursor[0]+2*m[0])),Math.max(1,Math.min(f.ny-2,cursor[1]+2*m[1]))];if(e.shiftKey)act(...q,2*m[0],2*m[1]);cursor=q}
 else act(...cursor,0,2)
 paint()
}
// The download holds exactly the listings on the page.
$('#flSave').onclick=()=>{
 const code=['grid','walls','carry','push','rub','pressure','step','scene','screen'].map(k=>$('#flCode-'+k).textContent).join('\n\n')
 const page='<!DOCTYPE html>\n<html lang="en">\n<meta charset="utf-8">\n<title>Wind tunnel</title>\n<style>body{font-family:sans-serif;max-width:60rem;margin:2rem auto;padding:0 1rem}canvas{width:100%;touch-action:none}</style>\n<h1>Wind tunnel</h1>\n<p>Drag across the picture to blow on the air.</p>\n<canvas width="960" height="412"></canvas>\n<\x73cript>\n'+code+'\n<\/script>\n</html>\n'
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([page],{type:'text/html'}));a.download='wind-tunnel.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
 $('#flSaveRead').textContent='Saved as wind-tunnel.html. Open it in a browser, or in a text editor to change it.'
}
// ---------------------------------------------------------------- The other laboratories
const turn=p=>.00014584*Math.sin(p*Math.PI/180),curve=(fn,a,b,n=80)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,fn(x)]})

sliders('#flBoatVars',[['Current (m/s)',0,2,.1,1],['Warmer downstream by (K per km)',-.5,.5,.02,.2],['Warming by the Sun (K per hour)',0,2,.1,.3]],(c,s,q)=>{
 const carried=-c*3.6*s,rate=q+carried,at=r=>curve(t=>15+r*t,0,3,2)
 plotChart('#flBoat',[['Bridge',at(rate),'red'],['Boat',at(q),'neg']],[0,3,Math.min(10,15+3*rate-1),Math.max(20,15+3*rate+1)],'Time (hours)','Temperature (°C)')
 $('#flBoatRead').textContent='The boat warms by '+round(q,2)+' K per hour. The current brings a change of '+round(carried,2)+' K per hour to the bridge. Together the bridge reads '+(Math.abs(rate)<.02?'almost no change.':round(rate,2)+' K per hour.')
})

sliders('#flTopVars',[['Inflow below (10⁻⁵ per second)',0,5,.1,2],['Top of the inflow layer (km)',.5,6,.1,2],['Outflow above (10⁻⁵ per second)',0,5,.1,.5]],(a,d,b)=>{
 const top=10,w=z=>z<=d?a*z*1e-2:(a*d-b*(z-d))*1e-2,net=a*d-b*(top-d),max=Math.max(.02,a*d*1e-2)*1.15,low=Math.min(0,net*1e-2)
 plotChart('#flTop',[['Upward speed',curve(w,0,top,60).map(([z,x])=>[x*100,z]),'red']],[low*100,max*100,0,top],'Upward speed (cm/s)','Height (km)',[[a*d,d,'','ink']])
  $('#flTopRead').textContent='The air rises fastest at '+round(d,1)+' km, at '+round(a*d,1)+' cm/s, or '+commas(a*d*36)+' m in an hour. '+(Math.abs(net)<.5?'Outflow balances inflow. No air collects, and the surface pressure stays the same.':net>0?'More flows in than out. Air collects, and the surface pressure rises.':'More flows out than in. The column loses air, and the surface pressure falls.')
})

sliders('#flGapVars',[['Wind before the gap (m/s)',2,25,1,10],['Open width left in the gap (%)',30,100,5,50]],(v,s)=>{
 const k=s/100,half=x=>95*(1-(1-k)*Math.exp(-(((x-310)/85)**2)))
 let art='';for(const e of [-1,1])art+='<path d="M10 '+(115+e*110)+curve(x=>115+e*half(x),10,610,60).map(([x,y])=>'L'+x.toFixed(1)+' '+y.toFixed(1)).join('')+'L610 '+(115+e*110)+'Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>'
 for(const q of [-.85,-.6,-.35,.35,.6,.85])art+='<path d="'+curve(x=>115+q*half(x),10,600,60).map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join('')+'" fill="none" stroke="var(--red)" stroke-width="2"/>'
 $('#flGap').innerHTML=art+svgTag(24,121,round(v,0)+' m/s')+svgTag(310,121,round(v/k,1)+' m/s','ink','middle')
 const q=.6*v*v,d=q*(1/k/k-1)
 $('#flGapRead').textContent='In the gap the wind blows at '+round(v/k,1)+' m/s. The pressure there is lower by '+commas(d)+' Pa, or '+round(d/100,2)+' hPa.'
})

const flowsOf=[['Bacterium in water',2e-5,1e-6,1e-6],['Swimming whale',5,20,1e-6],['Airliner wing',230,6,3.5e-5],['Flag in the garden',5,1,1.5e-5],['Tornado',80,800,1.5e-5],['Weather system',10,1e6,1.5e-5],['Bathtub drain',.1,.1,1e-6]]
const power=n=>{if(n<1e4&&n>=.01)return n>=100?commas(n):round(n,n<1?2:1);const e=Math.floor(Math.log10(n));return round(n/10**e,1)+' × 10'+String(e).replace('-','⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}
bank('#flScalePick',flowsOf.map(a=>a[0]),i=>{
 const [name,U,L,nu]=flowsOf[i]
 sliders('#flScaleVars',[['Speed, compared with the usual',.2,5,.1,1],['Size, compared with the usual',.2,5,.1,1]],(a,b)=>{
  const u=U*a,l=L*b,re=u*l/nu,ro=u/(1e-4*l)
  $('#flScaleRead').textContent=name+' at '+power(u)+' m/s and '+power(l)+' m. Reynolds number '+power(re)+': '+(re<1?'viscosity rules, and motion stops as soon as the push stops':re<2000?'smooth, orderly flow':'eddies of many sizes')+'. Rossby number '+power(ro)+': '+(ro<.3?'the turning of the Earth controls the flow':ro<10?'the turning of the Earth matters':'the turning of the Earth can be ignored')+'.'
 })
},1)

sliders('#flEddyVars',[['Energy fed to the eddies (W per 1,000 kg)',1,200,1,10],['Largest eddies (m)',10,2000,10,1000]],(e,L)=>{
 const eps=e/1000,eta=(1.5e-5**3/eps)**.25,U=(eps*L)**(1/3)
 $('#flEddyRead').textContent='The largest eddies turn at about '+round(U,1)+' m/s. The smallest eddies measure '+round(eta*1000,2)+' mm. Between them lie '+Math.round(Math.log2(L/eta))+' halvings of size. A grid that shows both needs '+power(L/eta)+' points along each edge, and '+power((L/eta)**3)+' in all.'
})

// One cell and its neighbor, with the places where numbers are stored.
{let a='';for(const x of [120,310])a+='<rect x="'+x+'" y="35" width="190" height="170" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><circle cx="'+(x+95)+'" cy="120" r="7" fill="var(--ink)"/>'+svgTag(x+95,150,x<200?'p, smoke, warm':'neighbor c + 1','ink','middle')+svgArrow(x-28,120,x+30,120,'red',4)+svgTag(x+8,105,x<200?'u[c]':'u[c + 1]','red')+svgArrow(x+95,232,x+95,176,'neg',4)+svgTag(x+108,228,x<200?'v[c]':'v[c + 1]','neg')
 $('#flGrid').innerHTML=a}

sliders('#flRelaxVars',[['Rounds',0,200,1,20],['Step factor',1,2.05,.05,1]],(n,w)=>{
 const m=41,D=Array(m).fill(0),p=Array(m).fill(0);D[13]=1;D[27]=-1
 const get=i=>p[i<0?0:i>=m?m-1:i]
 for(let r=0;r<n;r++)for(let i=0;i<m;i++){const open=(i>0)+(i<m-1),want=((i?p[i-1]:0)+(i<m-1?p[i+1]:0)-D[i])/open;p[i]+=w*(want-p[i])}
 const exact=[0];for(let i=0,q=0;i<m-1;i++){q+=D[i];exact.push(exact[i]+q)}
 const mean=a=>a.reduce((x,y)=>x+y,0)/m,a=mean(p),b=mean(exact),big=Math.max(...p.map(Math.abs))
 let left=0;for(let i=0;i<m;i++)left=Math.max(left,Math.abs(get(i-1)+get(i+1)-2*p[i]-D[i]))
 plotChart('#flRelax',[['After '+n+' rounds',p.map((x,i)=>[i+1,x-a]),'red'],['Exact',exact.map((x,i)=>[i+1,x-b]),'neg']],[1,m,-9,9],'Cell','Pressure')
 $('#flRelaxRead').textContent=big>1e4||!Number.isFinite(big)?'The calculation has run away. A factor of 2 or more overshoots further in every round.':'Largest misfit left in a cell: '+round(left*100,left<.01?3:1)+'% of what the fan moves.'+(w>=2?' It does not shrink. The factor is too large.':'')
})

sliders('#flInertiaVars',[['Latitude (° north)',5,85,1,45],['Speed (m/s)',1,40,1,10]],(p,v)=>{
 const r=v/turn(p)/1000,T=2*Math.PI/turn(p)/3600,big=r>240,k=big?.125:.5,bar=big?500:100,s=Math.min(135,r*k),x=250,y=165
 $('#flInertia').innerHTML='<circle cx="'+x+'" cy="'+y+'" r="'+s.toFixed(1)+'" fill="none" stroke="var(--red)" stroke-width="3"/><circle cx="'+(x-s).toFixed(1)+'" cy="'+y+'" r="7" fill="var(--ink)"/>'+svgArrow(x-s,y,x-s,y-Math.min(60,s+14),'neg',4)+svgSeg(480,290,480+bar*k,290,'ink',3)+svgTag(480+bar*k/2,280,bar+' km','ink','middle')+svgTag(20,30,'North ↑','muted')+(r*k>135?svgTag(20,310,'The circle is larger than the drawing shows.','muted'):'')
 $('#flInertiaRead').textContent='The circle has a radius of '+commas(r)+' km and takes '+round(T,1)+' hours, clockwise.'
})

let bend=0,curveNow=()=>{}
bank('#flCurvePick',['Around a low','Around a high'],i=>{bend=i;curveNow()})
{let last=[10,45,600]
 curveNow=(...q)=>{
  if(q.length)last=q
  const [s,p,R]=last,f=turn(p),r=R*1000,G=s*1e-4,solve=G=>bend?(f*f*r*r-4*r*G<0?NaN:(f*r-Math.sqrt(f*f*r*r-4*r*G))/2):(-f*r+Math.sqrt(f*f*r*r+4*r*G))/2,V=solve(G),g0=G/f,limit=f*f*r/4
  plotChart('#flCurve',[['On the curve',curve(x=>solve(x*1e-4),0,40,160),'red'],['Straight',curve(x=>x*1e-4/f,0,40),'neg']],[0,40,0,60],'Pressure push (10⁻⁴ m/s²)','Wind (m/s)',[[s,V,'','red']])
  $('#flCurveRead').textContent='Straight isobars would give '+round(g0,1)+' m/s. '+(Number.isFinite(V)?'On this curve the wind is '+round(V,1)+' m/s, '+commas(100*V/g0)+'% of that.':'No steady wind fits. Around a high of this size the push cannot be larger than '+round(limit*1e4,1)+' × 10⁻⁴ m/s².')
 }
 sliders('#flCurveVars',[['Pressure push (10⁻⁴ m/s²)',1,40,1,10],['Latitude (°)',20,70,1,45],['Radius of the curve (km)',200,2000,50,600]],curveNow)}

sliders('#flThermalVars',[['Colder toward the north by (K per 1,000 km)',-4,16,1,8],['West wind at the ground (m/s)',-10,15,1,3]],(d,u)=>{
 const f=1.03e-4,at=z=>{const T=288-6.5*Math.min(z,11);return u+(z<=11?9.81*d*1e-6/(f*(288-3.25*z))*z*1000:9.81*d*1e-6/(f*252)*11000-9.81*d*.7e-6/(f*216)*(z-11)*1000)}
 const pts=curve(at,0,16,64).map(([z,v])=>[v,z]),hi=Math.max(...pts.map(a=>a[0])),lo=Math.min(...pts.map(a=>a[0]))
 plotChart('#flThermal',[['West wind',pts,'red']],[Math.min(-10,Math.floor(lo/10)*10),Math.max(60,Math.ceil(hi/10)*10),0,16],'Wind toward the east (m/s)','Height (km)',[[at(11),11,'tropopause','ink']])
 $('#flThermalRead').textContent='At 5.5 km the west wind is '+round(at(5.5),1)+' m/s. At 11 km it is '+round(at(11),1)+' m/s, or '+commas(at(11)*3.6)+' km/h. '+(d<0?'With warmer air toward the north, the wind above blows more from the east.':d?'':'Without a temperature contrast the wind is the same at every height.')
})

sliders('#flDragVars',[['Wind above the friction layer (m/s)',4,30,1,12],['Roughness of the ground, r/f',0,1,.05,.4]],(g,q)=>{
 const a=Math.atan(q),V=g*Math.cos(a),x=310,y=175,k=110,vx=Math.cos(a),vy=-Math.sin(a),c=Math.cos(a),d=Math.sin(a)
 let s='';for(const Y of [60,135,210,285])s+=svgSeg(20,Y,600,Y,'line',2);s+=svgTag(24,52,'low pressure','muted')+svgTag(24,306,'high pressure','muted')
 s+=svgArrow(x,y,x,y-k,'red')+svgTag(x-8,y-k-6,'pressure','red','end')+svgArrow(x,y,x+k*c*d,y+k*c*c,'ink')+svgTag(x+k*c*d+8,y+k*c*c+12,'Coriolis')+(q?svgArrow(x,y,x-k*d*vx,y-k*d*vy,'ink')+svgTag(x-k*d*vx-8,y-k*d*vy+18,'friction','ink','end'):'')+svgArrow(x,y,x+V*7*vx,y+V*7*vy,'neg',6)+svgTag(Math.min(560,x+V*7*vx+6),y+V*7*vy-8,'wind','neg')
 $('#flDrag').innerHTML=s
 $('#flDragRead').textContent='The wind near the ground is '+round(V,1)+' m/s and crosses the isobars at '+round(a*180/Math.PI,0)+'° toward low pressure. '+(q<.05?'Without friction it follows the lines.':q<.35?'This is typical of the sea.':q<.7?'This is typical of open or rough land.':'This is typical of forests and towns.')
})

const grounds=[['Calm water',.0002],['Short grass',.03],['Fields and hedges',.1],['Town',1]]
bank('#flLogPick',grounds.map(a=>a[0]),i=>{
 const z0=grounds[i][1]
 sliders('#flLogVars',[['Wind at 10 m (m/s)',1,20,.5,6],['Other height (m)',2,150,1,100]],(v,z)=>{
  const at=h=>v*Math.log(h/z0)/Math.log(10/z0),t=at(z)
  plotChart('#flLog',[['Average wind',curve(at,Math.max(z0*1.01,1.01),150,100).map(([h,x])=>[x,h]),'red']],[0,Math.ceil(at(150)/5)*5,0,150],'Wind (m/s)','Height (m)',[[v,10,'10 m','ink'],[t,z,'','red']])
  $('#flLogRead').textContent='At '+z+' m the average wind is '+round(t,1)+' m/s. Each square meter there receives '+commas(.6*t**3)+' W, which is '+round((t/v)**3,2)+' times the power at 10 m. Friction velocity '+round(.4*v/Math.log(10/z0),2)+' m/s.'
 })
},1)

sliders('#flSeaVars',[['Depth of the open sea (m)',1000,6000,100,4000],['Wave height there (m)',.1,2,.1,.5],['Depth near the coast (m)',5,200,5,10]],(H,a,h)=>{
 const c=x=>Math.sqrt(9.81*x),b=a*(H/h)**.25
 plotChart('#flSea',[['Wave height',curve(x=>a*(H/x)**.25,5,200,100),'red']],[0,200,0,Math.max(2,Math.ceil(a*(H/5)**.25))],'Depth (m)','Wave height (m)',[[h,b,'','red']])
 $('#flSeaRead').textContent='In the open sea the wave runs at '+commas(c(H))+' m/s, or '+commas(c(H)*3.6)+' km/h, and crosses 1,000 km in '+round(1e6/c(H)/3600,1)+' hours. Where the water is '+h+' m deep it runs at '+commas(c(h)*3.6)+' km/h and is '+round(b,1)+' m high.'
})

sliders('#flRossbyVars',[['West wind (m/s)',0,40,1,15],['Wavelength (km)',2000,12000,100,5000],['Latitude (°)',30,65,1,45]],(U,L,p)=>{
 const b=1.4584e-4*Math.cos(p*Math.PI/180)/6.371e6,c=l=>U-b*(l*1000)**2/(4*Math.PI**2),still=2*Math.PI*Math.sqrt(U/b)/1000,n=2*Math.PI*6371*Math.cos(p*Math.PI/180)/L
 plotChart('#flRossby',[['Speed over the ground',curve(c,2000,12000),'red'],['Standing still',[[2000,0],[12000,0]],'neg']],[2000,12000,-40,40],'Wavelength (km)','Speed toward the east (m/s)',[[L,c(L),'','red']])
 $('#flRossbyRead').textContent='This wave moves at '+round(Math.abs(c(L)),1)+' m/s toward the '+(c(L)>=0?'east':'west')+', '+commas(Math.abs(c(L))*86.4)+' km in a day. '+round(n,1)+' such waves fit around the globe at this latitude. A wave of '+commas(still)+' km would stand still.'
})

const cases=[
 ['Winds near the ground converge toward the center of a low.',0,'The air that flows together cannot go down, so it rises. This is why lows are cloudy.'],
 ['Friction makes the air near the ground leak out of a high.',1,'Air sinks from above to replace what leaks out. It warms on the way down, and clouds dissolve.'],
 ['A jet toward the east speeds up. You stand below the south side of its entrance, in the northern hemisphere.',0,'The unbalanced wind there points north and leaves the south side, so the air aloft spreads out. Air rises to replace it.'],
 ['The same jet slows down again. You stand below the south side of its exit.',1,'At the exit the unbalanced wind points south. It piles up on the south side, and air is pushed down there. The rising air is on the north side.'],
 ['Warm air moves north over a dome of cold air.',0,'It glides up the sloping surface between the two. This is the warm front, with wide, steady rain.'],
 ['Rain falls into dry air below a thunderstorm.',1,'Some of the rain evaporates and chills the air. It becomes heavy, sinks and spreads out as a gust front.']
]
askSeries('flAsk',cases,['Air rises','Air sinks'],'Choose an answer.')

sliders('#flStormVars',[['Pressure deficit (hPa)',10,110,5,60],['Radius of the strongest wind (km)',10,100,5,35],['Latitude (°)',8,40,1,20]],(d,R,p)=>{
 const f=turn(p),B=1.5,V=r=>{const x=(R/r)**B,a=B*d*100/1.15*x*Math.exp(-x),k=r*1000*f/2;return -k+Math.sqrt(k*k+a)},top=V(R),pts=curve(r=>r<1?0:V(r),0,300,150)
 let gale=0;for(let r=R;r<=1500;r++)if(V(r)>=17.5)gale=r
 plotChart('#flStorm',[['Wind',pts,'red']],[0,300,0,Math.max(60,Math.ceil(top/10)*10+10)],'Distance from the center (km)','Wind (m/s)',[[R,top,'eyewall','ink']])
 $('#flStormRead').textContent='The strongest wind is '+round(top,0)+' m/s, or '+commas(top*3.6)+' km/h, above the friction layer. Near the sea surface it is about 10% to 20% weaker. '+(top*.85>=70?'That is a category 5 hurricane.':top*.85>=58?'That is a category 4 hurricane.':top*.85>=50?'That is a category 3 hurricane.':top*.85>=43?'That is a category 2 hurricane.':top*.85>=33?'That is a category 1 hurricane.':'That is a tropical storm, not yet a hurricane.')+(gale?' Winds of gale force reach out to '+commas(gale)+' km.':'')
})

sliders('#flBreezeVars',[['Land warmer than the sea by (K)',1,15,.5,5],['Depth of the cool air (m)',100,1500,50,500],['Distance to the town (km)',1,80,1,40]],(d,h,x)=>{
 const c=.5*Math.sqrt(9.81*d/300*h),t=x*1000/c,m=Math.round(t/60)
 $('#flBreezeRead').textContent='The front moves at about '+round(c,1)+' m/s. It reaches the town after '+Math.floor(m/60)+' hours and '+m%60+' minutes. The turning of the Earth would bend this wind noticeably after about 4 hours.'
})

practice('#flPractice',[
 ['The temperature rises by 4 K for every 200 km toward the east. A wind of 12 m/s blows toward the west. How fast does the air at a fixed station change by advection?','K per hour',.864,.01,'The rate is −u times the change for each meter. The wind is toward the west, so u is −12 m/s.','−(−12) × 4/200,000 × 3,600 = +0.86 K per hour. Warmer air arrives from the east.'],
 ['Air converges at 1.5 × 10⁻⁵ per second from the ground up to 1,200 m. How fast does it rise at the top of the layer?','cm/s',1.8,.03,'Multiply the rate by the depth, then turn meters into centimeters.','0.000015 × 1,200 = 0.018 m/s = 1.8 cm/s.'],
 ['Wind at 15 m/s squeezes through a gap where it reaches 30 m/s. By how much is the pressure lower in the gap? Use 1.2 kg/m³.','Pa',405,3,'Use Bernoulli’s equation with both speeds squared.','0.6 × (900 − 225) = 405 Pa.'],
 ['A fish 0.3 m long swims at 1 m/s in water with ν = 10⁻⁶ m²/s. How long must a model be that moves at 5 m/s in air with ν = 1.5 × 10⁻⁵ m²/s, to have the same Reynolds number?','m',.9,.02,'The Reynolds number is 300,000. Solve U L / ν for L.','300,000 × 0.000015 / 5 = 0.90 m.'],
 ['The pressure falls by 4 hPa over 250 km at 45° north. Density is 1.2 kg/m³. Find the geostrophic wind.','m/s',12.95,.2,'Turn the pressure into pascals and the distance into meters. Divide by the density and by f.','400 / 250,000 / 1.2 / 0.000103 = 12.9 m/s.'],
 ['The 500 hPa surface falls by 60 m over 400 km at 45° north. Find the geostrophic wind.','m/s',14.29,.2,'Multiply the slope by g and divide by f.','9.81 × 60 / 400,000 / 0.000103 = 14.3 m/s.'],
 ['A column of air at 45° has no spin of its own and is stretched from 800 to 1,000 m. Find its new relative vorticity.','10⁻⁵ per second',2.575,.05,'The absolute vorticity grows in the ratio of the thicknesses. Subtract f.','10.3 × 1.25 − 10.3 = 2.58 × 10⁻⁵ per second.'],
 ['A lake is 25 m deep. How fast does a long wave cross it?','m/s',15.66,.1,'Take the square root of g times the depth.','√(9.81 × 25) = 15.7 m/s.'],
 ['The wind at 10 m over fields with z₀ = 0.1 m is 5 m/s. Estimate it at 80 m.','m/s',7.26,.08,'Divide the logarithms of z/z₀ for the two heights.','5 × ln(800) / ln(100) = 5 × 6.685 / 4.605 = 7.3 m/s.'],
 ['Cold air 8 K below its surroundings at 300 K is 600 m deep. Its front moves at half of √(g′d). How fast?','m/s',6.26,.08,'g′ is g times the temperature difference divided by the temperature.','g′ = 0.262 m/s². √(0.262 × 600) = 12.5, and half is 6.3 m/s.']
])
sliders('#windVars',[['Latitude (° south negative)',-80,80,5,45],['Pressure drop per 500 km (hPa)',1,12,1,6]],(p,d)=>{
 const ok=Math.abs(p)>=10,v=ok?100*d/(500000*1.2*turn(p)):0,east=v>0
 $('#windMap').innerHTML=[0,.5,1].map(r=>'<path stroke="var(--muted)" d="M34 '+(36+166*r)+'H420"/><text fill="var(--ink)" x="430" y="'+(42+166*r)+'">'+(1000+r*d)+' hPa</text>').join('')+'<path stroke="var(--red)" fill="none" stroke-width="4" d="M220 119V50m-9 11 9 -11 9 11"/><text x="32" y="23" fill="var(--ink)">North ↑</text><text fill="var(--red)" x="238" y="77">Pressure force</text>'+(ok?'<path stroke="var(--neg)" fill="none" stroke-width="5" transform="translate(220 119) scale('+(east?1:-1)+' 1)" d="M0 0 H155 l-13 -9 m13 9 -13 9"/><text x="185" y="158" fill="var(--neg)">Wind</text>':'')
 $('#windRead').textContent=ok?'f = '+round(turn(p)*1e5,2)+' × 10⁻⁵ /s · '+round(Math.abs(v),1)+' m/s toward the '+(east?'east':'west')+' · Rossby number for 500 km ≈ '+round(Math.abs(v/turn(p)/500000),2)+'. A value well below one supports this balance.':'Near the equator f is too small for this estimate. Use the full acceleration equations.'
})
sliders('#spinVars',[['Layer thickness (m)',500,2000,50,1500],['Final latitude (° N)',10,80,1,45]],(h,p)=>{
 const z=turn(45)*h/1000-turn(p)
 $('#spinRead').textContent='Relative vorticity '+round(z*1e5,3)+' × 10⁻⁵ /s · '+(Math.abs(z)<1e-12?'No relative spin':z>0?'Cyclonic spin':'Anticyclonic spin')+'. Absolute vorticity is '+round(turn(45)*h/1000*1e5,3)+' × 10⁻⁵ /s.'
})
practice('#motionExam',[
 ['An eastward acceleration of 0.0003 m/s² occurs at f = 0.0001 per second. Find the northward ageostrophic component.','m/s',3,.02,'The zonal component is acceleration = f times the northward ageostrophic speed.','The northward speed is 3 m/s.'],
 ['At deformation rate a = 0.00002 per second, how many hours does a gradient take to double?','hours',Math.log(2)/.00002/3600,.05,'Set exp(at) to two, take logarithms and convert seconds to hours.','ln(2)/a gives about 9.63 hours.'],
 ['A dry parcel in a layer with N = 0.012 per second is displaced 200 m upward. Find the initial signed buoyancy.','m/s²',-.0288,.001,'Use the displacement form B = −N² times displacement.','The downward restoring acceleration is 0.0288 m/s².']
])
})();
