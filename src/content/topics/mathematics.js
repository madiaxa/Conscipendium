'use strict'
// Mathematics
window.simulations.mathematics={
'function-grapher'(k){
 // A small reader for formulas. It never runs the text as code.
 const fns={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,exp:Math.exp,ln:Math.log,log:Math.log10,sqrt:Math.sqrt,abs:Math.abs,floor:Math.floor,ceil:Math.ceil,round:Math.round,sign:Math.sign},names={pi:Math.PI,e:Math.E,tau:2*Math.PI}
 function read(src){
  const s=src.toLowerCase().replaceAll('−','-').replaceAll('·','*').replaceAll('×','*').replaceAll('÷','/').replaceAll('π','pi').replaceAll('²','^2').replaceAll('³','^3').replace(/\s+/g,'').replace(/^(y|f\(x\))=/,'');let i=0
  const fail=t=>{throw Error(t)}
  const sum=()=>{let a=product();while(s[i]==='+'||s[i]==='-'){const p=s[i++]==='+',b=product(),l=a;a=p?x=>l(x)+b(x):x=>l(x)-b(x)}return a}
  const product=()=>{let a=sign();for(;;){const c=s[i],l=a;if(c==='*'||c==='/'){i++;const b=sign();a=c==='*'?x=>l(x)*b(x):x=>l(x)/b(x)}else if(c&&/[a-z\d(.]/.test(c)){const b=power();a=x=>l(x)*b(x)}else return a}}
  const sign=()=>{if(s[i]==='-'){i++;const a=sign();return x=>-a(x)}if(s[i]==='+'){i++;return sign()}return power()}
  const power=()=>{const a=atom();if(s[i]!=='^')return a;i++;const b=sign();return x=>{const u=a(x),v=b(x);if(u<0){for(const d of [3,5,7,9])if(!Number.isInteger(v)&&Math.abs(v*d-Math.round(v*d))<1e-12){const w=Math.abs(u)**v;return Math.round(v*d)%2?-w:w}}return u**v}}
  const atom=()=>{
   if(s[i]==='('){i++;const a=sum();if(s[i++]!==')')fail('A closing bracket is missing.');return a}
   let m=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));if(m){i+=m[0].length;return ()=>+m[0]}
   m=/^[a-z]+/.exec(s.slice(i));if(!m)fail(i>=s.length?'The formula stops too early.':'“'+s[i]+'” has no meaning here.')
   const w=m[0]
   const fn=Object.keys(fns).sort((a,b)=>b.length-a.length).find(n=>w.startsWith(n)&&s[i+n.length]==='(');if(fn){i+=fn.length+1;const a=sum();if(s[i++]!==')')fail('A closing bracket is missing.');return x=>fns[fn](a(x))}
   if(w[0]==='x'){i++;return x=>x}
   const n=Object.keys(names).sort((a,b)=>b.length-a.length).find(n=>w.startsWith(n)&&!Object.keys(fns).some(f=>f===w));if(n){i+=n.length;return ()=>names[n]}
   fail(fns[w]?'Write brackets after '+w+', as in '+w+'(x).':'“'+w+'” is not a function this page knows.')
  }
  if(!s)fail('Write a formula first.');const f=sum();if(i<s.length)fail('“'+s[i]+'” is out of place.');return f
 }
 const {view,panel}=k.split();let f=null,g=null,cx=0,cy=0,half=7,at=1
 const c=k.canvas(view,700,520,'Graph of the formula. Use the arrow keys to move the point along the curve.',pen=>{
  const u=350/half,X=x=>350+(x-cx)*u,Y=y=>260-(y-cy)*u,step=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1000].find(s=>s*u>55)||5000,digits=Math.max(0,-Math.floor(Math.log10(step)))
  for(let i=Math.ceil((cx-half)/step);i*step<=cx+half;i++){k.line(pen,[[X(i*step),0],[X(i*step),520]],k.color(i?'line':'muted'),i?1:2);if(i)k.text(pen,k.round(i*step,digits),X(i*step),Math.max(16,Math.min(514,Y(0)+17)),k.color('muted'),'center',13)}
  for(let i=Math.ceil((cy-260/u)/step);i*step<=cy+260/u;i++){k.line(pen,[[0,Y(i*step)],[700,Y(i*step)]],k.color(i?'line':'muted'),i?1:2);if(i)k.text(pen,k.round(i*step,digits),Math.max(32,Math.min(690,X(0)-7)),Y(i*step)+4,k.color('muted'),'right',13)}
  const curve=(h,color,dash)=>{pen.beginPath();let down=false,last=0;for(let p=0;p<=700;p+=.5){const y=h(cx+(p-350)/u),q=Y(y);if(!Number.isFinite(y)||Math.abs(q)>5000||down&&Math.abs(q-last)>900){down=false;continue}down?pen.lineTo(p,q):pen.moveTo(p,q);down=true;last=q}pen.strokeStyle=k.color(color);pen.lineWidth=3;pen.setLineDash(dash);pen.stroke();pen.setLineDash([])}
  if(!f)return
  if(tools.value===2){pen.fillStyle=k.color('red');pen.globalAlpha=.2;pen.beginPath();const a=Math.min(0,at),b=Math.max(0,at);pen.moveTo(X(a),Y(0));for(let i=0;i<=300;i++){const x=a+(b-a)*i/300,y=f(x);if(Number.isFinite(y))pen.lineTo(X(x),Math.max(-3000,Math.min(3000,Y(y))))}pen.lineTo(X(b),Y(0));pen.fill();pen.globalAlpha=1}
  if(g)curve(g,'neg',[9,6]);if(tools.value===3)curve(slope,'muted',[3,6]);curve(f,'red',[])
  const y=f(at);if(Number.isFinite(y)){if(tools.value===1){const m=slope(at);k.line(pen,[[X(at-2*half),Y(y-m*2*half)],[X(at+2*half),Y(y+m*2*half)]],k.color('ink'),2)}k.dot(pen,X(at),Y(y),7,k.color('red'),k.color('paper'))}
 })
 const slope=x=>{const h=1e-5*Math.max(1,Math.abs(x));return (f(x+h)-f(x-h))/2/h}
 const one=k.field(panel,'y =','x^3/5 - 2x',()=>make()),two=k.field(panel,'A second curve, if you like','',()=>make())
 const tools=k.choice(panel,'Show',['Point','Tangent','Area from 0','Slope curve'],()=>show(),1)
 const slide=k.slider(panel,'x',-10,10,.01,1,v=>{at=v;show()},v=>k.round(v,2)),box=k.status(panel),row=k.row(panel)
 k.button(row,'Zoom in',()=>{half/=1.6;show()});k.button(row,'Zoom out',()=>{half=Math.min(2000,half*1.6);show()});k.button(row,'Center',()=>{cx=cy=0;half=7;show()})
 const ideas=['sin(x)','x^2 - 3','1/x','exp(-x^2)','x sin(x)','abs(x) - 2','sqrt(9 - x^2)'],more=k.add(panel,'div','simPalette');for(const s of ideas)k.button(more,s,()=>{one.value=s;make()}).className=''
 k.note(panel,'Drag the graph to move it. Write powers as x^2. The names sin, cos, tan, exp, ln, log, sqrt and abs are ready to use, and so are pi and e.')
 let drag=null;c.el.style.touchAction='none';c.el.tabIndex=0;c.el.onpointerdown=e=>{drag=[...c.at(e),cx,cy];c.el.setPointerCapture(e.pointerId)};c.el.onpointermove=e=>{if(!drag)return;const [x,y]=c.at(e),u=350/half;cx=drag[2]-(x-drag[0])/u;cy=drag[3]+(y-drag[1])/u;c.draw()};c.el.onpointerup=()=>drag=null
 c.el.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();at=Math.max(-10,Math.min(10,at+d*half/70));slide.value=at;show()}}
 const n=(v,d=3)=>Number.isFinite(v)?k.round(v,d):'undefined'
 function show(){
  if(!f)return c.draw();const y=f(at);let s='At x = '+n(at,2)+(Number.isFinite(y)?' the curve is at y = <b>'+n(y)+'</b>.':' the formula has no value, so the curve has a gap.')
  if((tools.value===1||tools.value===3)&&Number.isFinite(slope(at)))s+=' Its slope there is <b>'+n(slope(at))+'</b>.'
  if(tools.value===2){let a=0;const N=2000,h=at/N;for(let i=0;i<N;i++)a+=(f(i*h)+4*f((i+.5)*h)+f((i+1)*h))*h/6;s+=' The signed area between 0 and '+n(at,2)+' is about <b>'+n(a)+'</b>. Area below the axis counts as negative.'}
  box.innerHTML=s;c.draw()
 }
 function make(){try{f=read(one.value);g=two.value.trim()?read(two.value):null;show()}catch(e){box.innerHTML='<b class="simBad">'+k.esc(e.message)+'</b>'}}
 make();k.test={read}
},

'fractal-explorer'(k){
 const {view,panel}=k.split();let cx=-.6,cy=0,half=1.6,julia=false,p=[-.8,.156],turn=0
 const W=640,H=480,el=k.add(view,'canvas','simCanvas'),pen=el.getContext('2d');el.width=W;el.height=H;el.tabIndex=0;el.setAttribute('role','img')
 const mode=k.choice(panel,'Set',['Mandelbrot','Julia'],i=>{julia=!!i;home()}),depth=k.slider(panel,'Most steps for a point',50,2000,50,300,()=>draw())
 const look=k.choice(panel,'Colors',['Warm','Cool','Gray'],()=>draw()),box=k.status(panel),row=k.row(panel)
 const zoom=(f,x=cx,y=cy)=>{const m=cx+(x-cx)*(1-f),n=cy+(y-cy)*(1-f);cx=m;cy=n;half=Math.min(3,half*f);draw()}
 k.button(row,'Zoom in',()=>zoom(.5),true);k.button(row,'Zoom out',()=>zoom(2));k.button(row,'Whole set',()=>home())
 const jump=k.button(k.row(panel),'Julia set of the center',()=>{p=[cx,cy];julia=true;mode.value=1;home()})
 k.select(panel,'Go to',['Choose a place','Seahorse valley','Elephant valley','A small copy','Spirals'],i=>{if(!i)return;julia=false;mode.value=0;[cx,cy,half]=[0,[-.7436,.1318,.004],[.2822,.0100,.01],[-1.7687,.0017,.012],[-.761574,-.0847596,.0006]][i];draw()})
 k.note(panel,'Click to look closer and hold Shift to step back. With a keyboard, use the arrow keys, + and −.')
 el.onclick=e=>{const r=el.getBoundingClientRect(),s=2*half/W;zoom(e.shiftKey?2:.4,cx+((e.clientX-r.left)/r.width*W-W/2)*s,cy-((e.clientY-r.top)/r.height*H-H/2)*s)}
 el.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(d){e.preventDefault();cx+=d[0]*half/5;cy+=d[1]*half/5;draw()}if(e.key==='+'||e.key==='=')zoom(.6);if(e.key==='-')zoom(1/.6)}
 function home(){half=julia?1.7:1.6;cx=julia?0:-.6;cy=0;draw()}
 const steps=(x,y,a,b,n)=>{let i=0,u=x*x,v=y*y;while(i<n&&u+v<256){y=2*x*y+b;x=u-v+a;u=x*x;v=y*y;i++}return i===n?-1:i+1-Math.log2(Math.log2(u+v)/2)}
 const shades=[t=>[255*Math.min(1,.35+t*1.5),200*t**1.3+20*Math.sin(t*20),90*t*t+30],t=>[60*t+30*Math.sin(t*25),170*t+25,120+135*Math.sqrt(t)],t=>[250*t,250*t,250*t]]
 // Rows are drawn in slices, so the page stays responsive. Coarse blocks come first.
 function draw(){
  const mark=++turn,n=depth.value,s=2*half/W,paint=shades[look.value];let inside=0
  jump.hidden=julia;el.setAttribute('aria-label',(julia?'Julia':'Mandelbrot')+' set')
  const pass=(size,after)=>{
   const image=size===1?pen.getImageData(0,0,W,H):null;let y=0;if(size===1)inside=0
   const go=()=>{
    if(mark!==turn)return;const until=performance.now()+24
    for(;y<H&&performance.now()<until;y+=size)for(let x=0;x<W;x+=size){
     const a=cx+(x-W/2)*s,b=cy-(y-H/2)*s,v=julia?steps(a,b,p[0],p[1],n):steps(0,0,a,b,n);let c=[12,12,16]
     if(v<0)inside++;else{const t=.5-.5*Math.cos(Math.log1p(Math.max(0,v))*1.7);c=paint(t)}
     if(image){const i=(y*W+x)*4;for(let j=0;j<3;j++)image.data[i+j]=c[j];image.data[i+3]=255}else{pen.fillStyle='rgb('+c.map(Math.round)+')';pen.fillRect(x,y,size,size)}
    }
    if(image)pen.putImageData(image,0,0);if(y<H)k.after(0,go);else after&&after()
   };go()
  }
  const num=v=>k.round(v,Math.max(3,Math.ceil(-Math.log10(half))+3))
  const say=t=>box.innerHTML=(julia?'The Julia set of <b>'+num(p[0])+(p[1]<0?' − ':' + ')+num(Math.abs(p[1]))+'<i>i</i></b>. ':'')+'Center '+num(cx)+(cy<0?' − ':' + ')+num(Math.abs(cy))+'<i>i</i>. Magnified <b>'+(1.6/half>=1000?k.commas(1.6/half):k.round(1.6/half,1))+'</b> times. '+t
  say('Drawing …');pass(8,()=>pass(1,()=>say(k.round(100*inside/W/H,1)+'% of this picture stayed small for '+n+' steps.'+(half<1e-13?' Decimal numbers cannot separate the pixels here any longer.':''))))
 }
 k.ends(()=>turn++);draw()
},

'matrix-mover'(k){
 const {view,panel}=k.split();let u=[1,0],v=[0,1],t=1;const U=52,O=[330,270]
 const map=(x,y,s=t)=>{const a=1+(u[0]-1)*s,b=u[1]*s,c=v[0]*s,d=1+(v[1]-1)*s;return [O[0]+(a*x+c*y)*U,O[1]-(b*x+d*y)*U]}
 const F=[[0,0],[0,2],[1.3,2],[1.3,1.6],[.4,1.6],[.4,1.2],[1,1.2],[1,.8],[.4,.8],[.4,0]]
 const c=k.canvas(view,660,540,'A grid and two arrows that show where the matrix sends the unit steps.',pen=>{
  for(let i=-7;i<=7;i++){k.line(pen,[[O[0]+i*U,0],[O[0]+i*U,540]],k.color('line'),1);k.line(pen,[[0,O[1]+i*U],[660,O[1]+i*U]],k.color('line'),1)}
  pen.globalAlpha=.55;for(let i=-9;i<=9;i++){k.line(pen,[map(i,-9),map(i,9)],k.color('neg'),i?1:2.5);k.line(pen,[map(-9,i),map(9,i)],k.color('neg'),i?1:2.5)}pen.globalAlpha=1
  pen.fillStyle=k.color('red');pen.globalAlpha=.28;pen.beginPath();[[0,0],[1,0],[1,1],[0,1]].forEach(([x,y],i)=>i?pen.lineTo(...map(x,y)):pen.moveTo(...map(x,y)));pen.fill()
  pen.globalAlpha=.8;pen.fillStyle=k.color('muted');pen.beginPath();F.forEach(([x,y],i)=>i?pen.lineTo(...map(x+1.4,y+1.2)):pen.moveTo(...map(x+1.4,y+1.2)));pen.fill();pen.globalAlpha=1
  for(const {l,w} of eigen())if(Math.abs(l)>1e-9||1){const m=9*U;k.line(pen,[[O[0]-w[0]*m,O[1]+w[1]*m],[O[0]+w[0]*m,O[1]-w[1]*m]],k.color('ink'),1.5,[4,6])}
  const arrow=(p,color,name)=>{const [x,y]=p,d=Math.hypot(x-O[0],y-O[1]);k.line(pen,[O,p],color,5);if(d>14){const a=Math.atan2(y-O[1],x-O[0]);pen.fillStyle=color;pen.beginPath();pen.moveTo(x,y);pen.lineTo(x-17*Math.cos(a-.42),y-17*Math.sin(a-.42));pen.lineTo(x-17*Math.cos(a+.42),y-17*Math.sin(a+.42));pen.fill()}k.text(pen,name,x+10,y-10,color,'left',19,'700')}
  arrow(map(1,0),k.color('red'),'u');arrow(map(0,1),k.color('neg'),'v')
  if(hand.active>=0)k.dot(pen,...(hand.active?map(0,1):map(1,0)),13,'transparent',k.color('ink'))
 })
 const snap=x=>Math.round(x*10)/10
 const hand=k.handles(c,()=>[{x:map(1,0)[0],y:map(1,0)[1],name:'Arrow u'},{x:map(0,1)[0],y:map(0,1)[1],name:'Arrow v'}],(i,x,y)=>{stop();const q=[snap((x-O[0])/U),snap((O[1]-y)/U)];i?v=q:u=q;show()},{step:U/5})
 function eigen(){const [a,b]=u,[e,d]=v,tr=a+d,det=a*d-b*e,D=tr*tr/4-det;if(D<-1e-9||t<1)return [];const r=Math.sqrt(Math.max(0,D));if(r<1e-9&&Math.abs(b)<1e-9&&Math.abs(e)<1e-9)return [];return (r<1e-9?[tr/2]:[tr/2+r,tr/2-r]).map(l=>{let w=Math.abs(e)>1e-9?[e,l-a]:Math.abs(b)>1e-9?[l-d,b]:Math.abs(l-a)<1e-9?[1,0]:[0,1];const n=Math.hypot(...w);return {l,w:[w[0]/n,w[1]/n]}})}
 const sets=[['Leave as is',[1,0],[0,1]],['Turn 45°',[.71,.71],[-.71,.71]],['Stretch',[2,0],[0,.5]],['Shear',[1,0],[1,1]],['Mirror',[-1,0],[0,1]],['Flatten',[1,.5],[2,1]],['Mix',[2,1],[1,2]]]
 k.add(panel,'span','simLabel','Try a matrix');const pal=k.add(panel,'div','simPalette');for(const [n,a,b] of sets){const b0=k.button(pal,n,()=>{u=a;v=b;show();run()});b0.className=''}
 const row=k.row(panel);k.button(row,'Show the movement',()=>run(),true);const box=k.status(panel)
 k.note(panel,'Drag the tips of u and v. With a keyboard, press Enter to change arrows and use the arrow keys. Dotted lines mark directions that do not turn.')
 const clock=k.clock(dt=>{t=Math.min(1,t+dt/1.2);c.draw();if(t>=1)return false});const stop=()=>{clock.stop();t=1};const run=()=>{if(k.still()){t=1;c.draw();return}t=0;clock.start()}
 function show(){
  const det=u[0]*v[1]-u[1]*v[0],n=x=>k.round(x,2).replace(/\.?0+$/,'')||'0',es=eigen()
  box.innerHTML='<table style="width:auto"><tbody><tr><td>'+n(u[0])+'</td><td>'+n(v[0])+'</td></tr><tr><td>'+n(u[1])+'</td><td>'+n(v[1])+'</td></tr></tbody></table>Determinant <b>'+n(det)+'</b>. '+(Math.abs(det)<.005?'The plane collapses onto a line'+(u.concat(v).every(x=>!x)?', and even onto a point':'')+'. No matrix can undo that.':'Every area becomes '+n(Math.abs(det))+' times as large'+(det<0?', and the plane is turned over.':'.'))+(es.length?'<br>'+(es.length===1?'Eigenvalue ':'Eigenvalues ')+es.map(e=>n(e.l)).join(' and ')+'.':'')
  c.draw()
 }
 show()
}
}

Object.assign(window.simulations.mathematics,{'orbit-clock'(k){orbitLab(k.box,'orbit-clock')},'branch-tracer'(k){orbitLab(k.box,'branch-tracer')},'period-window'(k){orbitLab(k.box,'period-window')},'forecast-gap'(k){orbitLab(k.box,'forecast-gap')}})
