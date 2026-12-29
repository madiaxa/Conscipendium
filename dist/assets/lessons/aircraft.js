'use strict';
;(function(){
 const G=9.80665,rad=Math.PI/180,kt=1.94384
 const slope=AR=>2*Math.PI*AR/(AR+2)
 const density=(h,warm=0)=>{const T=288.15-.0065*h;return 101325*(T/288.15)**5.25588/(287.053*(T+warm))}
 // The Wren, the invented two-seat homebuilt designed on this page.
 const wren={mass:600,S:10,b:8.4,cd0:.032,e:.78,clmax:1.45,clflap:1.9,power:73500}

 // Gross mass from payload, range and light-airplane empty fractions.
 function sizing(payload,km,LD,bsfc){
  const eta=.8,reserve=45*60*50,range=km*1000+reserve,burn=1-Math.exp(-range*G*bsfc/3.6e9/(eta*LD))
  let m=800
  for(let i=0;i<200;i++){const empty=1.45*m**-.125*m;m=.5*m+.5*(payload+empty+m*burn*1.05)}
  return {m,burn:burn*1.05,empty:1.45*m**-.125}
 }
 sliders('#abMissionVars',[['People and bags (kg)',80,400,5,190],['Range (km)',200,2500,50,800],['Lift-to-drag ratio in cruise',6,25,.5,11],['Fuel burned (grams per kWh)',220,400,5,300]],(p,km,LD,b)=>{
  const s=sizing(p,km,LD,b),ok=1-s.burn-s.empty>.02&&s.m<20000,m=s.m
  if(!ok){$('#abMission').innerHTML='';$('#abMissionRead').textContent='No airplane closes this loop. Fuel and structure together need more than the whole airplane weighs. Shorten the trip or improve the shape.';return}
  const parts=[['People and bags',p,'red'],['Fuel',m*s.burn,'neg'],['Empty airplane',m*s.empty,'muted']]
  let x=20,g=''
  parts.forEach(([name,kg,c],i)=>{const w=580*kg/m;g+='<rect x="'+x.toFixed(1)+'" y="30" width="'+w.toFixed(1)+'" height="54" fill="var(--'+c+')" stroke="var(--paper)" stroke-width="2"/><rect x="'+[20,260,400][i]+'" y="104" width="16" height="16" fill="var(--'+c+')"/>'+svgTag([44,284,424][i],118,name);x+=w})
  $('#abMission').innerHTML=g
  $('#abMissionRead').textContent='Takeoff mass '+commas(m)+' kg: '+commas(p)+' kg of people and bags, '+commas(m*s.burn)+' kg of fuel and '+commas(m*s.empty)+' kg of airplane. '+(p/m<.2?'Less than a fifth of what leaves the ground is payload.':'About '+round(100*p/m,0)+'% of what leaves the ground is payload.')+' One more kilogram of payload adds about '+round((sizing(p+1,km,LD,b).m-m),1)+' kg at takeoff.'
 })

 // Required power loading (W/N) against wing loading (Pa).
 function need(ws,{Vc,roc,run,rho=1.225}){
  const cd0=wren.cd0,k=1/(Math.PI*wren.e*wren.b**2/wren.S)
  const q=.5*rho*Vc*Vc,cruise=Vc*(q*cd0/ws+k*ws/q)/.8/.75
  const Vy=Math.max(Math.sqrt(2*ws/rho*Math.sqrt(k/(3*cd0))),1.2*Math.sqrt(2*ws/(rho*wren.clmax))),qy=.5*rho*Vy*Vy,up=(roc+Vy*(qy*cd0/ws+k*ws/qy))/.65
  const Vt=1.1*Math.sqrt(2*ws/(rho*1.6)),take=(Vt*Vt/(2*G*run)+.06)*.75*Vt/.55
  return {cruise,up,take}
 }
 sliders('#abConsVars',[['Stall speed allowed, flaps down (m/s)',16,31,.5,23],['Cruise speed (m/s)',40,80,1,58],['Climb rate (m/s)',2,10,.5,5],['Ground run (m)',80,400,10,180]],(vs,Vc,roc,run)=>{
  const limit=.6125*vs*vs*wren.clflap,xs=Array.from({length:81},(_,i)=>200+i*10),o={Vc,roc,run},curve=k=>xs.map(w=>[w,need(w,o)[k]])
  const at=w=>Math.max(...Object.values(need(w,o)));let best=[200,at(200)]
  for(const w of xs)if(w<=limit&&at(w)<best[1])best=[w,at(w)]
  plotChart('#abCons',[['Takeoff',curve('take'),'red'],['Climb',curve('up'),'neg'],['Cruise',curve('cruise'),'ink'],['Stall',[[limit,0],[limit,29.9]],'muted']],[200,1000,0,30],'Wing loading (Pa)','Engine power for each newton of weight (W/N)',[[best[0],Math.min(29,best[1]),'Best corner','red']])
  const which=Object.entries(need(best[0],o)).sort((a,b)=>b[1]-a[1])[0][0],W=600*G
  $('#abConsRead').textContent=limit<200?'So low a stall speed needs a wing loading under 200 Pa, off the chart to the left.':'Stay to the left of the stall line and above every curve. The least engine sits at '+commas(best[0])+' Pa and '+round(best[1],1)+' W/N. For 600 kg that is a wing of '+round(W/best[0],1)+' m² and an engine of '+round(W*best[1]/1000,0)+' kW. '+({take:'The takeoff',up:'The climb',cruise:'The cruise'})[which]+' sets the engine.'
 })

 // Plan view, tail volumes and balance.
 function balance(S,b,St,lt,Sv,cg){
  const c=S/b,AR=b*b/S,VH=St*lt/(S*c),VV=Sv*lt/(S*b),np=.25+VH*slope(4)/slope(AR)*(1-2*slope(AR)/(Math.PI*AR))-.07
  return {c,AR,VH,VV,np,margin:np-cg/100}
 }
 sliders('#abLayVars',[['Wing area (m²)',6,16,.5,10],['Span (m)',6,14,.2,8.4],['Horizontal tail area (m²)',.6,4,.1,1.9],['Fin area (m²)',.3,2.5,.1,.9],['Wing to tail distance (m)',2,6,.1,3.7],['Center of gravity (% of chord)',10,50,1,27]],(S,b,St,Sv,lt,cg)=>{
  const r=balance(S,b,St,lt,Sv,cg),k=38,X=y=>310+k*y,top=70,half=b/2,ct=Math.sqrt(St/4),bt=4*ct
  const rect=(x,y,w,h,fill)=>'<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="3" fill="var(--'+fill+')" stroke="var(--ink)" stroke-width="2"/>'
  const wingY=top+k*.25*r.c,ty=wingY+k*lt
  let g='<path d="M310 '+(top-58)+'C338 '+(top-50)+' 340 '+(top+30)+' 330 '+(top+90)+'L316 '+(ty+k*ct*.8).toFixed(1)+'H304L290 '+(top+90)+'C280 '+(top+30)+' 282 '+(top-50)+' 310 '+(top-58)+'Z" fill="var(--soft)" stroke="var(--muted)" stroke-width="2"/>'
  g+=rect(X(-half),top,k*b,k*r.c,'paper')+rect(X(-bt/2),ty-k*ct*.25,k*bt,k*ct,'paper')
  g+='<circle cx="310" cy="'+(top+k*r.c*cg/100).toFixed(1)+'" r="6" fill="var(--red)"/>'+svgSeg(280,top+k*r.c*r.np,340,top+k*r.c*r.np,'neg',3,'6 4')
  $('#abLay').innerHTML=g+svgTag(12,300,'Dot: center of gravity','red')+svgTag(12,326,'Dashed: neutral point','neg')
  $('#abLayRead').textContent='Aspect ratio '+round(r.AR,1)+', chord '+round(r.c,2)+' m. Tail volume '+round(r.VH,2)+' (light airplanes use about 0.45 to 0.7) and fin volume '+round(r.VV,3)+' (about 0.03 to 0.05). Neutral point at '+round(100*r.np,0)+'%, static margin '+round(100*r.margin,0)+'%. '+(r.margin<.05?'Too little. Move weight forward, enlarge the tail or put it farther back.':r.margin>.25?'More than you need. A smaller tail would save drag and weight.':'A sound place to begin.')+(r.VV<.028?' The fin looks small.':'')
 })

 const pieces=[['Wing',20.4,.0055],['Fuselage',13,.0055],['Tail and fin',5.7,.006],['Canopy',0,0,.012],['Wheels and legs, bare',0,0,.105],['Engine cooling air',0,0,.022],['Gaps, joints and antennas',0,0,.03]]
 const choices=[['Cover the wheels',-.06],['Retract the wheels',-.1],['Seal the gaps',-.015],['Polish to a laminar wing',-.045],['Add a bracing strut each side',.05]]
 let picked=new Set()
 function buildup(){
  const base=pieces.reduce((s,[,A,cf,f=0])=>s+A*cf+f,0),f=[...picked].reduce((s,i)=>s+choices[i][1],base),cd0=f/wren.S,AR=wren.b**2/wren.S,k=1/(Math.PI*wren.e*AR)
  let V=30;const P=.75*wren.power*.8;while(.6125*V*V*wren.S*cd0*V+k*(600*G)**2/(.6125*V*V*wren.S)*V<P)V+=.05
  return {f,cd0,V,LD:1/(2*Math.sqrt(k*cd0))}
 }
 function showBuild(){
  const r=buildup()
  $('#abBuildTable').innerHTML='<table><thead><tr><th>Part</th><th>Drag area (m²)</th></tr></thead><tbody>'+pieces.map(([n,A,cf,f=0])=>'<tr><td>'+n+'</td><td>'+round(A*cf+f,3)+'</td></tr>').join('')+[...picked].map(i=>'<tr><td>'+choices[i][0]+'</td><td>'+(choices[i][1]>0?'+':'')+round(choices[i][1],3)+'</td></tr>').join('')+'</tbody></table>'
  $('#abBuildRead').textContent='Total drag area '+round(r.f,3)+' m², so the zero-lift drag coefficient is '+round(r.cd0,4)+'. Best lift-to-drag ratio '+round(r.LD,1)+'. At 75% power near sea level the Wren reaches '+round(r.V,0)+' m/s ('+round(r.V*kt,0)+' knots).'
 }
 $('#abBuildPick').innerHTML=choices.map((c,i)=>'<button type="button" class="secondary" id="abBuild'+i+'" aria-pressed="false">'+c[0]+'</button>').join('')
 choices.forEach((c,i)=>{$('#abBuild'+i).onclick=()=>{
  if(picked.has(i))picked.delete(i);else{picked.add(i);if(i===0)picked.delete(1);if(i===1)picked.delete(0)}
  choices.forEach((_,j)=>$('#abBuild'+j).setAttribute('aria-pressed',String(picked.has(j))));showBuild()
 }})
 showBuild()

 // Gust loads by the usual alleviation formula.
 function gust(m,V,U,S=wren.S,b=wren.b){
  const ws=m*G/S,c=S/b,a=slope(b*b/S),mu=2*ws/(1.225*c*a*G),K=.88*mu/(5.3+mu)
  return {K,dn:1.225*K*U*V*a/(2*ws)}
 }
 sliders('#abGustVars',[['Mass (kg)',400,650,10,600],['Speed (m/s)',25,85,1,58],['Upward gust (m/s)',0,20,.5,15]],(m,V,U)=>{
  const vs=Math.sqrt(2*m*G/(1.225*wren.S*wren.clmax)),g=gust(m,V,U),n=1+g.dn,stalls=(V/vs)**2,got=Math.min(n,stalls)
  const line=Array.from({length:91},(_,i)=>[i,1+gust(m,i,U).dn])
  plotChart('#abGust',[['Stall',Array.from({length:91},(_,i)=>[i,(i/vs)**2]).filter(p=>p[1]<=3.8),'neg'],['Limit',[[vs*1.949,3.8],[90,3.8]],'red'],['Gust',line,'muted']],[0,90,0,6],'Speed (m/s)','Load factor',[[V,got,'Wren',got>3.8?'red':'ink']])
  $('#abGustRead').textContent='The gust adds '+round(g.dn,2)+' to the load factor. The alleviation factor is '+round(g.K,2)+', because the airplane starts to rise before it feels the whole gust. '+(n>stalls?'The wing stalls at '+round(stalls,1)+' before it can feel the full '+round(n,1)+'.':'Peak load factor '+round(n,1)+'.')+(got>3.8?' That is over the limit of 3.8. Slow down in rough air.':' The structure is within its limit.')
 })

 const stock=[['aluminum 2024-T3',290,2780,'its yield strength'],['aluminum 6061-T6',240,2700,'its yield strength'],['Sitka spruce',35,430,'a working value for compression along the grain'],['carbon fiber rods in resin',600,1600,'a cautious design value for compression']]
 let metal=0,sparVals=[]
 function moments(m,n,b){
  // Elliptical lift on the half span. The wing’s own weight relieves about an eighth of it.
  const N=n*m*G/2*.88,half=b/2,steps=60,out=[]
  let M=0,V=0
  const w=y=>4*N/(Math.PI*half)*Math.sqrt(Math.max(0,1-(y/half)**2))
  out.push([half,0,0])
  for(let i=steps;i>0;i--){const y=half*(i-.5)/steps,d=half/steps,dV=w(y)*d;M+=V*d+dV*d/2;V+=dV;out.push([half*(i-1)/steps,M,V])}
  return out.reverse()
 }
 function drawSpar(n,b,depth,width,thick){
  sparVals=[n,b,depth,width,thick]
  const [name,yieldMPa,rho,note]=stock[metal],list=moments(600,n,b),M=list[0][1],arm=(depth-thick)/1000,F=M/arm,area=width*thick*1e-6,stress=F/area/1e6,margin=yieldMPa/stress-1,mass=2*area*b*rho*.62
  plotChart('#abSpar',[['Bending moment',list.map(p=>[p[0],p[1]/1000]),'red']],[0,b/2,0,Math.max(1,M/1000*1.1)],'Distance from the center of the airplane (m)','Bending moment (kN·m)')
  $('#abSparRead').textContent='At the root the moment is '+round(M/1000,1)+' kN·m. The two caps, '+round(arm*1000,0)+' mm apart, each carry '+round(F/1000,0)+' kN. That is '+round(stress,0)+' MPa in '+name+', against '+yieldMPa+' MPa, '+note+'. '+(margin>=0?'Margin '+round(100*margin,0)+'%.':'It fails. The caps need '+round(stress/yieldMPa,1)+' times the area, or the spar more depth.')+' Tapered caps for both wings would weigh about '+round(mass,1)+' kg.'
 }
 sliders('#abSparVars',[['Load factor to carry',1,9,.1,3.8],['Span (m)',6,14,.2,8.4],['Spar depth at the root (mm)',60,260,5,170],['Cap width (mm)',15,80,1,38],['Cap thickness (mm)',3,40,1,6]],drawSpar)
 bank('#abSparStock',stock.map(s=>s[0][0].toUpperCase()+s[0].slice(1)),i=>{metal=i;drawSpar(...sparVals)})

 // Static divergence of a typical section with span-averaged stiffness.
 sliders('#abFlutVars',[['Torsional stiffness (N·m² in thousands)',2,80,1,18],['Twist axis (% of chord from the front)',25,60,1,40],['Half span (m)',3,7,.1,4.2],['Chord (m)',.6,2,.05,1.2]],(GJ,axis,half,c)=>{
  const e=(axis/100-.25)*c,a=5.0
  if(e<=0){$('#abFlutRead').textContent='The lift acts exactly on the twist axis. More lift does not twist the wing, so it cannot diverge at any speed. Flutter is still possible.';return}
  const q=Math.PI**2*GJ*1000/(4*half*half*c*e*a),V=Math.sqrt(2*q/1.225),dive=80
  $('#abFlutRead').textContent='Divergence at a dynamic pressure of '+commas(q)+' Pa, or '+round(V,0)+' m/s at sea level. At the Wren’s dive speed of '+dive+' m/s the air makes every twist '+(V>dive?round(1/(1-(dive/V)**2),2)+' times as large as it would be on a rigid wing.':'grow without limit.')+' '+(V>1.2*dive?'More than 20% above the dive speed.':'Too close. Stiffen the skin, or move the twist axis forward.')
 })

 // Static test. The bags replace the lift, less the wing’s inertia in flight and its weight on the stand.
 sliders('#abLoadVars',[['Load factor for the test',1,5.7,.1,3.8],['Mass of one bag (kg)',5,25,1,10]],(n,bag)=>{
  const half=wren.b/2,wing=45,edges=[.5,1.24,1.98,2.72,3.46,4.2],area=y=>{const u=Math.min(1,y/half);return (u*Math.sqrt(1-u*u)+Math.asin(u))*2/Math.PI}
  const net=n*300-n*wing-wing
  let sum=0
  $('#abLoadTable').innerHTML='<table><thead><tr><th>From the center (m)</th><th>Share of the half-wing</th><th>Load (kg)</th><th>Bags</th></tr></thead><tbody>'+[0,...edges].slice(1).map((y1,i)=>{const y0=i?edges[i-1]:0,s=area(y1)-area(y0),kg=s*net,b=Math.round(kg/bag);sum+=b;return '<tr><td>'+round(y0,2)+' to '+round(y1,2)+'</td><td>'+round(100*s,1)+'%</td><td>'+commas(kg)+'</td><td>'+b+'</td></tr>'}).join('')+'</tbody></table>'
  $('#abLoadRead').textContent='The airplane lies upside down, so the weight of the wing itself already helps. Each half carries '+commas(net)+' kg of bags, '+sum+' of them. '+(n>3.8?'This is above the limit load. Permanent bends are allowed. The structure must hold for three seconds.':'Up to the limit load of 3.8, nothing may stay bent after the bags come off.')
 })

 // A chuck glider scaled from its span.
 sliders('#abGliderVars',[['Span (mm)',200,900,10,400],['Balance point (% of chord)',20,60,1,38],['Mass ready to fly (g)',5,160,1,18]],(b,cg,m)=>{
  const c=b/6,S=b*c,lt=2.9*c,St=.2*S,bt=Math.sqrt(St*4),ct=bt/4,Sv=.09*S,cv=Math.sqrt(Sv/1.3),hv=1.3*cv,body=5.4*c
  const VH=St*lt/(S*c),np=.25+VH*slope(4)/slope(6)*.5,V=Math.sqrt(2*m/1000*G/(1.225*S*1e-6*.65)),k=560/Math.max(b,body*1.02)*.62
  const cx=230,top=52,X=x=>cx+x*k,Y=y=>top+y*k,rect=(x,y,w,h)=>'<rect x="'+X(x).toFixed(1)+'" y="'+Y(y).toFixed(1)+'" width="'+(w*k).toFixed(1)+'" height="'+(h*k).toFixed(1)+'" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>'
  let g=rect(-3,-1.2*c,6,body)+rect(-b/2,0,b,c)+rect(-bt/2,lt+.25*c-.25*ct,bt,ct)
  g+='<circle cx="'+cx+'" cy="'+Y(c*cg/100).toFixed(1)+'" r="6" fill="var(--red)"/>'
  const fx=470,fy=Y(lt+.25*c)
  g+='<path d="M'+fx+' '+fy.toFixed(1)+'h'+(cv*k).toFixed(1)+'v'+(-hv*k).toFixed(1)+'h'+(-cv*k*.55).toFixed(1)+'Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>'
  g+=svgTag(cx+b*k/2+10,Y(c*.7),'Wing')+svgTag(cx+bt*k/2+10,fy+6,'Tail')+svgTag(fx,fy+26,'Fin, side view')+svgTag(cx+12,Y(c*cg/100)+6,'Balance here','red')
  $('#abGlider').innerHTML=g
  $('#abGliderRead').textContent='Wing '+commas(b)+' × '+commas(c)+' mm. Body stick '+commas(body)+' mm long, with '+commas(1.2*c)+' mm ahead of the wing. Tail '+commas(bt)+' × '+commas(ct)+' mm, its quarter-chord line '+commas(lt)+' mm behind the wing’s. Fin '+commas(hv)+' mm high and '+commas(cv)+' mm wide at the base. Neutral point at '+round(100*np,0)+'% of the chord, static margin '+round(100*np-cg,0)+'%. Expected glide speed '+round(V,1)+' m/s. '+(np-cg/100<.03?'It will rear up and stumble. Add clay to the nose.':np-cg/100>.32?'It will be steady but will need a lot of up tail.':'Good for a first throw.')
 })

 // Loading the Heron. Arms in meters behind the firewall.
 const seats=[['Empty airplane',745,1.0],['Front seats',0,.94],['Rear seats',0,1.85],['Baggage',0,2.41],['Fuel',0,1.22]]
 sliders('#abLoadingVars',[['Pilot and front passenger (kg)',50,230,5,155],['Rear passengers (kg)',0,230,5,70],['Baggage (kg)',0,55,1,20],['Fuel (liters)',0,200,5,140]],(front,rear,bags,fuel)=>{
  const kg=[745,front,rear,bags,fuel*.72],m=kg.reduce((a,b)=>a+b),M=kg.reduce((s,v,i)=>s+v*seats[i][2],0),cg=M/m,dry=(M-kg[4]*1.22)/(m-kg[4]),fwd=w=>w<885?.89:.89+(w-885)*(1.0-.89)/(1100-885),aft=1.2
  const ok=(w,x)=>w<=1100&&x>=fwd(w)&&x<=aft
  plotChart('#abLoading',[['Allowed',[[.89,700],[.89,885],[1.0,1100],[1.2,1100],[1.2,700]],'neg'],['Burning fuel',[[cg,m],[dry,m-kg[4]]],'red']],[.8,1.3,700,1250],'Center of gravity (m behind the firewall)','Mass (kg)',[[cg,m,'Takeoff',ok(m,cg)?'ink':'red']])
  $('#abLoadingRead').textContent='Total '+commas(m)+' kg, balancing '+round(cg,3)+' m behind the firewall. With empty tanks it would be '+round(dry,3)+' m. '+(m>1100?'Overweight by '+commas(m-1100)+' kg.':!ok(m,cg)?(cg>aft?'The balance is too far aft. Move weight forward. Leaving fuel behind will not help.':'The balance is too far forward.'):!ok(m-kg[4],dry)?'Legal at takeoff, but it leaves the envelope as fuel burns.':'Inside the envelope for the whole flight.')
 })

 // Six flight instruments. Each case is a state the reader names.
 const states=[
  {a:'Level cruise',ias:105,pitch:1,bank:0,alt:4500,hdg:90,vsi:0,ball:0,why:'Speed, height and heading are steady, and the horizon is level.'},
  {a:'Climbing left turn',ias:78,pitch:9,bank:-20,alt:2300,hdg:310,vsi:650,ball:0,why:'The nose is above the horizon, the vertical speed is up and the horizon is tilted for a left bank. The ball is centered.'},
  {a:'Steepening spiral dive',ias:142,pitch:-11,bank:48,alt:3100,hdg:200,vsi:-1900,ball:0,why:'Speed is rising and height is falling in a steep bank. Pulling back now would tighten the turn. Reduce power, level the wings, then ease out of the dive.'},
  {a:'Close to a stall',ias:51,pitch:15,bank:0,alt:3000,hdg:10,vsi:-250,ball:.8,why:'The nose is high, the speed very low and the airplane is sinking. The ball is off to the right as well, so a stall now could become a spin. Lower the nose and center the ball.'},
  {a:'Blocked airspeed tube',ias:0,pitch:1,bank:0,alt:5500,hdg:270,vsi:0,ball:0,why:'Five instruments describe steady flight and one says zero. Believe the group. Switch on the tube’s heater and fly the pitch and power you know.'}
 ]
 let panelNo=0
 function dial(x,y,title,value,angle){
  const r=52,a=(angle-90)*rad
  return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'+svgSeg(x,y,x+42*Math.cos(a),y+42*Math.sin(a),'red',4)+'<circle cx="'+x+'" cy="'+y+'" r="5" fill="var(--ink)"/>'+svgTag(x,y+32,value,'ink','middle')+svgTag(x,y+76,title,'muted','middle')
 }
 function drawPanel(){
  const s=states[panelNo],hx=310,hy=66,r=52,off=s.pitch*2,t=-s.bank*rad
  const p=[hx-off*Math.sin(t)*-1,hy+off*Math.cos(t)],d=Math.sqrt(Math.max(0,r*r-off*off)),x1=p[0]-d*Math.cos(t),y1=p[1]-d*Math.sin(t),x2=p[0]+d*Math.cos(t),y2=p[1]+d*Math.sin(t)
  let g=dial(110,66,'Airspeed (kt)',s.ias,s.ias*1.9)
  g+='<circle cx="'+hx+'" cy="'+hy+'" r="'+r+'" fill="var(--tint)"/><path d="M'+x1.toFixed(1)+' '+y1.toFixed(1)+'A'+r+' '+r+' 0 '+(off>0?0:1)+' 0 '+x2.toFixed(1)+' '+y2.toFixed(1)+'Z" fill="var(--muted)"/><circle cx="'+hx+'" cy="'+hy+'" r="'+r+'" fill="none" stroke="var(--ink)" stroke-width="2.5"/>'+svgSeg(hx-26,hy,hx-9,hy,'red',5)+svgSeg(hx+9,hy,hx+26,hy,'red',5)+svgTag(hx,hy+76,'Horizon','muted','middle')
  g+=dial(510,66,'Altitude (ft)',commas(s.alt),s.alt%1000*.36)
  g+='<circle cx="110" cy="226" r="52" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'+svgSeg(110-34*Math.cos(s.bank*.5*rad),216-34*Math.sin(s.bank*.5*rad),110+34*Math.cos(s.bank*.5*rad),216+34*Math.sin(s.bank*.5*rad),'red',5)+'<path d="M82 246Q110 256 138 246" fill="none" stroke="var(--ink)" stroke-width="13" stroke-linecap="round"/><circle cx="'+(110+22*s.ball).toFixed(1)+'" cy="'+(251-3*Math.abs(s.ball)).toFixed(1)+'" r="5.5" fill="var(--paper)"/>'+svgTag(110,302,'Turn and ball','muted','middle')
  g+=dial(310,226,'Heading (°)',String(s.hdg).padStart(3,'0'),s.hdg)+dial(510,226,'Climb (ft/min)',commas(s.vsi),270+s.vsi*.08)
  $('#abPanel').innerHTML=g
  bank('#abPanelPick',states.map(q=>q.a),i=>{$('#abPanelRead').textContent=i===panelNo?'Yes. '+s.why:'Not this one. Compare what each dial would show in “'+states[i].a.toLowerCase()+'” with what you see.'},-1)
  $('#abPanelRead').textContent='Read all six before you choose.'
 }
 $('#abPanelNext').onclick=()=>{panelNo=(panelNo+1)%states.length;drawPanel()}
 panelNo=1;drawPanel()

 // Runway and wind.
 sliders('#abCrossVars',[['Runway number',1,36,1,27],['Wind from (°)',0,350,10,310],['Wind speed (knots)',0,40,1,16]],(rw,from,w)=>{
  const a=(from-rw*10)*rad,head=w*Math.cos(a),cross=w*Math.sin(a),name=String(rw).padStart(2,'0'),t=rw*10*rad,c=[310,150]
  const dx=Math.sin(t),dy=-Math.cos(t)
  let g='<path d="M'+(c[0]-120*dx).toFixed(1)+' '+(c[1]-120*dy).toFixed(1)+'L'+(c[0]+120*dx).toFixed(1)+' '+(c[1]+120*dy).toFixed(1)+'" stroke="var(--muted)" stroke-width="26"/>'+svgSeg(c[0]-110*dx,c[1]-110*dy,c[0]+110*dx,c[1]+110*dy,'paper',2.5,'14 10')
  const f=from*rad,len=30+w*2
  if(w)g+=svgArrow(c[0]+(30+len)*Math.sin(f),c[1]-(30+len)*Math.cos(f),c[0]+30*Math.sin(f),c[1]-30*Math.cos(f),'red',5)
  g+=svgArrow(c[0]-150*dx,c[1]-150*dy*.98,c[0]-126*dx,c[1]-126*dy,'neg',5)+svgTag(12,24,'North is up','muted')+svgTag(608,24,'Red: wind. Blue: landing','muted','end')
  $('#abCross').innerHTML=g
  $('#abCrossRead').textContent='Runway '+name+': '+(head>=0?'headwind ':'tailwind ')+round(Math.abs(head),0)+' knots, crosswind '+round(Math.abs(cross),0)+' knots from the '+(Math.abs(cross)<.5?'side, almost nothing':cross>0?'right':'left')+'. '+(head<-.5?'Use the other end of the same runway, number '+String((rw+17)%36+1).padStart(2,'0')+'.':Math.abs(cross)>15?'That is more than the 15 knots shown in many trainers’ handbooks. Choose another runway or another airport.':'Hold the wing down on the '+(cross>=0?'right':'left')+' and keep straight with the pedals.')
 })

 // Wind triangle.
 sliders('#abTriVars',[['Course over the ground (°)',0,355,5,60],['True airspeed (knots)',60,180,5,110],['Wind from (°)',0,350,10,330],['Wind speed (knots)',0,50,1,25]],(course,tas,from,w)=>{
  const d=(from-course)*rad,s=w*Math.sin(d)/tas,wca=Math.asin(Math.max(-1,Math.min(1,s)))/rad,gs=tas*Math.cos(wca*rad)-w*Math.cos(d),hdg=(course+wca+360)%360,k=1.15,o=[310,170]
  const P=(ang,len)=>[len*Math.sin(ang*rad)*k,-len*Math.cos(ang*rad)*k],air=P(hdg,tas),ground=P(course,gs),mid=[ground[0]/2,ground[1]/2],q=[o[0]-mid[0],o[1]-mid[1]]
  $('#abTri').innerHTML=svgArrow(q[0],q[1],q[0]+air[0],q[1]+air[1],'neg',4)+svgArrow(q[0]+air[0],q[1]+air[1],q[0]+ground[0],q[1]+ground[1],'red',4)+svgArrow(q[0],q[1],q[0]+ground[0],q[1]+ground[1],'ink',4)+svgTag(12,24,'Blue: through the air','neg')+svgTag(12,48,'Red: wind','red')+svgTag(12,72,'Black: over the ground')
  $('#abTriRead').textContent='Point the nose at '+commas(hdg)%360+'°, '+round(Math.abs(wca),0)+'° '+(Math.abs(wca)<.5?'off the course, practically straight along it':wca>0?'to the right of the course':'to the left of the course')+'. Ground speed '+round(gs,0)+' knots. A leg of 100 nautical miles takes '+round(6000/gs,0)+' minutes, against '+round(6000/tas,0)+' in still air.'
 })

 // Heron takeoff, scaled from a standard sea-level ground run.
 function takeoff(m,h,warm,wind,surface,slopePct){
  const rho=density(h,warm),sig=rho/1.225,Vs=Math.sqrt(2*m*G/(rho*16.2*1.7)),V=1.1*Vs,vw=V-wind/kt
  const P=134000*(1.132*sig-.132),T=v=>Math.min(3000*sig**.67,P*.78*(1-Math.exp(-Math.max(v,1)/26))/Math.max(v,1))
  let s=0,v=Math.max(0,wind/kt)
  const dt=.05;let t=0
  while(v<V&&t<200){const q=.5*rho*v*v,L=q*16.2*.5,D=q*16.2*.05,F=T(v)-D-surface*Math.max(0,m*G-L)-m*G*slopePct/100;if(F<50)return null;v+=F/m*dt;s+=(v-wind/kt)*dt;t+=dt}
  const Vc=1.3*Vs,q=.5*rho*Vc*Vc,D=q*16.2*(.045+.0568*(m*G/(q*16.2))**2),grad=(T(Vc)-D)/(m*G)
  if(grad<.01)return null
  return {run:s,over:s+15/grad*(1-wind/kt/Vc)+.6*V,grad}
 }
 sliders('#abTakeVars',[['Takeoff mass (kg)',850,1100,10,1100],['Field elevation (m)',0,2500,50,0],['Warmer than standard (°C)',-20,30,1,0],['Headwind (knots, negative for tailwind)',-10,20,1,0],['Surface · 1 paved, 2 short grass, 3 wet long grass',1,3,1,1],['Uphill slope (%)',-3,3,.5,0]],(m,h,w,wind,surf,sl)=>{
  const r=takeoff(m,h,w,wind,[.03,.06,.11][surf-1],sl)
  $('#abTakeRead').textContent=r?'Ground run about '+commas(r.run)+' m. To clear a 15 m tree, about '+commas(r.over)+' m. With half as much again in hand, look for '+commas(1.5*r.over)+' m.'+(r.grad<.04?' The climb slope is only '+round(100*r.grad,1)+'%. Rising ground could outclimb you.':''):'This airplane would not leave the ground and climb. Wait for cooler air or take weight out.'
 })

 // Approach simulator. A point-mass Heron on final, seen from the side.
 let sim,frame,last
 const field={start:2600}
 function resetSim(){sim={x:-field.start,h:155,V:34,gam:-3.4*rad,pitch:.5,power:28,flaps:true,t:0,over:false};stopSim();$('#abAppPitch').value='0.5';$('#abAppPower').value='28';$('#abAppPitchValue').textContent='0.5°';$('#abAppPowerValue').textContent='28%';drawSim();$('#abAppRead').textContent='Aim to cross the start of the runway at about 33 m/s and 15 m up. Then close the power and raise the nose gently.'}
 function stepSim(s,dt){
  const S=16.2,m=1050,q=.6125*s.V*s.V,a=Math.min(20,Math.max(-8,s.pitch-s.gam/rad)),near=Math.max(.5,Math.min(1,.5+s.h/22))
  const lin=.45+.087*(a+1),cl=a<15?Math.min(1.9,lin):Math.max(.9,1.9-.16*(a-15)),cd=.06+.0568*cl*cl*near+(a>15?.02*(a-15):0),P=134000*s.power/100*.78*(1-Math.exp(-s.V/26))
  const L=q*S*cl,D=q*S*cd,T=P/Math.max(8,s.V)
  s.V+=((T-D)/m-G*Math.sin(s.gam))*dt;s.gam+=(L/(m*s.V)-G*Math.cos(s.gam)/s.V)*dt
  s.x+=s.V*Math.cos(s.gam)*dt;s.h+=s.V*Math.sin(s.gam)*dt;s.t+=dt;s.a=a
  if(s.h<=0){s.h=0;s.over=true;s.sink=-s.V*Math.sin(s.gam)}
  return s
 }
 function verdict(s){
  if(s.x<0)return 'Touchdown '+commas(-s.x)+' m short of the runway. '+(s.V<30?'You were slow. Below about 37 m/s raising the nose only adds drag. Add power early.':'Add power sooner when the path sinks below the line.')
  if(s.x>700)return 'You touched down '+commas(s.x)+' m along an 800 m runway. There is no room left to stop. The right decision was to add full power and go around.'
  if(s.sink>3)return 'A hard landing at '+round(s.sink,1)+' m/s. Something is bent. Begin raising the nose a little earlier and finish it slowly.'
  if(s.V>34)return 'Down at '+round(s.V,0)+' m/s. That is fast, and the airplane would skip back into the air. Close the power sooner and hold it off longer.'
  return 'Down '+commas(s.x)+' m along the runway at '+round(s.V,0)+' m/s with a sink rate of '+round(s.sink,1)+' m/s. '+(s.sink<1.2?'That is a good landing.':'Firm, and safe.')
 }
 function drawSim(){
  const s=sim,X=x=>40+560*(x+field.start)/(field.start+900),Y=h=>250-Math.min(200,h)*1.05
  let g='<path d="M'+X(-field.start)+' 250H600" stroke="var(--muted)" stroke-width="2"/><path d="M'+X(0).toFixed(1)+' 253H'+X(800).toFixed(1)+'" stroke="var(--ink)" stroke-width="7"/>'
  g+=svgSeg(X(-field.start),Y(155),X(150),Y(0),'line',3,'8 6')
  g+='<g transform="translate('+X(s.x).toFixed(1)+' '+(Y(s.h)-5).toFixed(1)+') rotate('+(-s.pitch).toFixed(1)+')"><path d="M-22 -1L-18 -11H-14L-11 -3L10 -4L20 1L10 5L-22 1Z" fill="var(--red)"/></g>'
  g+=svgTag(12,24,'Speed '+round(s.V,0)+' m/s',s.V<28?'red':'ink')+svgTag(608,24,'Height '+round(s.h,0)+' m','ink','end')+svgTag(608,48,'Sink '+round(-s.V*Math.sin(s.gam),1)+' m/s','muted','end')+svgTag(X(400),280,'Runway','muted','middle')
  $('#abApp').innerHTML=g
 }
 function stopSim(){if(frame)cancelAnimationFrame(frame);frame=0;$('#abAppGo').textContent='Start the approach'}
 function runSim(now){
  const gap=Math.min(.1,(now-last)/1000);last=now
  for(let i=0;i<4&&!sim.over;i++)stepSim(sim,gap/4*1.5)
  drawSim()
  if(sim.over||sim.x>880||sim.h>400){stopSim();$('#abAppRead').textContent=sim.over?verdict(sim):sim.h>30?'You are climbing away. That is a go-around, and it is always allowed. Reset and try again.':'You floated past the whole runway. Go around, and next time cross its start slower.';sim.over=true;return}
  frame=requestAnimationFrame(runSim)
 }
 range($('#abAppVars'),'abAppPitch','Nose above the horizon',-10,16,.5,.5,v=>{sim.pitch=v},v=>round(v,1)+'°')
 range($('#abAppVars'),'abAppPower','Power',0,100,1,28,v=>{sim.power=v},v=>v+'%')
 $('#abAppGo').onclick=()=>{if(frame){stopSim();return}if(sim.over)resetSim();last=performance.now();$('#abAppGo').textContent='Pause';$('#abAppRead').textContent='Flying. The dashed line is a good path.';frame=requestAnimationFrame(runSim)}
 $('#abAppReset').onclick=resetSim
 resetSim()
 addEventListener('pagehide',stopSim)

 const calls=[
  ['Your engine stops at 700 feet just after takeoff. The runway is behind you.',['Turn back to the runway','Lower the nose and land ahead, within a small angle either side','Pull up to gain time while you restart'],1,'The turn back needs about 210° of turning and costs more height than you have. It also invites a stall in a steep turn. Lower the nose first, because in a climb attitude without power the speed is gone in seconds.'],
  ['You planned to land with one hour of fuel. A headwind means you will arrive with fifteen minutes.',['Continue, since fifteen minutes is enough','Slow down and hope the wind drops','Land at an airport on the way and buy fuel'],2,'Rules ask for 30 minutes by day and 45 at night, and a good personal minimum is an hour. A gauge can be wrong and an airport can be closed.'],
  ['The clouds ahead get lower. You have no instrument training. Your destination is ten minutes away.',['Turn around now, while you can still see','Go just below the clouds and continue','Climb through them to clear air above'],0,'The way you came was clear a minute ago. Flying on visual rules into cloud is among the deadliest decisions in private flying.'],
  ['On final approach you are high and fast. Friends are watching beside the runway.',['Push the nose down and dive at the numbers','Add full power, climb and come round again','Land long and brake hard'],1,'Diving turns height into speed, and speed is what you have too much of. Nobody has ever failed a flight for going around.'],
  ['The nose drops in a slow turn from base to final and the left wing falls.',['Pull back and turn the ailerons to the right','Move the control forward, power as needed, and stop the yaw with the right pedal','Pull back only'],1,'The wing has stalled. Reduce the angle of attack first. An aileron going down on the stalled wing deepens its stall.']
 ]
 let callNo=0
 function showCall(){
  const c=calls[callNo]
  $('#abCall').textContent=c[0]
  bank('#abCallPick',c[1],i=>{$('#abCallRead').textContent=(i===c[2]?'Good decision. ':'Think again. ')+c[3]},-1)
  $('#abCallRead').textContent='Decide before you read on.'
 }
 $('#abCallNext').onclick=()=>{callNo=(callNo+1)%calls.length;showCall()}
 showCall()

 practice('#abPractice',[
  ['An airplane has a wing loading of 600 Pa and a maximum lift coefficient of 1.8 with flaps. What is its stall speed at sea level?','m/s',23.3,.2,'Use √(2 × W/S / (ρ × CL)).','√(1,200 / (1.225 × 1.8)) = √544 = 23.3.'],
  ['A tail of 2 m² sits 4 m behind a wing of 10 m² with a 1.25 m chord. What is the tail volume?','(a pure number)',.64,.005,'Tail area times distance, divided by wing area times chord.','8 / 12.5 = 0.64.'],
  ['A spar carries a bending moment of 20 kN·m between caps 200 mm apart. What force is in each cap?','kilonewtons',100,.5,'Divide the moment by the distance.','20 / 0.2 = 100.'],
  ['That cap is 50 mm wide and 8 mm thick. What is the stress in it?','megapascals',250,1,'Divide force by area. 1 N per square millimeter is 1 MPa.','100,000 N / 400 mm² = 250.'],
  ['The limit load factor is 4.4. What load factor must the structure survive for three seconds?','(a pure number)',6.6,.01,'Multiply by the usual safety factor.','4.4 × 1.5 = 6.6.'],
  ['An airplane of 1,000 kg balances at 1.00 m. A 50 kg bag is added at 2.05 m. Where does it balance now?','meters',1.05,.002,'Add the moments, then divide by the new total.','(1,000 + 102.5) / 1,050 = 1.05.'],
  ['A wind of 20 knots blows 30° off the runway. What is the crosswind?','knots',10,.1,'Use the sine.','20 × sin 30° = 10.'],
  ['You are 900 m above a field and your glide ratio is 9. How far can you glide in still air?','kilometers',8.1,.05,'Height times ratio.','0.9 × 9 = 8.1.'],
  ['You descend at 500 feet per minute from 5,500 to 1,500 feet, at a ground speed of 90 knots. How far out must you start?','nautical miles',12,.1,'Find the minutes first. At 90 knots you cover 1.5 miles a minute.','4,000 / 500 = 8 minutes, times 1.5 is 12.'],
  ['Your engine burns 9 gallons an hour. You have 40 usable gallons and keep one hour in reserve. How long can you fly?','hours',3.44,.03,'Take the reserve off first.','(40 − 9) / 9 = 3.44.']
 ])
})();
