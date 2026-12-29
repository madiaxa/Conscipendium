'use strict';
;(function(){
 const G=9.80665,rad=Math.PI/180,kt=1.94384
 // The Heron, the invented four-seat trainer used on this page. SI units.
 const heron={mass:1100,S:16.2,b:11,cd0:.034,e:.75,clmax:1.5,clflap:1.9,power:134000}
 heron.AR=heron.b**2/heron.S
 heron.k=1/(Math.PI*heron.e*heron.AR)

 // International Standard Atmosphere up to 20 km.
 function air(h,warm=0){
  let T,p
  if(h<=11000){T=288.15-.0065*h;p=101325*(T/288.15)**5.25588}
  else{T=216.65;p=22632.06*Math.exp(-G*(h-11000)/(287.053*T))}
  T+=warm
  return {T,p,rho:p/(287.053*T),a:Math.sqrt(1.4*287.053*T)}
 }
 const densityAltitude=rho=>(1-(rho/1.225)**(1/4.25588))*44330.8

 bank('#afMyth',['The air on top must catch up','The wing skips air off its underside','The wing turns the flow downward','The top is a pinched pipe'],i=>{
  $('#afMythRead').textContent=[
   'This fails a measurement. Smoke pulses that part at the nose do not meet again at the tail. The upper pulse arrives first, by a wide margin. The rule also cannot explain a flat plate, which lifts although both paths are equally long.',
   'Some air is pushed down by the underside, but this story ignores the top. On a typical wing at a normal angle, the larger part of the lift comes from low pressure above. Spoil the upper flow, as frost does, and the wing fails even though the underside has not changed.',
   'This one survives. The wing pushes air down, so the air pushes the wing up. The pressures on the two surfaces are how that push is delivered. Both descriptions give the same force when they are worked out in full.',
   'Air really does go faster over the top, but there is no upper wall to make a pipe. The narrowing of the streamlines is a result of the lifting flow and not its cause. You still need a reason for the flow to have that shape.'][i]
 },-1)

 sliders('#afClimbVars',[['Mass (kg)',800,1200,10,1100],['Climb angle (°)',-10,20,.5,5],['Drag (N)',600,1800,20,950]],(m,deg,D)=>{
  const W=m*G,s=deg*rad,L=W*Math.cos(s),T=D+W*Math.sin(s),cx=300,cy=160,k=.0085
  const fwd=[Math.cos(s),-Math.sin(s)],up=[-Math.sin(s),-Math.cos(s)]
  let g=svgSeg(cx-260*fwd[0],cy-260*fwd[1],cx+260*fwd[0],cy+260*fwd[1],'line',2,'6 6')
  g+='<g transform="translate('+cx+' '+cy+') rotate('+-deg+')"><path d="M-70 -4L-58 -34H-46L-36 -8L20 -12C44 -12 62 -4 66 4C58 12 30 16 0 14L-70 2Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/><path d="M-14 -13H26" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/></g>'
  g+=svgArrow(cx,cy-10,cx+up[0]*L*k,cy-10+up[1]*L*k,'red')+svgTag(cx+up[0]*L*k+12,cy-6+up[1]*L*k,'Lift','red')
  g+=svgArrow(cx,cy+8,cx,cy+8+W*k,'ink')+svgTag(cx+12,cy+W*k+6,'Weight')
  const t=T*.05,d=D*.05
  g+=T>=0?svgArrow(cx+70*fwd[0],cy+70*fwd[1],cx+(70+t)*fwd[0],cy+(70+t)*fwd[1],'red')+svgTag(cx+(82+t)*fwd[0],cy+(82+t)*fwd[1]-8,'Thrust','red'):''
  g+=svgArrow(cx-74*fwd[0],cy-74*fwd[1],cx-(74+d)*fwd[0],cy-(74+d)*fwd[1],'neg')+svgTag(cx-(80+d)*fwd[0],cy-(80+d)*fwd[1]-10,'Drag','neg','end')
  $('#afClimb').innerHTML=g
  $('#afClimbRead').textContent='Weight '+commas(W)+' N. Lift needed '+commas(L)+' N, which is '+round(100*L/W,1)+'% of the weight. '+(T>=0?'Thrust needed '+commas(T)+' N: '+commas(D)+' to match drag'+(deg<0?', less '+commas(-W*Math.sin(s))+' supplied by the downhill slope.':' and '+commas(W*Math.sin(s))+' for the slope.'):'The slope alone pulls harder than the drag. The airplane speeds up by itself unless something adds '+commas(-T)+' N of drag.')+' Thrust and drag are drawn six times larger than lift and weight.'
 })

 sliders('#afAirVars',[['Altitude (m)',0,16000,100,1600],['Warmer than standard (°C)',-30,35,1,0]],(h,warm)=>{
  const s=air(h,warm),pts=Array.from({length:81},(_,i)=>[i*200,air(i*200,0).rho])
  plotChart('#afAir',[['Standard day',pts,'neg']],[0,16000,0,1.4],'Altitude (m)','Air density (kg/m³)',[[h,Math.min(1.4,s.rho),'Here',"red"]])
  $('#afAirRead').textContent='Temperature '+round(s.T-273.15,1)+' °C, pressure '+commas(s.p/100)+' hPa, density '+round(s.rho,3)+' kg/m³, '+round(100*s.rho/1.225,0)+'% of the standard sea-level value. Sound travels at '+round(s.a,0)+' m/s. '+(h<=11000?'Density altitude '+commas(densityAltitude(s.rho))+' m, or '+commas(densityAltitude(s.rho)*3.28084)+' ft. '+(warm>4?'To a wing, a propeller and an engine this air feels higher than the map says.':warm<-4?'Cold air is dense, so the airplane performs as if it were lower.':''):'Above 11 km the standard temperature stops falling, and density drops by about 15% per kilometer.')
 })

 sliders('#afPitotVars',[['Pressure difference (Pa)',200,6000,50,1900],['Altitude (m)',0,6000,100,2400]],(q,h)=>{
  const s=air(h),ias=Math.sqrt(2*q/1.225),tas=Math.sqrt(2*q/s.rho)
  $('#afPitotRead').textContent='The dial shows '+round(ias,1)+' m/s ('+round(ias*kt,0)+' knots), because it assumes sea-level density. In this air of '+round(s.rho,3)+' kg/m³ the airplane really moves at '+round(tas,1)+' m/s ('+round(tas*kt,0)+' knots). The ratio is '+round(tas/ias,3)+'.'
 })

 // Flow past a Joukowski airfoil. The circle passes through 1, which becomes the sharp trailing edge.
 const cx={add:(a,b)=>[a[0]+b[0],a[1]+b[1]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1]],mul:(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],div:(a,b)=>{const d=b[0]**2+b[1]**2;return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]}}
 function wingFlow(alpha,camber,share){
  const c=[-.09,camber],R=Math.hypot(1-c[0],c[1]),beta=Math.asin(c[1]/R),a=alpha*rad
  const gamma=4*Math.PI*R*Math.sin(a+beta)*share
  // Conjugate velocity in the circle plane for unit speed at infinity.
  const w=z=>{
   const q=cx.sub(z,c),e1=[Math.cos(a),-Math.sin(a)],e2=[Math.cos(a),Math.sin(a)]
   return cx.add(cx.sub(e1,cx.div(cx.mul([R*R,0],e2),cx.mul(q,q))),cx.div([0,gamma/(2*Math.PI)],q))
  }
  const map=z=>cx.add(z,cx.div([1,0],z))
  const speed=z=>{const d=cx.sub([1,0],cx.div([1,0],cx.mul(z,z))),v=w(z);return Math.hypot(...v)/Math.max(1e-6,Math.hypot(...d))}
  return {c,R,gamma,w,map,speed}
 }
 sliders('#afFlowVars',[['Angle of attack (°)',-6,14,.5,5],['Camber',0,.16,.01,.06],['Circulation (% of the smooth-exit value)',0,150,5,100]],(alpha,camber,pct)=>{
  const f=wingFlow(alpha,camber,pct/100),a=alpha*rad,rim=[]
  let left=9,right=-9
  for(let i=0;i<=120;i++){const t=2*Math.PI*i/120,z=f.map([f.c[0]+f.R*Math.cos(t),f.c[1]+f.R*Math.sin(t)]);rim.push(z);left=Math.min(left,z[0]);right=Math.max(right,z[0])}
  const X=z=>(310+62*(z[0]*Math.cos(a)+z[1]*Math.sin(a))).toFixed(1),Y=z=>(160-62*(-z[0]*Math.sin(a)+z[1]*Math.cos(a))).toFixed(1)
  let g=''
  for(let k=-8;k<=8;k++){
   let z=cx.add(f.c,cx.mul([-5.2,k*.31],[Math.cos(a),Math.sin(a)])),path=''
   for(let n=0;n<300;n++){
    const step=u=>{const v=f.w(u),m=Math.hypot(...v)||1;return [v[0]/m,-v[1]/m]}
    const d1=step(z),d2=step(cx.add(z,[d1[0]*.02,d1[1]*.02]))
    z=cx.add(z,[d2[0]*.04,d2[1]*.04])
    const r=cx.sub(z,f.c),m=Math.hypot(...r)
    if(m<f.R*1.002)z=cx.add(f.c,[r[0]*f.R*1.002/m,r[1]*f.R*1.002/m])
    if(n%4===0){const p=f.map(z);path+=(path?'L':'M')+X(p)+' '+Y(p)}
   }
   g+='<path d="'+path+'" fill="none" stroke="var(--neg)" stroke-width="1.6"/>'
  }
  g+='<path d="M'+rim.map(z=>X(z)+' '+Y(z)).join('L')+'Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'
  $('#afFlow').innerHTML=g
  const chord=right-left,cl=2*f.gamma/chord,sides=[[],[]]
  for(let i=1;i<100;i++)for(const s of [0,1]){
   const t=Math.asin(-f.c[1]/f.R),ang=s?t-(Math.PI+2*t)*i/100:t+(Math.PI-2*t)*i/100
   const z=[f.c[0]+f.R*Math.cos(ang),f.c[1]+f.R*Math.sin(ang)],p=f.map(z)
   sides[s].push([(p[0]-left)/chord,f.speed(z)**2-1])
  }
  sides.forEach(s=>s.sort((p,q)=>p[0]-q[0]))
  plotChart('#afCp',[['Upper side',sides[0],'red'],['Lower side',sides[1],'neg']],[0,1,-1.2,4],'Distance along the wing from nose to tail','Suction (above zero) or push (below)')
  $('#afFlowRead').textContent='Lift coefficient '+round(cl,2)+'. '+(pct===100?'The two streams leave the sharp edge smoothly. This is the flow nature chooses.':pct===0?'With no circulation the flow curls around the sharp edge from below, and the upper and lower pushes cancel. An ideal fluid would give no lift at all.':pct<100?'The rear dividing line still sits on the upper surface, so air must whip around the sharp edge. Real air cannot, and the circulation grows.':'Now the rear dividing line has slid under the wing. This is more circulation than the edge will hold.')+(alpha>12?' A real wing would be near its stall here. This ideal flow has no friction and never stalls.':'')
 })

 // NACA four-digit sections with thin-airfoil theory.
 function section(m,p){
  let I0=0,I1=0,I2=0,n=2000
  for(let i=0;i<n;i++){
   const t=Math.PI*(i+.5)/n,x=(1-Math.cos(t))/2,s=m?(x<p?2*m/p**2*(p-x):2*m/(1-p)**2*(p-x)):0
   I0+=s*(Math.cos(t)-1);I1+=s*Math.cos(t);I2+=s*Math.cos(2*t)
  }
  const d=1/n
  return {zero:-I0*d,cm:Math.PI/4*(2*I2*d-2*I1*d)}
 }
 sliders('#afFoilVars',[['Camber (% of chord)',0,6,1,2],['Camber position (tenths of chord)',2,6,1,4],['Thickness (% of chord)',6,21,1,12],['Angle of attack (°)',-6,16,.5,4]],(mm,pp,tt,al)=>{
  const m=mm/100,p=pp/10,t=tt/100,s=section(m,p),cl=2*Math.PI*(al*rad-s.zero),up=[],down=[]
  for(let i=0;i<=60;i++){
   const x=(1-Math.cos(Math.PI*i/60))/2,y=5*t*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1036*x**4)
   const yc=x<p?m/p**2*(2*p*x-x*x):m/(1-p)**2*(1-2*p+2*p*x-x*x),dy=x<p?2*m/p**2*(p-x):2*m/(1-p)**2*(p-x),th=Math.atan(dy)
   up.push([x-y*Math.sin(th),yc+y*Math.cos(th)]);down.push([x+y*Math.sin(th),yc-y*Math.cos(th)])
  }
  const a=al*rad,q=([x,y])=>{const u=(x-.25)*440,v=y*440;return (190+u*Math.cos(a)+v*Math.sin(a)).toFixed(1)+' '+(130+u*Math.sin(a)-v*Math.cos(a)).toFixed(1)}
  $('#afFoil').innerHTML='<path d="M'+up.concat(down.reverse()).map(q).join('L')+'Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/><path d="M'+q([0,0])+'L'+q([1,0])+'" stroke="var(--red)" stroke-width="2" stroke-dasharray="7 5"/>'+svgArrow(20,130,68,130,'neg',3)+svgTag(20,112,'Air','neg')+svgTag(600,235,'Dashed line: chord','red','end')
  const name='NACA '+(mm?mm+''+pp:'00')+String(tt).padStart(2,'0')
  $('#afFoilRead').textContent=name+'. Zero lift at '+round(s.zero/rad,2)+'°. Predicted lift coefficient at '+al+'°: 2π × '+round(al-s.zero/rad,2)+'° in radians = '+round(cl,2)+'. Nose-down moment coefficient about the quarter chord: '+round(s.cm,3)+'. '+(cl>1.4||al>14?'A real section this size would be stalling. The straight-line theory does not know that.':'Thickness hardly enters this theory. It matters for stall, drag and structure.')
 })

 sliders('#afLayerVars',[['Speed (m/s)',5,120,1,60],['Distance from the front edge (m)',.05,3,.05,1.5],['Place where the layer turns turbulent (Reynolds number, millions)',.1,5,.1,.5]],(V,x,cr)=>{
  const nu=1.461e-5,Re=V*x/nu,lam=r=>1.328/Math.sqrt(r),tur=r=>.074/r**.2,Rc=cr*1e6
  const turbulent=Re>Rc,thick=turbulent?.37*x/Re**.2:5*x/Math.sqrt(Re)
  const cf=turbulent?tur(Re)-Rc/Re*(tur(Rc)-lam(Rc)):lam(Re)
  const xs=Array.from({length:60},(_,i)=>(i+1)*x/60)
  plotChart('#afLayer',[['Edge of the layer',[[0,0]].concat(xs.map(u=>{const r=V*u/nu;return [u,1000*(r>Rc?.37*u/r**.2:5*u/Math.sqrt(r))]})),'red']],[0,x,0,Math.max(4,1000*thick*1.25)],'Distance from the front edge (m)','Thickness (mm)')
  $('#afLayerRead').textContent='Reynolds number '+round(Re/1e6,2)+' million. The layer here is '+(turbulent?'turbulent':'laminar')+' and about '+round(1000*thick,1)+' mm thick. Average skin-friction coefficient '+round(cf,5)+', so one side of a plate this long and 1 m wide feels '+round(cf*.6125*V*V*x,1)+' N. '+(turbulent?'All laminar, it would feel '+round(lam(Re)*.6125*V*V*x,1)+' N.':'All turbulent, it would feel '+round(tur(Re)*.6125*V*V*x,1)+' N.')
 })

 // Prandtl's lifting line. Twenty odd sine terms, solved for a chosen lift coefficient.
 function solve(M,r){
  const n=r.length
  for(let i=0;i<n;i++){
   let p=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j
   ;[M[i],M[p]]=[M[p],M[i]];[r[i],r[p]]=[r[p],r[i]]
   for(let j=i+1;j<n;j++){const f=M[j][i]/M[i][i];for(let k=i;k<n;k++)M[j][k]-=f*M[i][k];r[j]-=f*r[i]}
  }
  for(let i=n-1;i>=0;i--){for(let k=i+1;k<n;k++)r[i]-=M[i][k]*r[k];r[i]/=M[i][i]}
  return r
 }
 function liftingLine(AR,taper,washout,CL){
  const N=20,mean=1/AR,root=2*mean/(1+taper),chord=t=>root*(1-(1-taper)*Math.abs(Math.cos(t)))
  const rows=()=>Array.from({length:N},(_,i)=>{const t=Math.PI/2*(i+1)/N,mu=chord(t)*2*Math.PI/4;return Array.from({length:N},(_,j)=>{const n=2*j+1;return Math.sin(n*t)*(Math.sin(t)+n*mu)})})
  const rhs=fn=>Array.from({length:N},(_,i)=>{const t=Math.PI/2*(i+1)/N;return chord(t)*2*Math.PI/4*Math.sin(t)*fn(t)})
  const A=solve(rows(),rhs(()=>1)),B=solve(rows(),rhs(t=>-washout*rad*Math.abs(Math.cos(t))))
  const alpha=(CL/(Math.PI*AR)-B[0])/A[0],C=A.map((v,i)=>v*alpha+B[i])
  const e=1/C.reduce((s,v,i)=>s+(2*i+1)*(v/C[0])**2,0)
  const load=Array.from({length:49},(_,i)=>{const t=Math.PI/2*(1-i/49),g=C.reduce((s,v,j)=>s+v*Math.sin((2*j+1)*t),0);return {y:Math.cos(t),load:4*g/mean,cl:4*g/chord(t)}})
  return {e,alpha:alpha/rad,load,slope:Math.PI*AR*A[0]}
 }
 sliders('#afWingVars',[['Aspect ratio',4,30,.5,7.5],['Taper (tip chord ÷ root chord)',.1,1,.05,1],['Washout, tip turned down (°)',0,6,.5,0]],(AR,taper,wash)=>{
  const CL=.5,w=liftingLine(AR,taper,wash,CL),top=w.load.reduce((a,b)=>b.cl>a.cl?b:a)
  plotChart('#afWing',[['This wing',w.load.map(p=>[p.y,p.load]),'red'],['Ellipse',w.load.map(p=>[p.y,4/Math.PI*CL*Math.sqrt(1-p.y**2)]),'neg'],['Local lift coefficient',w.load.map(p=>[p.y,p.cl]),'muted']],[0,1,0,.8],'Center of the wing (0) to the tip (1)','Lift carried here')
  const cdi=CL*CL/(Math.PI*AR*w.e)
  $('#afWingRead').textContent='Span efficiency '+round(w.e,3)+'. Induced drag coefficient at a lift coefficient of 0.5: '+round(cdi,4)+', or '+round(1000*cdi/CL,1)+' N for every 1,000 N of lift. Lift slope '+round(w.slope*rad,3)+' per degree, against 0.110 for an endless wing. The hardest-working part of the wing is '+(top.y<.15?'at the root, so the stall begins there and the ailerons keep working.':round(100*top.y,0)+'% of the way to the tip. '+(top.y>.55?'The stall would begin near the ailerons, which is dangerous.':'The stall would begin partway out.'))
 })

 const drag=(V,m,rho,p=heron)=>{const q=.5*rho*V*V,W=m*G;return {para:q*p.S*p.cd0,ind:p.k*W*W/(q*p.S)}}
 sliders('#afPolarVars',[['Mass (kg)',750,1200,10,1100],['Altitude (m)',0,5000,100,0],['Speed (m/s)',22,75,.5,50]],(m,h,V)=>{
  const rho=air(h).rho,stall=Math.sqrt(2*m*G/(rho*heron.S*heron.clmax)),xs=Array.from({length:112},(_,i)=>20+i*.5).filter(v=>v>=stall),d=drag(V,m,rho),D=d.para+d.ind
  const best=Math.sqrt(2*m*G/(rho*heron.S))*(heron.k/heron.cd0)**.25,min=drag(best,m,rho)
  plotChart('#afPolar',[['Total',xs.map(v=>{const o=drag(v,m,rho);return [v,o.para+o.ind]}),'ink'],['Induced',xs.map(v=>[v,drag(v,m,rho).ind]),'neg'],['Parasite',xs.map(v=>[v,drag(v,m,rho).para]),'red']],[20,75,0,2400],'True airspeed (m/s)','Drag (N)',[[V,D,'',V<stall?'muted':'ink']])
  $('#afPolarRead').textContent=V<stall?'This is below the stall speed of '+round(stall,1)+' m/s. The wing cannot carry the weight in level flight.':'Drag '+commas(D)+' N: '+commas(d.para)+' parasite and '+commas(d.ind)+' induced. Lift-to-drag ratio '+round(m*G/D,1)+'. The least drag, '+commas(min.para+min.ind)+' N, comes at '+round(best,1)+' m/s, where the two parts are equal. '+(V<best?'You are slower than that. Slowing further would take more thrust.':'You are faster than that. Air friction and shape dominate.')
 })

 sliders('#afPropVars',[['Shaft power (kW)',20,200,2,134],['Propeller diameter (m)',1,4,.05,1.93],['Airspeed (m/s)',0,80,1,38],['Turns per minute',1200,3000,50,2500]],(kW,D,V,rpm)=>{
  const P=kW*1000,A=Math.PI*D*D/4,rho=1.225
  // Ideal disk: P = T (V + v), T = 2 rho A v (V + v).
  let lo=0,hi=200
  for(let i=0;i<60;i++){const v=(lo+hi)/2;if(2*rho*A*v*(V+v)**2<P)lo=v;else hi=v}
  const v=lo,T=2*rho*A*v*(V+v),tip=Math.hypot(Math.PI*D*rpm/60,V),M=tip/340.3
  const r1=D*22,sq=Math.sqrt((V+v)/(V+2*v)),big=Math.min(1.9,Math.sqrt((V+v)/Math.max(V,2))),y=130
  let g='<path d="M60 '+(y-r1*big).toFixed(1)+'C180 '+(y-r1*big).toFixed(1)+' 220 '+(y-r1).toFixed(1)+' 280 '+(y-r1).toFixed(1)+'S400 '+(y-r1*sq).toFixed(1)+' 560 '+(y-r1*sq).toFixed(1)+'M60 '+(y+r1*big).toFixed(1)+'C180 '+(y+r1*big).toFixed(1)+' 220 '+(y+r1).toFixed(1)+' 280 '+(y+r1).toFixed(1)+'S400 '+(y+r1*sq).toFixed(1)+' 560 '+(y+r1*sq).toFixed(1)+'" fill="none" stroke="var(--neg)" stroke-width="2.5"/>'
  g+='<ellipse cx="280" cy="'+y+'" rx="7" ry="'+r1.toFixed(1)+'" fill="var(--tint)" stroke="var(--red)" stroke-width="3"/>'
  g+=(V>0?svgArrow(80,y,80+V*1.2,y,'neg',3):'')+svgArrow(430,y,430+(V+2*v)*1.2,y,'red',3)+svgTag(80,y-14,round(V,0)+' m/s','neg')+svgTag(430,y-14,round(V+2*v,0)+' m/s','red')
  $('#afProp').innerHTML=g
  $('#afPropRead').textContent='Best possible thrust '+commas(T)+' N. The disk adds '+round(v,1)+' m/s to the air by the time it passes the blades and '+round(2*v,1)+' m/s in all. '+(V>0?'Ideal efficiency '+round(100*V/(V+v),0)+'%. A good real propeller reaches about 85 to 90% of the ideal thrust.':'At a standstill the efficiency is zero, because no useful distance is covered, yet the thrust is at its greatest.')+' Blade tips move at '+commas(tip)+' m/s, Mach '+round(M,2)+(M>.9?'. That is too fast. Shock waves at the tips would waste power and make a harsh noise.':'.')
 })

 bank('#afStroke',['Intake','Compression','Power','Exhaust'],i=>{
  $('#afStrokeRead').textContent=[
   'The intake valve is open and the piston moves down. The cylinder fills with air and fuel. Opening the throttle lets in more of both.',
   'Both valves are closed and the piston moves up, squeezing the mixture to about an eighth of its volume. Shortly before the top, two spark plugs fire.',
   'Both valves are still closed. The burning gas reaches over 2,000 °C and pushes the piston down. This is the only stroke that delivers work.',
   'The exhaust valve opens and the rising piston sweeps out the burned gas. Then the cycle repeats. Each cylinder fires once every two turns of the crankshaft.'][i]
 })

 sliders('#afJetVars',[['Air through the core (kg/s)',20,120,5,50],['Bypass ratio',0,12,.5,5],['Power given to the jet (MW)',5,60,1,20],['Flight speed (m/s)',0,280,5,230]],(core,bypass,MW,V)=>{
  const m=core*(1+bypass),out=Math.sqrt(V*V+2*MW*1e6/m),T=m*(out-V)
  $('#afJetRead').textContent='Total airflow '+commas(m)+' kg/s leaves at '+commas(out)+' m/s. Thrust '+commas(T/1000)+' kN. '+(V>0?'Propulsive efficiency '+round(200*V/(V+out),0)+'%. The rest is left behind as wind.':'Standing still, all the power goes into the wake.')+(out>700?' A real nozzle at this speed would be supersonic and very loud.':'')
 })

 // Performance of the Heron with a fixed-pitch propeller.
 const heronPower=(V,h)=>heron.power*Math.max(0,1.132*air(h).rho/1.225-.132)*.78*(1-Math.exp(-V/26))
 function climb(V,m,h,throttle=1){const rho=air(h).rho,d=drag(V,m,rho);return (heronPower(V,h)*throttle-(d.para+d.ind)*V)/(m*G)}
 function bestClimb(m,h){
  const stall=Math.sqrt(2*m*G/(air(h).rho*heron.S*heron.clmax));let top=[stall,-99]
  for(let v=stall;v<80;v+=.25){const r=climb(v,m,h);if(r>top[1])top=[v,r]}
  return top
 }
 sliders('#afPerfVars',[['Mass (kg)',800,1200,10,1100],['Altitude (m)',0,5000,100,0],['Throttle (%)',0,100,5,100]],(m,h,thr)=>{
  const rho=air(h).rho,stall=Math.sqrt(2*m*G/(rho*heron.S*heron.clmax)),xs=Array.from({length:130},(_,i)=>20+i*.5).filter(v=>v>=stall),need=v=>{const d=drag(v,m,rho);return (d.para+d.ind)*v/1000}
  let best=[stall,-99],fast=null
  for(const v of xs){const r=climb(v,m,h,thr/100);if(r>best[1])best=[v,r];if(r>=0)fast=v}
  plotChart('#afPerf',[['Needed',xs.map(v=>[v,need(v)]),'neg'],['Available',xs.map(v=>[v,heronPower(v,h)*thr/100000]),'red']],[20,80,0,160],'True airspeed (m/s)','Power (kW)',[[best[0],need(best[0]),'','ink']])
  $('#afPerfRead').textContent=fast?'Best climb '+round(best[1],1)+' m/s ('+commas(best[1]*196.85)+' feet per minute) at '+round(best[0],0)+' m/s. Top level speed about '+round(fast,0)+' m/s ('+round(fast*kt,0)+' knots). '+(best[1]<.51?'With under 0.5 m/s of climb left, this is the practical ceiling.':''):'Not enough power to stay level. The gentlest descent is '+round(-best[1],1)+' m/s at '+round(best[0],0)+' m/s.'
 })

 sliders('#afTurnVars',[['Speed (m/s)',20,85,.5,50],['Bank (°)',0,75,1,45],['Mass (kg)',800,1200,10,1100]],(V,bankDeg,m)=>{
  const n=1/Math.cos(bankDeg*rad),vs=Math.sqrt(2*m*G/(1.225*heron.S*heron.clmax)),R=bankDeg?V*V/(G*Math.tan(bankDeg*rad)):0,xs=Array.from({length:131},(_,i)=>i*.5+20)
  plotChart('#afTurn',[['Stall',[[0,0]].concat(Array.from({length:170},(_,i)=>[i*.5,(i*.5/vs)**2])).filter(p=>p[1]<=3.8),'neg'],['Design limit',[[vs*Math.sqrt(3.8),3.8],[84,3.8],[84,0]],'red']],[0,90,0,5],'Speed (m/s)','Load factor',[[V,Math.min(5,n),'You',n>3.8||n>(V/vs)**2?'red':'ink']])
  $('#afTurnRead').textContent='Load factor '+round(n,2)+'. The wings carry '+commas(n*m*G)+' N. Stall speed in this turn '+round(vs*Math.sqrt(n),1)+' m/s, against '+round(vs,1)+' level. '+(n>(V/vs)**2?'You are below it. The wing stalls and the turn cannot be held.':(bankDeg?'Radius '+commas(R)+' m, a full circle in '+commas(2*Math.PI*V/(G*Math.tan(bankDeg*rad)))+' seconds. ':'Straight flight. ')+(n>3.8?'The load is beyond the design limit of 3.8. The structure may be damaged.':'Inside the envelope.'))
 })

 // Stick-fixed longitudinal stability from a wing, a tail and a fuselage allowance.
 const slope=AR=>2*Math.PI*AR/(AR+2)
 function neutral(St,lt,S=heron.S,b=heron.b,ARt=3.6,body=.08){const AR=b*b/S,c=S/b,V=St*lt/(S*c);return .25+V*slope(ARt)/slope(AR)*(1-2*slope(AR)/(Math.PI*AR))-body}
 sliders('#afTrimVars',[['Center of gravity (% of chord from the front)',10,60,1,30],['Tail area (m²)',.5,6,.1,3.4],['Distance from wing to tail (m)',2,7,.1,4.6]],(cg,St,lt)=>{
  const np=neutral(St,lt),margin=np-cg/100,c=heron.S/heron.b
  const x0=70
  let g=''
  g+='<path d="M'+x0+' 150Q'+x0+' 118 '+(x0+110)+' 112L'+(x0+190+lt*55).toFixed(1)+' 134V152L'+(x0+110)+' 184Q'+x0+' 182 '+x0+' 150Z" fill="var(--soft)" stroke="var(--muted)" stroke-width="2"/>'
  const wx=x0+50,wl=150,tx=x0+130+lt*55,tl=20+St*8
  g+='<path d="M'+wx+' 108H'+(wx+wl)+'" stroke="var(--ink)" stroke-width="10" stroke-linecap="round"/><path d="M'+tx.toFixed(1)+' 134H'+(tx+tl).toFixed(1)+'" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/>'
  const gx=wx+wl*cg/100,nx=wx+wl*np
  g+='<circle cx="'+gx.toFixed(1)+'" cy="148" r="9" fill="var(--red)"/>'+svgSeg(nx,84,nx,196,'neg',3,'6 4')+svgTag(gx,226,'Center of gravity','red','middle')+svgTag(nx+8,80,'Neutral point','neg')
  $('#afTrim').innerHTML=g
  $('#afTrimRead').textContent='Neutral point at '+round(100*np,0)+'% of the chord. Static margin '+round(100*margin,0)+'%. '+(margin>.25?'Very stable and heavy to handle. The pilot must pull hard to flare, and the tail may run out of force.':margin>=.05?'Stable. After a gust lifts the nose, the airplane pushes it back down by itself.':margin>0?'Barely stable. A small error in loading would remove what is left.':margin===0?'Neutral. A disturbance is neither corrected nor increased.':'Unstable. A gust that lifts the nose makes the nose rise faster. Do not fly this.')
 })

 function phugoid(V0,kick,LD,seconds=150){
  let V=V0+kick,gam=0,x=0,h=0,t=0;const out=[[0,0]],dt=.05
  while(t<seconds){
   const q=(V/V0)**2,f=(v,a)=>[G*((1-(v/V0)**2)/LD-Math.sin(a)),G/v*((v/V0)**2-Math.cos(a)),v*Math.sin(a)]
   const a=f(V,gam),b=f(V+a[0]*dt/2,gam+a[1]*dt/2);V+=b[0]*dt;gam+=b[1]*dt;h+=b[2]*dt;t+=dt
   out.push([t,h])
  }
  return out
 }
 sliders('#afPhugVars',[['Trimmed speed (m/s)',30,240,5,50],['Extra speed at the start (m/s)',-8,8,1,5],['Lift-to-drag ratio',5,40,1,11]],(V0,kick,LD)=>{
  const path=phugoid(V0,kick,LD),big=Math.max(5,...path.map(p=>Math.abs(p[1])))*1.1
  plotChart('#afPhug',[['Height change',path,'red']],[0,150,-big,big],'Time (s)','Height above or below the start (m)')
  const T=Math.PI*Math.SQRT2*V0/G
  $('#afPhugRead').textContent='Predicted period π√2 × V/g = '+round(T,1)+' s. Predicted damping ratio '+round(1/(Math.SQRT2*LD),3)+'. The first swing reaches '+round(Math.max(...path.slice(0,Math.round(T*20)).map(p=>Math.abs(p[1]))),0)+' m. '+(LD>25?'A very clean airplane hardly damps this motion, because drag is what removes the energy.':'Each swing is smaller than the one before.')
 })

 sliders('#afMachVars',[['Airspeed (m/s)',20,700,5,235],['Altitude (m)',0,16000,250,10500]],(V,h)=>{
  const s=air(h),M=V/s.a,T0=s.T*(1+.2*M*M),cy=140
  let g=''
  const ahead=430,dt=26
  for(let i=1;i<=9;i++){const r=i*dt,x=ahead-i*dt*M;g+='<circle cx="'+x.toFixed(1)+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="var(--neg)" stroke-width="1.6"/>'}
  if(M>1.001){const mu=Math.asin(1/M),L=420;g+=svgSeg(ahead,cy,ahead-L*Math.cos(mu),cy-L*Math.sin(mu),'red',3)+svgSeg(ahead,cy,ahead-L*Math.cos(mu),cy+L*Math.sin(mu),'red',3)}
  g+='<path d="M'+(ahead+12)+' '+cy+'L'+(ahead-12)+' '+(cy-8)+'V'+(cy+8)+'Z" fill="var(--ink)"/>'
  $('#afMach').innerHTML=g
  const behind=M>1?(1+1.4/2.4*2*(M*M-1)):1
  $('#afMachRead').textContent='Mach '+round(M,2)+'. '+(M<.3?'The air changes density by less than 5% where it stops. Treating it as incompressible is fine.':M<.75?'Compression is noticeable. Pressures on the wing are about '+round(1/Math.sqrt(1-M*M),2)+' times the low-speed values.':M<1?'Air speeding over the wing may already pass Mach 1. Shock waves and extra drag begin about here.':M<1.2?'Shock waves surround the airplane. Drag is near its peak.':'Every sound wave is left behind inside a cone of half-angle '+round(Math.asin(1/M)/rad,0)+'°.')+' Air brought to rest at the nose reaches '+round(T0-273.15,0)+' °C, from '+round(s.T-273.15,0)+' °C outside.'+(M>1?' A shock straight across the flow multiplies the pressure by '+round(behind,1)+'.':'')
 })

 // Six invented glide points, made from CD0 = 0.038 and e = 0.74 with small errors added.
 const glides=[[32,1050],[38,1003],[44,1085],[50,1206],[58,1477],[66,1791]]
 sliders('#afFitVars',[['Zero-lift drag coefficient (thousandths)',26,48,.5,34],['Efficiency factor e',.5,1,.01,.75]],(cd,e)=>{
  const model={S:heron.S,cd0:cd/1000,k:1/(Math.PI*e*heron.AR)},total=v=>{const d=drag(v,1100,1.225,model);return d.para+d.ind}
  const miss=glides.map(([v,D])=>total(v)-D),rms=Math.sqrt(miss.reduce((a,b)=>a+b*b,0)/miss.length)
  plotChart('#afFit',[['Your polar',Array.from({length:84},(_,i)=>[28+i*.5,total(28+i*.5)]),'red']],[28,70,800,2200],'True airspeed (m/s)','Drag (N)',glides.map(([v,D])=>[v,D,'','ink']))
  $('#afFitRead').textContent='Typical miss '+round(rms,0)+' N. '+(rms<11?'This is as good as the measurements allow. Both unknowns are pinned down.':(Math.abs(miss[5])>25?'At the fastest point the curve is '+(miss[5]>0?'too high':'too low')+', which speaks mainly about zero-lift drag. ':'The fast end fits. ')+(Math.abs(miss[0])>25?'At the slowest point it is '+(miss[0]>0?'too high':'too low')+', which also depends on e.':'The slow end fits.'))
 })

 practice('#afPractice',[
  ['A glider weighs 3,000 N and has a lift-to-drag ratio of 30. How much drag does it have in a steady glide?','newtons',100,1,'In a shallow glide lift is almost equal to weight.','3,000 / 30 = 100.'],
  ['A wing of 10 m² flies at 40 m/s in air of density 1.225 kg/m³ with a lift coefficient of 0.5. What lift does it make?','newtons',4900,10,'Lift is ½ρV² × S × CL.','½ × 1.225 × 1,600 = 980 Pa. Times 10 × 0.5 gives 4,900.'],
  ['An airplane stalls at 25 m/s in level flight. At what speed does it stall in a level turn with 60° of bank?','m/s',35.36,.1,'At 60° the load factor is 2. Stall speed grows with its square root.','25 × √2 = 35.4.'],
  ['A wing has a span of 12 m and an area of 18 m². What is its aspect ratio?','(a pure number)',8,.01,'Divide the square of the span by the area.','144 / 18 = 8.'],
  ['A wing with aspect ratio 8 and span efficiency 0.8 flies at a lift coefficient of 1.0. What is its induced drag coefficient?','(a pure number)',.0497,.0006,'Use CL² / (π × e × AR).','1 / (π × 0.8 × 8) = 0.0497.'],
  ['The airspeed indicator shows 50 m/s where the density is 0.98 kg/m³. What is the true airspeed?','m/s',55.9,.2,'Multiply by √(1.225 / density).','√(1.225/0.98) = 1.118. Times 50 gives 55.9.'],
  ['A propeller gives 2,000 N of thrust at 40 m/s from 100 kW of shaft power. What is its efficiency?','percent',80,.2,'Useful power is thrust times speed.','2,000 × 40 = 80,000 W, and 80 / 100 = 80%.'],
  ['The neutral point is at 45% of the chord and the center of gravity at 33%. What is the static margin?','percent',12,.01,'Subtract.','45 − 33 = 12.'],
  ['An airplane of 10,000 N has 30 kW more power available than it needs. How fast does it climb?','m/s',3,.01,'Excess power lifts the weight.','30,000 / 10,000 = 3.'],
  ['At 11 km sound travels at 295 m/s. How fast is Mach 0.8?','m/s',236,.5,'Mach number is speed over the speed of sound.','0.8 × 295 = 236.']
 ])
})();
