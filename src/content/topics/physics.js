'use strict'
// Physics and chemistry
window.simulations.physics={
'gas-box'(k){
 const {view,panel}=k.split(),H=360,R=5;let ps=[],hit=0,time=0,press=0,rows=[],piston=620
 const c=k.canvas(view,680,H+20,'Particles in a cylinder with a movable wall at the right.',pen=>{pen.fillStyle=k.color('paper');pen.fillRect(10,10,piston-10,H);pen.strokeStyle=k.color('ink');pen.lineWidth=3;pen.strokeRect(10,10,660,H);pen.fillStyle=k.color('muted');pen.fillRect(piston,11,14,H-2);pen.fillRect(piston+14,H/2,670-piston-14,18);for(const p of ps){const v=Math.hypot(p.u,p.v),t=Math.min(1,v/420);k.dot(pen,p.x,p.y,R,t>.5?k.color('red'):k.color('neg'))}})
 const bars=k.canvas(view,680,150,'How many particles move at each speed.',pen=>{const n=Array(24).fill(0);ps.forEach(p=>n[Math.min(23,Math.hypot(p.u,p.v)/30|0)]++);const top=Math.max(12,...n);n.forEach((v,i)=>{pen.fillStyle=k.color(i>7?'red':'neg');pen.fillRect(10+i*27.5,120-v/top*105,24,v/top*105)});k.text(pen,'slow',10,140,k.color('muted'),'left',13);k.text(pen,'fast',670,140,k.color('muted'),'right',13)});bars.el.style.marginTop='12px'
 const num=k.slider(panel,'Particles',20,240,10,120,()=>fill()),temp=k.slider(panel,'Temperature (K)',100,900,10,300,()=>heat()),wall=k.slider(panel,'Volume (%)',25,100,1,100,()=>{}),row=k.row(panel)
 k.player(row,dt=>{for(let i=0;i<4;i++)step(dt/4);show()},'Start');k.button(row,'Note this reading',()=>{if(time<1.5){box.textContent='Let the gas run for a moment first.';return}rows.push([num.value,temp.value,Math.round((piston-10)/660*100),press]);if(rows.length>6)rows.shift();list()});k.button(row,'Clear the notes',()=>{rows=[];list()})
 const box=k.status(panel),table=k.add(panel,'div');k.note(panel,'Pressure × volume ÷ (particles × temperature) should stay the same. Note a few readings and compare the last column.')
 // The unit of speed is chosen so that 300 K gives an average square speed of 200² units.
 const spread=T=>200/Math.SQRT2*Math.sqrt(T/300),gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random())
 function fill(){ps=[];const n=num.value,cols=Math.ceil(Math.sqrt(n*(piston-30)/H));for(let i=0;i<n;i++){const s=spread(temp.value);ps.push({x:22+(i%cols+.5)*(piston-34)/cols,y:18+((i/cols|0)+.5)*(H-16)/Math.ceil(n/cols),u:gauss()*s,v:gauss()*s})}fresh();c.draw();bars.draw()}
 function heat(){const now=ps.reduce((s,p)=>s+p.u*p.u+p.v*p.v,0)/ps.length,want=2*spread(temp.value)**2,f=Math.sqrt(want/now);ps.forEach(p=>{p.u*=f;p.v*=f});fresh();c.draw();bars.draw()}
 const fresh=()=>{hit=0;time=0}
 function step(h){
  const goal=10+660*wall.value/100-(wall.value===100?20:0),old=piston;piston+=Math.max(-70*h,Math.min(70*h,goal-piston));const speed=(piston-old)/h;if(Math.abs(speed)>.01)fresh()
  for(const p of ps){p.x+=p.u*h;p.y+=p.v*h;if(p.x<10+R){p.x=10+R;if(p.u<0){hit-=2*p.u;p.u=-p.u}}if(p.x>piston-R){p.x=piston-R;if(p.u>speed){hit+=2*(p.u-speed);p.u=2*speed-p.u}}if(p.y<10+R){p.y=10+R;p.v=Math.abs(p.v)}if(p.y>H+10-R){p.y=H+10-R;p.v=-Math.abs(p.v)}}
  // Sort into squares of the size of a particle, so that only neighbors are compared.
  const g=new Map(),key=(x,y)=>x*1000+y;ps.forEach((p,i)=>{const q=key(p.x/12|0,p.y/12|0);g.has(q)?g.get(q).push(i):g.set(q,[i])})
  ps.forEach((p,i)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const j of g.get(key((p.x/12|0)+a,(p.y/12|0)+b))||[]){if(j<=i)continue;const q=ps[j],x=q.x-p.x,y=q.y-p.y,d=Math.hypot(x,y);if(d<2*R&&d>0){const n=x/d,m=y/d,w=(p.u-q.u)*n+(p.v-q.v)*m,o=(2*R-d)/2;p.x-=n*o;p.y-=m*o;q.x+=n*o;q.y+=m*o;if(w>0){p.u-=w*n;p.v-=w*m;q.u+=w*n;q.v+=w*m}}}})
  time+=h;press=hit/time/(2*H)*1.2
 }
 function show(){const T=ps.reduce((s,p)=>s+p.u*p.u+p.v*p.v,0)/ps.length/40000*300,moving=time<.6;box.innerHTML='Pressure: <b>'+(moving?'measuring …':k.round(press,0))+'</b> units, averaged over '+k.round(time,1)+' s. Temperature: <b>'+Math.round(T)+' K</b>.'+(Math.abs(T-temp.value)>12?' Moving the wall did work on the gas and changed its temperature. Move the temperature control to bring it back.':'');c.draw();bars.draw()}
 function list(){table.innerHTML=rows.length?'<table><thead><tr><th>N</th><th>T</th><th>V (%)</th><th>P</th><th>P·V ÷ N·T</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td><td>'+Math.round(r[3])+'</td><td>'+k.round(r[3]*r[2]/r[0]/r[1],2)+'</td></tr>').join('')+'</tbody></table>':''}
 piston=650;fill();box.textContent='Press Start. The particles hit the walls, and each impact adds to the pressure.';k.test={step,wall,num,get press(){return press},get piston(){return piston}}
},

'lens-bench'(k){
 const {view,panel}=k.split(),W=700,H=380,Y0=200,S=5;let obj=-40,tall=12,lens1=0,lens2=45
 // Positions are in centimeters from the first place of the lens, drawn at S units for each centimeter from x = 260.
 const X=x=>260+x*S,Y=y=>Y0-y*S
 const c=k.canvas(view,W,H,'An optical bench with a candle, a lens and rays of light.',pen=>{
  const L=[{x:lens1,f:f1.value},...(two.checked?[{x:lens2,f:f2.value}]:[])];k.line(pen,[[0,Y0],[W,Y0]],k.color('muted'),1.2)
  const im=images();L.forEach((l,i)=>{const h=92,X0=X(l.x);k.line(pen,[[X0,Y0-h],[X0,Y0+h]],k.color('neg'),4);for(const s of [-1,1]){const t=l.f>0?1:-1;k.line(pen,[[X0-8,Y0+s*(h-9*t)],[X0,Y0+s*h],[X0+8,Y0+s*(h-9*t)]],k.color('neg'),3);k.dot(pen,X(l.x+s*Math.abs(l.f)),Y0,4,k.color('neg'));k.text(pen,'F',X(l.x+s*Math.abs(l.f)),Y0+20,k.color('neg'),'center',13)}k.text(pen,'Lens '+(i+1),X0,Y0+h+20,k.color('neg'),'center',13)})
  // Three rays leave the tip of the flame. A thin lens turns a ray by y / f.
  const first=L[0];for(const slope of [0,-tall/(first.x-obj),(Math.abs(first.x-obj-first.f)>.6&&first.f>0)?-tall/(first.x-obj-first.f):-1.6*tall/(first.x-obj)]){let x=obj,y=tall,m=slope,pts=[[X(x),Y(y)]],lost=false;for(const l of L){y+=m*(l.x-x);x=l.x;pts.push([X(x),Y(y)]);if(Math.abs(y)>18.4){lost=true;break}m-=y/l.f}if(!lost){const e=(W-260)/S+5;pts.push([X(e),Y(y+m*(e-x))]);const q=im.at(-1);if(q&&!q.real&&Number.isFinite(q.x)&&Math.abs(q.x)<400)k.line(pen,[[X(x),Y(y)],[X(q.x),Y(q.h)]],k.color('red'),1.3,[4,6])}k.line(pen,pts,k.color('red'),1.8)}
  const flame=(x,h,real,name)=>{if(!Number.isFinite(x)||Math.abs(x)>400)return;pen.globalAlpha=real?1:.5;k.line(pen,[[X(x),Y0],[X(x),Y(h*.72)]],k.color('ink'),6);pen.fillStyle='#e39a1c';pen.beginPath();pen.ellipse(X(x),Y(h*.86),4.5,Math.max(1,Math.abs(h)*S*.15),0,0,7);pen.fill();pen.globalAlpha=1;k.text(pen,name,X(x),Y0+(h>0?20:-10),k.color('ink'),'center',13)}
  flame(obj,tall,true,'candle');const q=im.at(-1);if(q)flame(q.x,q.h,q.real,q.real?'image':'image you see');if(hand.active>=0){const p=pts()[hand.active];pen.strokeStyle=k.color('ink');pen.lineWidth=2;pen.strokeRect(p.x-13,p.y-13,26,26)}
 })
 const pts=()=>[{x:X(obj),y:Y(tall),name:'Candle'},{x:X(lens1),y:Y0-92,name:'Lens 1'},...(two.checked?[{x:X(lens2),y:Y0-92,name:'Lens 2'}]:[])]
 const f1=k.slider(panel,'Focal length of lens 1 (cm)',-40,40,1,18,v=>{if(!v)f1.value=1;show()}),l=k.add(panel,'label','check'),two=k.add(l,'input');two.type='checkbox';l.append('Add a second lens');const f2=k.slider(panel,'Focal length of lens 2 (cm)',-40,40,1,12,v=>{if(!v)f2.value=1;show()});two.onchange=()=>{f2.el.closest('.range').hidden=!two.checked;show()};f2.el.closest('.range').hidden=true
 const hand=k.handles(c,pts,(i,x,y)=>{const p=Math.round((x-260)/S);if(i===0){obj=Math.max(-50,Math.min(lens1-2,p));tall=Math.max(3,Math.min(17,Math.round((Y0-y)/S)))}else if(i===1)lens1=Math.max(obj+2,Math.min(two.checked?lens2-3:70,p));else lens2=Math.max(lens1+3,Math.min(80,p));show()},{step:S,reach:60})
 function images(){let x=obj,h=tall,out=[];for(const l of [{x:lens1,f:f1.value},...(two.checked?[{x:lens2,f:f2.value}]:[])]){const a=l.x-x,inv=1/l.f-1/a,b=Math.abs(inv)<1e-9?Infinity:1/inv;if(b===Infinity){out.push({x:Infinity,h:Infinity,real:false,a,b});return out}h=-h*b/a;x=l.x+b;out.push({x,h,real:b>0,a,b})}return out}
 const box=k.status(panel),row=k.row(panel);for(const [n,a] of [['Projector',[-22,0,18]],['Magnifying glass',[-11,0,18]],['Camera',[-50,0,14]],['Telescope',[-50,0,24,33,8]]])k.button(row,n,()=>{two.checked=a.length>3;f2.el.closest('.range').hidden=!two.checked;obj=a[0];lens1=a[1];f1.value=a[2];if(a[3]){lens2=a[3];f2.value=a[4]}tall=n==='Camera'||n==='Telescope'?14:7;show()})
 k.note(panel,'Drag the flame or the top of a lens. With a keyboard, press Enter to change objects and use the arrow keys. A negative focal length makes a lens that spreads light.')
 function show(){const im=images(),q=im.at(-1),m=q.h/tall;box.innerHTML='The candle stands <b>'+(lens1-obj)+' cm</b> before lens 1. '+(!Number.isFinite(q.x)?'The rays leave parallel, so <b>no image forms</b>. The candle is exactly at the focal point.':'The image is <b>'+(q.real?'real':'virtual')+'</b>, '+(m<0?'upside down':'upright')+' and '+k.round(Math.abs(m),2)+' times as tall. It stands '+k.round(Math.abs(q.b),1)+' cm '+(q.b>0?'behind':'in front of')+' lens '+im.length+'. '+(q.real?'A screen there would catch it.':'No screen can catch it, but an eye behind the lens sees it.'));c.draw()}
 show();k.test={images,set(o,l,a){obj=o;lens1=l;f1.value=a}}
},

'titration'(k){
 const {view,panel}=k.split(),Va=25,Cb=.1;let vol,real,log,pour=false
 // Balance of charge: H + Na = OH + A, where A is the part of the acid that has given up its proton.
 const pH=(v,ca=real,pk=pKa())=>{const V=Va+v,na=Cb*v/V,c=ca*Va/V,Ka=10**-pk;let lo=0,hi=14;for(let i=0;i<60;i++){const m=(lo+hi)/2,h=10**-m,x=h+na-1e-14/h-c*Ka/(Ka+h);x>0?lo=m:hi=m}return (lo+hi)/2}
 const pKa=()=>[-3,4.76,9.25][acid.value],dye=()=>[[8.2,10,[255,255,255],[226,62,140],'Phenolphthalein'],[3.1,4.4,[214,52,42],[240,186,40],'Methyl orange'],[6,7.6,[238,200,50],[46,104,178],'Bromothymol blue']][ind.value]
 const c=k.canvas(view,680,440,'A burette above a flask, beside the curve of pH against the added volume.',pen=>{
  const p=pH(vol),[a,b,A,B]=dye(),t=Math.max(0,Math.min(1,(p-a)/(b-a))),mix=A.map((v,i)=>Math.round(v+(B[i]-v)*t)),dark=k.color('ink')
  pen.strokeStyle=dark;pen.lineWidth=2;pen.strokeRect(80,10,24,190);pen.fillStyle='#9db8d8';const f=Math.max(0,1-vol/50);pen.fillRect(82,12+186*(1-f),20,186*f);k.line(pen,[[92,200],[92,226]],dark,3);if(pour)k.dot(pen,92,250,3.5,'#9db8d8')
  pen.beginPath();pen.moveTo(74,262);pen.lineTo(74,300);pen.lineTo(24,398);pen.quadraticCurveTo(20,414,38,414);pen.lineTo(146,414);pen.quadraticCurveTo(164,414,160,398);pen.lineTo(110,300);pen.lineTo(110,262);pen.save();pen.clip();pen.fillStyle='rgb('+mix+')';pen.globalAlpha=t===0&&ind.value===0?.12:.75;if(t===0&&ind.value===0)pen.fillStyle='#9db8d8';pen.fillRect(10,366-vol*.8,170,90);pen.restore();pen.stroke()
  pen.save();pen.translate(180,0);const [X,Y]=k.axes(pen,{x0:0,x1:50,y0:0,y1:14,w:500,h:440,xname:'Base added (mL)',yname:'pH',digits:1,ticks:5});pen.fillStyle='rgb('+B+')';pen.globalAlpha=.16;pen.fillRect(58,Y(b),428,Y(a)-Y(b));pen.globalAlpha=1;k.text(pen,'color change',480,Y(b)-4>30?Y(b)-4:Y(a)+14,k.color('muted'),'right',12);k.line(pen,log.map(([v,q])=>[X(v),Y(q)]),k.color('red'),3);k.dot(pen,X(vol),Y(p),6,k.color('red'),k.color('paper'));pen.restore()
 })
 const acid=k.select(panel,'Acid in the flask',['Strong (hydrochloric acid)','Weak (vinegar, pKa 4.76)','Very weak (ammonium, pKa 9.25)'],()=>fresh()),ind=k.select(panel,'Indicator',['Phenolphthalein','Methyl orange','Bromothymol blue'],()=>c.draw()),row=k.row(panel)
 for(const [t,v] of [['1 drop',.05],['1 mL',1],['5 mL',5]])k.button(row,t,()=>add(v));const run=k.player(row,dt=>{pour=true;add(dt*2.2);if(vol>=50)return false},'Open the tap');run.button.onclick=()=>{run.toggle();if(!run.on){pour=false;show()}}
 const box=k.status(panel),guess=k.field(panel,'Your value for the acid (mol/L)','',null,'number');guess.step='any';const row2=k.row(panel),say=k.status(panel,'The base has 0.1 mol/L, and the flask holds 25 mL of acid.');k.button(row2,'Check my value',()=>{const g=+guess.value;if(!guess.value||!(g>0)){say.textContent='Enter a number above zero.';return}const e=Math.abs(g/real-1);say.innerHTML=(e<.015?'<b>Excellent.</b> ':e<.05?'<b>Close.</b> ':'<b>Not yet.</b> ')+(e<.05?'The acid had '+k.round(real,4)+' mol/L.':'At the point of neutrality, 0.1 × volume of base = concentration × 25 mL.')},true);k.button(row2,'New flask',()=>fresh())
 function add(v){vol=Math.min(50,vol+v);const from=log.at(-1)[0];for(let x=from+.05;x<vol;x+=.05)log.push([x,pH(x)]);log.push([vol,pH(vol)]);show()}
 function show(){const p=pH(vol),[a,b,,,n]=dye();box.innerHTML='Added: <b>'+k.round(vol,2)+' mL</b>. pH <b>'+k.round(p,2)+'</b>. '+(p<a?n+' has not changed.':p<b?'<b>'+n+' is changing color now.</b>':n+' has changed.')+(vol>=50?' The burette is empty.':'');c.draw()}
 function fresh(){run.stop();pour=false;vol=0;real=.05+Math.round(Math.random()*110)/1000;log=[[0,pH(0)]];guess.value='';say.textContent='The base has 0.1 mol/L, and the flask holds 25 mL of acid.';show()}
 fresh();k.test={pH}
}
}
