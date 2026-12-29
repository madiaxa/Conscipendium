'use strict'
// Art and design
window.simulations.art={
'palette-studio'(k){
 const {view,panel}=k.split()
 const rgb=(h,s,l)=>{const f=n=>{const q=(n+h/30)%12;return l-s*Math.min(l,1-l)*Math.max(-1,Math.min(q-3,9-q,1))};return [f(0),f(8),f(4)].map(v=>Math.round(255*v))},hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')
 const hsl=x=>{const [r,g,b]=[1,3,5].map(i=>parseInt(x.substr(i,2),16)/255),a=Math.max(r,g,b),i=Math.min(r,g,b),l=(a+i)/2,d=a-i;return [d?((a===r?(g-b)/d+6:a===g?(b-r)/d+2:(r-g)/d+4)*60)%360:0,d?d/(1-Math.abs(2*l-1)):0,l]}
 const light=c=>{const [r,g,b]=c.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},ratio=(a,b)=>{const x=light(a),y=light(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
 // Machado, Oliveira and Fernandes (2009), full strength, applied to linear light.
 const see={1:[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],2:[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]],3:[[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.3039]]}
 const through=(c,m)=>{if(m===4){const y=light(c),v=Math.round(255*(y<=.0031308?12.92*y:1.055*y**(1/2.4)-.055));return [v,v,v]}if(!m)return c;const l=c.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return see[m].map(r=>{const v=Math.max(0,Math.min(1,r[0]*l[0]+r[1]*l[1]+r[2]*l[2]));return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))})}
 const strip=k.add(view,'div','swatches'),sample=k.add(view,'div'),pick=k.field(panel,'First color','#1f6f8b',()=>draw(),'color')
 const rule=k.choice(panel,'Rule',['Neighbors','Opposites','Three corners','One hue'],()=>draw(),1),soft=k.slider(panel,'Strength of color',0,100,1,70,()=>draw(),v=>v+'%')
 const eye=k.select(panel,'See it as',['Usual color vision','Without red cones (protanopia)','Without green cones (deuteranopia)','Without blue cones (tritanopia)','In gray'],()=>draw()),box=k.status(panel),row=k.row(panel)
 k.button(row,'Surprise me',()=>{pick.value=hex(rgb(Math.random()*360,.4+.5*Math.random(),.3+.3*Math.random()));rule.value=Math.random()*4|0;draw()},true);const copy=k.button(row,'Copy the colors',async()=>{const t=colors.map(hex).join(' ');try{await navigator.clipboard.writeText(t);copy.textContent='Copied'}catch{box.textContent=t}k.after(1500,()=>copy.textContent='Copy the colors')});let colors
 function draw(){
  const [h,s,l]=hsl(pick.value),q=soft.value/70,S=v=>Math.max(0,Math.min(1,v*q)),turn=[[0,-30,30,-15,15],[0,180,0,180,0],[0,120,240,0,120],[0,0,0,0,0]][rule.value]
  const spec=[[h,s,l],[h+turn[1],S(s*.9),.45],[h+turn[2],S(s*.75),.68],[h+turn[3],S(s*.45),.92],[h+turn[4],S(s*.6),.16]]
  colors=spec.map(([a,b,c],i)=>rgb((a+720)%360,i?b:S(b),c));const shown=colors.map(c=>through(c,eye.value)),ink=c=>ratio(c,[255,255,255])>=ratio(c,[0,0,0])?[255,255,255]:[0,0,0]
  strip.innerHTML=shown.map((c,i)=>'<div style="background:'+hex(c)+';color:'+hex(ink(c))+'">'+hex(colors[i])+'</div>').join('')
  const [a,b,d,paper,dark]=shown.map(hex),button=hex(ink(shown[0]))
  sample.innerHTML='<div style="margin-top:14px;border-radius:9px;padding:24px;background:'+paper+';color:'+dark+'"><b style="font:600 1.7rem var(--serif)">The harbor at six</b><div style="margin:8px 0 14px">Four boats, one lamp and a cat that owns them all.</div><span style="background:'+a+';color:'+button+';border-radius:6px;padding:9px 15px;font-weight:600;display:inline-block">Read on</span> <span style="border-bottom:3px solid '+b+';margin-left:14px;color:'+b+';font-weight:600">Tide table</span><div style="display:flex;gap:6px;margin-top:18px;height:34px" aria-hidden="true">'+[a,b,d].map((x,i)=>'<i style="flex:'+(3-i)+';background:'+x+';border-radius:4px"></i>').join('')+'</div></div>'
  const text=ratio(colors[4],colors[3]),link=ratio(colors[1],colors[3]),say=r=>k.round(r,1)+' to 1, '+(r>=7?'excellent':r>=4.5?'good':r>=3?'enough for large text only':'too weak to read')
  let twin=null;for(let i=0;i<5;i++)for(let j=0;j<i;j++){const dist=Math.hypot(...shown[i].map((v,n)=>v-shown[j][n]));if(dist<38)twin=[j+1,i+1]}
  box.innerHTML='Text on the background: <b>'+say(text)+'</b>.<br>Second color as a link: <b>'+say(link)+'</b>.'+(twin?'<br>Colors '+twin[0]+' and '+twin[1]+' look almost the same here.':'')
 }
 draw();k.test={ratio}
},

'perspective-room'(k){
 const {view,panel}=k.split(),W=700,H=460;let boxes=[{x:-2.6,z:4,w:1.6,d:1.6,h:2.2},{x:1,z:5.5,w:2,d:2,h:1.1},{x:-.6,z:9,w:1.4,d:1.4,h:3.4}],chosen=0
 const c=k.canvas(view,W,H,'Boxes on a tiled floor with a horizon.',pen=>{
  const eye=high.value,turn=points.value?angle.value*Math.PI/180:0,F=lens.value*14,hy=H/2,cx=W/2,near=.35
  const cam=(x,y,z)=>{const u=x-side.value,w=z,s=Math.sin(turn),q=Math.cos(turn),pz=5;return [u*q-(w-pz)*s,y-eye,u*s+(w-pz)*q+pz]},flat=([x,y,z])=>[cx+F*x/z,hy-F*y/z]
  const path=(pts,fill,edge,width=2)=>{let p=pts.map(q=>cam(...q)),o=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length];if(a[2]>near)o.push(a);if((a[2]>near)!==(b[2]>near)){const t=(near-a[2])/(b[2]-a[2]);o.push(a.map((v,j)=>v+(b[j]-v)*t))}});if(o.length<2)return;pen.beginPath();o.map(flat).forEach(([x,y],i)=>i?pen.lineTo(x,y):pen.moveTo(x,y));if(fill){pen.closePath();pen.fillStyle=fill;pen.fill()}if(edge){pen.strokeStyle=edge;pen.lineWidth=width;pen.stroke()}}
  pen.fillStyle=k.color('paper');pen.fillRect(0,0,W,hy);pen.fillStyle=k.color('soft');pen.fillRect(0,hy,W,hy)
  for(let i=-14;i<=14;i++){path([[i,0,.4],[i,0,40]],null,k.color('line'),1.3);if(i>=0)path([[-14,0,i*1.5],[14,0,i*1.5]],null,k.color('line'),1.3)}
  const vp=[turn?cx-F*Math.tan(turn):cx,turn?cx+F/Math.tan(turn):null];k.line(pen,[[0,hy],[W,hy]],k.color('neg'),2,[10,7]);k.text(pen,'Horizon, '+k.round(eye,1)+' m high',10,hy-8,k.color('neg'),'left',14)
  const order=boxes.map((b,i)=>({b,i,z:cam(b.x+b.w/2,0,b.z+b.d/2)[2]})).sort((a,b)=>b.z-a.z)
  for(const {b,i} of order){
   const {x,z,w,d,h}=b,on=i===chosen,edge=on?k.color('red'):k.color('ink'),P=(i,j,y)=>[x+i*w,y,z+j*d]
   const faces=[[[P(0,0,0),P(1,0,0),P(1,0,h),P(0,0,h)],.10],[[P(0,1,0),P(1,1,0),P(1,1,h),P(0,1,h)],.2],[[P(0,0,0),P(0,1,0),P(0,1,h),P(0,0,h)],.3],[[P(1,0,0),P(1,1,0),P(1,1,h),P(1,0,h)],.3],[[P(0,0,h),P(1,0,h),P(1,1,h),P(0,1,h)],.02]]
   const mid=f=>{const m=[0,1,2].map(n=>f.reduce((s,p)=>s+p[n],0)/4);return Math.hypot(...cam(...m))}
   for(const [f,shade] of faces.sort((p,q)=>mid(q[0])-mid(p[0]))){path(f,k.color('paper'));pen.globalAlpha=shade+.04;path(f,edge);pen.globalAlpha=1;path(f.concat([f[0]]),null,edge,on?2.6:2)}
   if(on&&guide.checked){pen.globalAlpha=.75;for(const y of [0,h])for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]]){const q=cam(...P(i,j,y));if(q[2]>near){const a=flat(q);vp.forEach((v,n)=>{if(v!==null&&Math.abs(v)<9000&&(turn||!n))k.line(pen,[a,[v,hy]],k.color('red'),1,[4,6])})}}pen.globalAlpha=1}
  }
  vp.forEach(v=>{if(v!==null&&v>=0&&v<=W)k.dot(pen,v,hy,6,k.color('red'),k.color('paper'))})
  tell(vp)
 })
 const high=k.slider(panel,'Height of the eye (m)',0,6,.1,1.6,()=>c.draw(),v=>k.round(v,1)),side=k.slider(panel,'Step sideways (m)',-4,4,.1,0,()=>c.draw(),v=>k.round(v,1)),lens=k.slider(panel,'Focal length (mm)',18,85,1,35,()=>c.draw())
 const points=k.choice(panel,'Vanishing points',['One','Two'],()=>{angle.el.closest('.range').hidden=!points.value;c.draw()}),angle=k.slider(panel,'Turn the view (°)',10,80,1,35,()=>c.draw());angle.el.closest('.range').hidden=true
 const l=k.add(panel,'label','check'),guide=k.add(l,'input');guide.type='checkbox';guide.checked=true;l.append('Lines to the vanishing points');guide.onchange=()=>c.draw()
 const row=k.row(panel);k.button(row,'Next box',()=>{chosen=(chosen+1)%boxes.length;c.draw()});for(const [t,f] of [['Taller',b=>b.h=Math.min(6,b.h+.4)],['Lower',b=>b.h=Math.max(.2,b.h-.4)],['Farther',b=>b.z=Math.min(20,b.z+.7)],['Closer',b=>b.z=Math.max(1.5,b.z-.7)],['Left',b=>b.x-=.4],['Right',b=>b.x+=.4]])k.button(row,t,()=>{f(boxes[chosen]);c.draw()})
 const box=k.status(panel);function tell(vp){const b=boxes[chosen],e=high.value,t='The red box is '+k.round(b.h,1)+' m high. '+(e<.05?'Your eye lies on the floor, so the floor shrinks to a line.':b.h>e+.05?'It is taller than your eye, so it rises above the horizon and you cannot see its top.':b.h<e-.05?'It is lower than your eye, so it stays below the horizon and you see its top.':'It is as high as your eye, so its top lies on the horizon.')+(vp[1]!==null&&(vp[0]<0||vp[0]>W||vp[1]<0||vp[1]>W)?' At least one vanishing point lies outside the picture.':'');if(box.textContent!==t)box.textContent=t}
 c.draw()
},

'flipbook'(k){
 const {view,panel}=k.split(),W=640,H=420;let frames=[[]],at=0,line=null,redo=[]
 const ink=['ink','red','neg'],paint=(pen,f,alpha,scale=1,plain)=>{pen.globalAlpha=alpha;for(const s of f){pen.beginPath();s.p.forEach(([x,y],i)=>i?pen.lineTo(x*scale,y*scale):pen.moveTo(x*scale,y*scale));if(s.p.length===1)pen.lineTo(s.p[0][0]*scale+.1,s.p[0][1]*scale);pen.strokeStyle=plain?['#212122','#ad3225','#56708f'][s.c]:k.color(ink[s.c]);pen.lineWidth=s.w*scale;pen.lineCap=pen.lineJoin='round';pen.stroke()}pen.globalAlpha=1}
 const c=k.canvas(view,W,H,'Drawing area. Use a mouse, a finger or a pen.',pen=>{pen.fillStyle=k.color('paper');pen.fillRect(0,0,W,H);if(!run.on&&ghost.checked){if(frames[at-2])paint(pen,frames[at-2],.1);if(frames[at-1])paint(pen,frames[at-1],.24)}paint(pen,frames[at],1);pen.strokeStyle=k.color('line');pen.lineWidth=2;pen.strokeRect(1,1,W-2,H-2)})
 c.el.style.touchAction='none';c.el.style.cursor='crosshair'
 c.el.onpointerdown=e=>{run.stop();line={c:color.value,w:width.value,p:[c.at(e)]};frames[at].push(line);redo=[];c.el.setPointerCapture(e.pointerId);c.draw()};c.el.onpointermove=e=>{if(!line)return;const q=c.at(e),l=line.p.at(-1);if(Math.hypot(q[0]-l[0],q[1]-l[1])>2){line.p.push(q);c.draw()}};c.el.onpointerup=c.el.onpointercancel=()=>{line=null;show()}
 const strip=k.add(view,'div','simPalette');strip.style.marginTop='12px'
 const row=k.row(panel);let left=0;const run=k.player(row,dt=>{left-=dt;if(left<=0){left+=1/rate.value;at=(at+1)%frames.length;c.draw();mark()}},'Play');k.button(row,'Add a frame',()=>add([]));k.button(row,'Copy this frame',()=>add(frames[at].map(s=>({...s,p:s.p.slice()}))))
 const add=f=>{if(frames.length>=60){box.textContent='A flipbook holds 60 frames.';return}run.stop();frames.splice(at+1,0,f);at++;show()}
 const rate=k.slider(panel,'Frames each second',1,24,1,8),color=k.choice(panel,'Pen',['Black','Red','Blue'],null),width=k.slider(panel,'Pen width',2,24,1,6)
 const l=k.add(panel,'label','check'),ghost=k.add(l,'input');ghost.type='checkbox';ghost.checked=true;l.append('Show the last two frames faintly');ghost.onchange=()=>c.draw()
 const row2=k.row(panel);k.button(row2,'Undo a line',()=>{const s=frames[at].pop();if(s)redo.push(s);show()});k.button(row2,'Clear the frame',()=>{frames[at]=[];show()});k.button(row2,'Remove the frame',()=>{run.stop();frames.splice(at,1);if(!frames.length)frames=[[]];at=Math.max(0,at-1);show()});k.button(row2,'Save as a strip',()=>save())
 k.button(row2,'Bouncing ball',()=>{run.stop();frames=Array.from({length:16},(_,i)=>{const t=i/16,h=4*t*(1-t),y=350-h*280,squash=h<.12?1-h/.12*1:0,p=[];for(let a=0;a<=30;a++)p.push([90+i*29+34*(1+.35*squash)*Math.cos(a/30*Math.PI*2),y+squash*9+34*(1-.3*squash)*Math.sin(a/30*Math.PI*2)]);return [{c:1,w:7,p},{c:0,w:4,p:[[20,390],[620,390]]}]});at=0;show();run.start()})
 const box=k.status(panel),mark=()=>[...strip.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===at)))
 function show(){strip.innerHTML='';frames.forEach((f,i)=>{const b=k.add(strip,'button');b.type='button';b.setAttribute('aria-label','Frame '+(i+1));b.style.padding='3px';const t=k.add(b,'canvas');t.width=76;t.height=50;const p=t.getContext('2d');paint(p,f,1,76/W);b.onclick=()=>{run.stop();at=i;show()}});mark();[...strip.children].forEach((b,i)=>b.style.borderColor=i===at?'var(--red)':'');box.innerHTML='Frame <b>'+(at+1)+' of '+frames.length+'</b>. The whole book lasts '+k.round(frames.length/rate.value,1)+' seconds.';c.draw()}
 function save(){const n=frames.length,cols=Math.min(6,n),e=document.createElement('canvas');e.width=cols*320;e.height=Math.ceil(n/cols)*210;const p=e.getContext('2d');p.fillStyle='#fff';p.fillRect(0,0,e.width,e.height);frames.forEach((f,i)=>{p.save();p.translate(i%cols*320,(i/cols|0)*210);paint(p,f,1,.5,true);p.strokeStyle='#ccc';p.lineWidth=1;p.strokeRect(0,0,320,210);p.restore()});const a=document.createElement('a');a.download='flipbook.png';a.href=e.toDataURL('image/png');a.click()}
 show()
}
}
