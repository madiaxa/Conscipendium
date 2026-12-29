'use strict';
;(function(){
 const g0=9.80665,mu=3.986004e14,Re=6371000,rad=Math.PI/180
 const circ=h=>Math.sqrt(mu/(Re+h*1000))
 // Standard-atmosphere layers to 86 km, then a thin exponential tail.
 const layers=[[0,288.15,-.0065,101325],[11000,216.65,0,22632],[20000,216.65,.001,5474.9],[32000,228.65,.0028,868.02],[47000,270.65,0,110.91],[51000,270.65,-.0028,66.94],[71000,214.65,-.002,3.9564]]
 function air(h){
  if(h>84000){const rho=7e-6*Math.exp(-(h-84000)/6200);return {T:187,p:rho*287*187,rho}}
  let L=layers[0];for(const l of layers)if(h>=l[0])L=l
  const [b,T0,a,p0]=L,T=T0+a*(h-b),p=a?p0*(T/T0)**(-g0/(287.053*a)):p0*Math.exp(-g0*(h-b)/(287.053*T0))
  return {T,p,rho:p/(287.053*T)}
 }

 // Throwing equal lumps from a cart, one after another.
 sliders('#rkThrowVars',[['Number of throws',1,40,1,1],['Share of the start mass thrown away (%)',10,95,1,50],['Throwing speed (m/s)',1,20,1,5]],(n,share,ve)=>{
  const speed=k=>{let m=1,v=0;const d=share/100/k;for(let i=0;i<k;i++){v+=ve*d/m;m-=d}return v}
  const limit=ve*Math.log(1/(1-share/100)),top=limit*1.25,xs=Array.from({length:40},(_,i)=>[i+1,speed(i+1)])
  plotChart('#rkThrow',[['Speed reached',xs,'red'],['Steady stream',[[1,limit],[40,limit]],'muted']],[1,40,0,top],'Number of throws','Final speed (m/s)',[[n,speed(n),'','red']])
  $('#rkThrowRead').textContent=commas(n)+(n===1?' throw gives ':' throws give ')+round(speed(n),2)+' m/s. A steady stream of tiny lumps would give '+round(limit,2)+' m/s, which is '+round(ve,0)+' × ln('+round(1/(1-share/100),2)+'). '+(limit>ve?'The cart can end up faster than you can throw.':'The cart stays slower than the throwing speed.')
 })

 sliders('#rkEqVars',[['Change of speed needed (km/s)',1,12,.1,9.4],['Exhaust speed (km/s)',2,4.5,.05,3.1],['Tanks and engines (% of a loaded stage)',2,20,.5,7]],(dv,ve,e)=>{
  const keep=Math.exp(-dv/ve),prop=1-keep,dry=prop*e/(100-e),pay=1-prop-dry
  let x=20,g='';[['Propellant',prop,'neg'],['Tanks and engines',Math.min(dry,1-prop),'muted'],['Payload',Math.max(0,pay),'red']].forEach(([name,f,c],i)=>{const w=580*f;g+='<rect x="'+x.toFixed(1)+'" y="26" width="'+w.toFixed(1)+'" height="54" fill="var(--'+c+')"/><rect x="'+[20,190,450][i]+'" y="100" width="16" height="16" fill="var(--'+c+')"/>'+svgTag([44,214,474][i],114,name);x+=w})
  $('#rkEq').innerHTML=g
  $('#rkEqRead').textContent='Mass ratio '+round(1/keep,2)+'. Propellant is '+round(100*prop,1)+'% of what stands on the pad. '+(pay>0?'After tanks and engines, '+round(100*pay,1)+'% is left for payload. A 500-ton rocket would carry '+round(500*pay,1)+' tons.':'The empty rocket alone is too heavy. This single stage cannot reach the speed at all, even with no payload.')
 })

 // Equal stages, each with the same exhaust speed and structural share.
 const payFor=(dv,ve,e,n)=>{const r=Math.exp(-dv/n/ve),l=(r-e)/(1-e);return l>0?l**n:0}
 sliders('#rkStageVars',[['Stages',1,4,1,2],['Exhaust speed (km/s)',2.4,4.5,.05,3.2],['Tanks and engines (% of a loaded stage)',3,15,.5,7],['Change of speed needed (km/s)',4,14,.1,9.4]],(n,ve,e,dv)=>{
  const curve=k=>Array.from({length:81},(_,i)=>4+i/8).map(v=>[v,100*payFor(v,ve,e/100,k)])
  plotChart('#rkStage',[['1 stage',curve(1),'muted'],['2 stages',curve(2),'red'],['3 stages',curve(3),'neg'],['4 stages',curve(4),'ink']],[4,14,0,20],'Change of speed (km/s)','Payload (% of liftoff mass)',[[dv,Math.min(19.5,100*payFor(dv,ve,e/100,n)),'','red']])
  const p=[1,2,3,4].map(k=>100*payFor(dv,ve,e/100,k))
  $('#rkStageRead').textContent='At '+round(dv,1)+' km/s the payload share is '+p.map((x,i)=>round(x,1)+'% with '+(i+1)+(i?' stages':' stage')).join(', ')+'. '+(p[n-1]===0?'Your choice cannot lift anything.':n<4&&p[n]>p[n-1]*1.15?'One more stage would add '+round(100*(p[n]/p[n-1]-1),0)+'%.':n<4?'One more stage would add little and bring another engine start and another separation.':'Each extra stage brings one more engine that must start in flight.')
 })

 // Ideal nozzle with fixed gas properties: gamma 1.2, characteristic velocity 1,780 m/s.
 const gam=1.2,cstar=1780
 const areaRatio=M=>1/M*((2/(gam+1))*(1+(gam-1)/2*M*M))**((gam+1)/(2*(gam-1)))
 const exitMach=e=>{let a=1.0001,b=12;for(let i=0;i<60;i++){const m=(a+b)/2;if(areaRatio(m)<e)a=m;else b=m}return a}
 function nozzle(pc,eps,pa){
  const M=exitMach(eps),pe=pc*(1+(gam-1)/2*M*M)**(-gam/(gam-1))
  const cf0=Math.sqrt(2*gam*gam/(gam-1)*(2/(gam+1))**((gam+1)/(gam-1))*(1-(pe/pc)**((gam-1)/gam)))
  return {M,pe,cf:.97*cf0+(pe-pa)/pc*eps,isp:cstar*.98*(.97*cf0+(pe-pa)/pc*eps)/g0}
 }
 sliders('#rkNozzleVars',[['Chamber pressure (bar)',10,300,5,100],['Exit area ÷ throat area',4,200,1,16],['Altitude (km)',0,60,1,0]],(pc,eps,h)=>{
  const pa=air(h*1000).p/1e5,n=nozzle(pc,eps,pa),rt=11,re=Math.min(130,rt*Math.sqrt(eps)),L=70+re*1.25,ratio=n.pe/pa,x0=110,x1=x0+L,mid=160
  const spread=Math.max(-.12,Math.min(.75,.16*Math.log(ratio))),wall=s=>'M20 '+(mid+s*42)+'H70C92 '+(mid+s*42)+' 96 '+(mid+s*rt)+' '+x0+' '+(mid+s*rt)+'C'+(x0+22)+' '+(mid+s*(rt+12))+' '+(x0+L*.5).toFixed(1)+' '+(mid+s*re*.78).toFixed(1)+' '+x1.toFixed(1)+' '+(mid+s*re).toFixed(1)
  const end=600,ye=Math.max(8,re+spread*(end-x1)),plume='M'+x1.toFixed(1)+' '+(mid-re).toFixed(1)+'L'+end+' '+(mid-ye).toFixed(1)+'V'+(mid+ye).toFixed(1)+'L'+x1.toFixed(1)+' '+(mid+re).toFixed(1)+'Z'
  $('#rkNozzle').innerHTML='<path d="'+plume+'" fill="var(--red)" opacity=".3"/><path d="'+wall(-1)+'M20 '+(mid-42)+'V'+(mid+42)+wall(1)+'" fill="none" stroke="var(--ink)" stroke-width="4"/>'+svgTag(24,mid+74,'chamber')+svgTag(596,310,'Exhaust leaves at Mach '+round(n.M,1),'ink','end')
  const best=[...Array(197)].map((_,i)=>i+4).reduce((b,e)=>{const v=nozzle(pc,e,pa).isp;return v>b[1]?[e,v]:b},[4,0])
  $('#rkNozzleRead').textContent='Exit pressure '+round(n.pe,3)+' bar against '+round(pa,3)+' bar outside. Specific impulse '+round(n.isp,0)+' s. '+(ratio<.35?'The outside air squeezes the jet off the wall. Real flow separates here, shakes the bell and can break it.':ratio<.8?'Overexpanded: the outside air pushes back and costs thrust.':ratio<1.3?'Nearly matched. This is the best bell for this height.':'Underexpanded: pressure is still left that a longer bell could use.')+(h<45?' The best area ratio here would be about '+best[0]+' ('+round(best[1],0)+' s).':' At this height a larger bell always helps, until its weight costs more than it gives.')
 })

 // Typical flight values, rounded. Density is the bulk density of fuel and oxidizer together.
 const fuels=[
  ['Kerosene and oxygen',2.4,1030,338,'Dense and easy to handle. The fuel stays liquid at room temperature. Soot makes repeated use harder.'],
  ['Methane and oxygen',3.6,830,363,'A compromise in density and performance. It burns clean, and both liquids are cold enough to share a common bulkhead.'],
  ['Hydrogen and oxygen',6,360,452,'The best exhaust speed in service. The tanks are huge, and the fuel boils at 20 K and leaks through tiny gaps.'],
  ['Storable liquids',2,1190,320,'They keep for years and ignite on contact, so the engine starts by opening two valves. They are extremely poisonous.'],
  ['Solid propellant',0,1770,285,'Dense, simple and ready at once. It gives great thrust and cannot be shut down.']
 ]
 let fuelNo=0,fuelDv=4
 function showFuel(){
  const rows=fuels.map(([n,,rho,isp])=>{const ve=isp*g0,mr=Math.exp(fuelDv*1000/ve),prop=10*(mr-1);return {n,prop,vol:prop*1000/rho,isp}}),top=Math.max(...rows.map(r=>Math.max(r.prop,r.vol))),f=fuels[fuelNo]
  $('#rkFuel').innerHTML=rows.map((r,i)=>{const y=14+i*60,w=v=>(330*v/top).toFixed(1);return svgTag(10,y+24,r.n,i===fuelNo?'red':'ink')+'<rect x="210" y="'+y+'" width="'+w(r.prop)+'" height="17" fill="var(--red)" opacity="'+(i===fuelNo?1:.45)+'"/><rect x="210" y="'+(y+20)+'" width="'+w(r.vol)+'" height="17" fill="var(--neg)" opacity="'+(i===fuelNo?1:.45)+'"/>'+svgTag(218+ +w(r.prop),y+14,round(r.prop,0)+' t')+svgTag(218+ +w(r.vol),y+34,round(r.vol,0)+' m³')}).join('')
  $('#rkFuelRead').textContent=f[0]+': specific impulse about '+f[3]+' s in vacuum. To give 10 tons a push of '+round(fuelDv,1)+' km/s takes '+round(rows[fuelNo].prop,1)+' tons that fill '+round(rows[fuelNo].vol,1)+' m³. '+f[4]
 }
 range($('#rkFuelVars'),'rkFuelDv','Change of speed (km/s)',1,8,.1,4,v=>{fuelDv=v;showFuel()},v=>round(v,1))
 bank('#rkFuelPick',fuels.map(f=>f[0]),i=>{fuelNo=i;showFuel()})

 sliders('#rkPumpVars',[['Chamber pressure (bar)',5,300,5,100],['Propellant flow (kg/s)',5,700,5,280],['Average density (kg/m³)',300,1200,10,1030]],(pc,flow,rho)=>{
  const rise=Math.max(0,1.5*pc-3)*1e5,power=flow*rise/(rho*.7),share=rise/(rho*.7*5e5),tank=2*1.4*pc*1e5/1.1e5/rho,ys=k=>Array.from({length:60},(_,i)=>5+i*5).map(p=>[p,Math.min(39.9,k(p))])
  plotChart('#rkPump',[['Pushed by gas: tank walls',ys(p=>100*2*1.4*p*1e5/1.1e5/rho),'neg'],['Pumped: flow to the turbine',ys(p=>100*Math.max(0,1.5*p-3)*1e5/(rho*.7*5e5)),'red']],[0,300,0,40],'Chamber pressure (bar)','Share of propellant mass (%)',[[pc,Math.min(39,100*share),'','red']])
  $('#rkPumpRead').textContent='The pumps need '+(power>1e6?round(power/1e6,1)+' megawatts':round(power/1e3,0)+' kilowatts')+(power>2e5?', like '+commas(power/1e5)+' small car engines':'')+'. In an open cycle the turbine takes '+round(100*share,1)+'% of the propellant and wastes most of its energy. Without pumps the tanks would have to hold '+round(1.4*pc,0)+' bar and weigh '+round(100*tank,0)+'% as much as the propellant in them. '+(pc<25?'At this pressure simple tanks pushed by gas are a sensible choice for a small stage.':share>.08?'So much gas is wasted that it pays to burn it again in the main chamber.':'Pumps win easily.')
 })

 // One-dimensional heat path through a cooled chamber wall.
 sliders('#rkCoolVars',[['Chamber pressure (bar)',10,300,5,100],['Copper wall (mm)',.4,4,.1,1],['Coolant speed in the channels (m/s)',5,90,1,40],['Fuel sprayed along the wall (% of flow)',0,10,.5,3]],(pc,t,v,film)=>{
  const Taw=3500-1500*(1-Math.exp(-film/5)),hg=22000*(pc/100)**.8,hc=1e5*(v/40)**.8,Tc=420,q=(Taw-Tc)/(1/hg+t/1000/350+1/hc),hot=Taw-q/hg,cold=Tc+q/hc
  const Y=T=>300-270*T/3600,pts=[[20,Taw],[230,Taw],[285,hot],[285+40+t*15,cold],[340+t*15+40,Tc],[600,Tc]],wx=285,ww=40+t*15
  $('#rkCool').innerHTML='<rect x="'+wx+'" y="20" width="'+ww+'" height="280" fill="var(--soft)" stroke="var(--line)"/><path d="'+pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+Y(p[1]).toFixed(1)).join('')+'" fill="none" stroke="var(--red)" stroke-width="5"/>'+svgSeg(20,Y(800),600,Y(800),'neg',2,'6 5')+svgTag(24,Y(800)-8,'copper limit, 800 K','neg')+svgTag(24,Math.max(20,Y(Taw)-10),'gas near the wall')+svgTag(596,Y(Tc)+24,'coolant','ink','end')+svgTag(wx+ww/2,324,'wall','muted','middle')
  $('#rkCoolRead').textContent='Heat flow '+round(q/1e6,0)+' megawatts through each square meter. The hot side of the wall reaches '+round(hot,0)+' K. '+(hot>1300?'The copper melts within a second.':hot>800?'Too hot. The wall softens and cracks after a few firings.':hot>700?'Within the limit, with little to spare.':'Comfortable.')+(film?' The fuel film costs roughly '+round(film*.35,1)+'% of the specific impulse.':'')
 })

 // Solid motors: burning area against depth burned, all relative to the design value.
 const grains=[['Solid block, burning at one end',()=>1,'The burning face never changes, so the thrust is flat. The face is small, so the push is gentle and long.'],['Round hole through the middle',w=>.72+.53*w,'The hole grows, so the burning area and the thrust rise.'],['Star-shaped hole',w=>w<.88?1.02-.12*Math.sin(Math.PI*w/.88):Math.max(.03,1.02*(1-(w-.88)/.12)),'The points of the star burn away while the hole widens. The area stays nearly the same, then slivers burn out slowly.'],['Fins near one end, round hole beyond',w=>w<.35?1.22-1.1*w:.835+.32*(w-.35),'Strong at liftoff, weaker where the air is thickest, stronger again above it.']]
 let grainNo=2,grainN=.35,grainCrack=0
 function burn(i,n,crack){
  const area=grains[i][1],e=1/(1-n),out=[];let w=0,t=0
  while(w<1&&t<400){const p=(area(w)*(1+crack/100))**e;out.push([t,100*p]);w+=.01*Math.max(.05,p)**n;t+=1}
  out.push([t,0]);return out
 }
 function showGrain(){
  const now=burn(grainNo,grainN,grainCrack),end=now[now.length-1][0],peak=Math.max(...now.map(p=>p[1]))
  plotChart('#rkGrain',[['Thrust',now.map(([t,p])=>[100*t/end,Math.min(219,p)]),'red'],['Case limit',[[0,150],[100,150]],'neg']],[0,100,0,220],'Time (% of the burn)','Pressure and thrust (% of design)')
  $('#rkGrainRead').textContent=grains[grainNo][2]+' Peak pressure '+commas(peak)+'% of design. '+(peak>150?'The case bursts.':peak>125?'The safety margin is nearly used up.':'The case holds.')
 }
 range($('#rkGrainVars'),'rkGrainN','Pressure exponent of the burn',.1,.8,.05,.35,v=>{grainN=v;showGrain()},v=>round(v,2))
 range($('#rkGrainVars'),'rkGrainCrack','Extra surface from a crack (%)',0,40,1,0,v=>{grainCrack=v;showGrain()},v=>v+'%')
 bank('#rkGrainPick',grains.map(g=>g[0]),i=>{grainNo=i;showGrain()},2)

 const skins=[['Aluminum-lithium alloy',380e6,2700,75e9],['Stainless steel, very cold',900e6,7900,200e9],['Carbon fiber and resin',600e6,1600,70e9]]
 let skinNo=0,tankV=[3.7,3,20,3]
 function showTank(){
  const [D,gas,h,a]=tankV,[,s,rho,E]=skins[skinNo],p=gas*1e5+1140*a*g0*h,t=Math.max(.0008,p*D/2/s),share=4*t*rho/(D*1140),above=130000*(D/3.7)**2,load=above*a*g0/(Math.PI*D*t),relief=gas*1e5*D/(4*t),press=load-relief,crit=.21*E*t/(D/2)
  const w=Math.min(250,30*D),x=310-w/2,H=230
  $('#rkTank').innerHTML='<rect x="'+x+'" y="40" width="'+w+'" height="'+H+'" rx="'+Math.min(40,w/3)+'" fill="var(--tint)" stroke="var(--ink)" stroke-width="'+Math.max(2,Math.min(14,t*1500)).toFixed(1)+'"/>'+[0,1,2,3].map(i=>{const y=75+i*55,L=18+60*(gas*1e5+1140*a*g0*h*i/3)/9e5;return svgArrow(x+w-8-Math.min(L,w/2-10),y,x+w-8,y,'red',3)+svgArrow(x+8+Math.min(L,w/2-10),y,x+8,y,'red',3)}).join('')+svgTag(310,300,'Pressure grows with depth and acceleration','muted','middle')
  $('#rkTankRead').textContent='Pressure at the bottom '+round(p/1e5,1)+' bar. The wall must be '+round(t*1000,1)+' mm thick and weighs '+round(100*share,1)+'% of the oxygen inside. '+(press<0?'The gas pressure carries the load from above, so the wall is in tension from top to bottom.':press<crit?'The wall is squeezed at '+round(press/1e6,0)+' MPa and would buckle near '+round(crit/1e6,0)+' MPa. It holds.':'The wall is squeezed at '+round(press/1e6,0)+' MPa but buckles near '+round(crit/1e6,0)+' MPa. Raise the gas pressure or add stiffeners.')
 }
 sliders('#rkTankVars',[['Diameter (m)',1,10,.1,3.7],['Gas pressure on top (bar)',0,6,.1,3],['Depth of liquid oxygen (m)',2,40,1,20],['Acceleration (g)',1,5,.1,3]],(...v)=>{tankV=v;showTank()})
 bank('#rkTankPick',skins.map(s=>s[0]),i=>{skinNo=i;showTank()})

 // Center of pressure of a slender model rocket at small angles (Barrowman).
 sliders('#rkFinsVars',[['Fin height (mm)',0,70,1,18],['Fin length at the body (mm)',20,90,1,45],['Clay in the nose (g)',0,30,1,0],['Loaded motor (g)',10,60,1,24]],(s,root,clay,motor)=>{
  const d=25,R=d/2,tip=root*.6,L=560,sweep=root*.4,mid=Math.hypot(s,sweep+tip/2-root/2),fin=s?(1+R/(s+R))*(4*3*(s/d)**2/(1+Math.sqrt(1+(2*mid/(root+tip))**2))):0
  const xn=.466*100,xf=L-root+sweep*(root+2*tip)/(3*(root+tip))+((root+tip)-root*tip/(root+tip))/6,cp=(2*xn+fin*xf)/(2+fin),mb=46,mf=6*s/40,m=mb+clay+motor+mf,cg=(mb*285+clay*65+motor*(L-35)+mf*(L-root/2))/m,cal=(cp-cg)/d
  const X=x=>30+x,y=130
  $('#rkFins').innerHTML='<path d="M'+X(0)+' '+y+'Q'+X(55)+' '+(y-R)+' '+X(100)+' '+(y-R)+'H'+X(L)+'V'+(y+R)+'H'+X(100)+'Q'+X(55)+' '+(y+R)+' '+X(0)+' '+y+'Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>'+[-1,1].map(k=>'<path d="M'+X(L-root)+' '+(y+k*R)+'L'+X(L-root+sweep)+' '+(y+k*(R+s))+'h'+tip+'L'+X(L)+' '+(y+k*R)+'Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>').join('')+'<circle cx="'+X(cg).toFixed(1)+'" cy="'+y+'" r="8" fill="var(--red)"/><circle cx="'+X(cp).toFixed(1)+'" cy="'+y+'" r="8" fill="none" stroke="var(--neg)" stroke-width="4"/>'+svgTag(30,250,'Filled: balance point','red')+svgTag(590,250,'Ring: center of pressure','neg','end')
  $('#rkFinsRead').textContent='Balance point '+round(cg,0)+' mm from the nose, center of pressure '+round(cp,0)+' mm. Margin '+round(Math.abs(cal)<.05?0:cal,1)+' body diameters. '+(cal<0?'Unstable. It will tumble as soon as it leaves the rod.':cal<1?'Too little. Add nose weight or taller fins.':cal<=2.5?'Good. It will correct itself and still climb nearly straight in a breeze.':'Very stable, so it turns strongly into any wind and flies off sideways.')
 })

 // Pitch control of a rocket that is unstable in the air stream.
 function steer(kp,kd,gust,limit=6){
  let th=0,w=0,d=0,t=0,max=0,maxd=0;const out=[],dt=.01
  while(t<20){const a=th+(t>1&&t<3?gust:0),cmd=Math.max(-limit,Math.min(limit,kp*th+kd*w));d+=(cmd-d)*dt/.12;w+=(1.1*a-2.4*d)*dt;th+=w*dt;t+=dt;max=Math.max(max,Math.abs(th));maxd=Math.max(maxd,Math.abs(d));if(Math.round(t/dt)%10===0)out.push([t,Math.max(-15,Math.min(15,th))]);if(Math.abs(th)>40){break}}
  return {out,max,maxd,end:Math.abs(th),lost:max>40}
 }
 sliders('#rkSteerVars',[['Response to the angle',0,4,.1,0],['Response to the turning rate',0,4,.1,0],['Wind shear for two seconds (°)',.5,16,.5,2]],(kp,kd,gust)=>{
  const r=steer(kp,kd,gust)
  plotChart('#rkSteer',[['Nose angle',r.out,'red'],['Wanted',[[0,0],[20,0]],'muted']],[0,20,-15,15],'Time (s)','Angle away from the plan (°)')
  $('#rkSteerRead').textContent=(r.lost?'The rocket turns sideways and breaks up. ':r.end>1?'It has not settled after 20 seconds. ':'Under control. The largest error is '+round(r.max,1)+'°. ')+'Greatest engine angle '+round(r.maxd,1)+'° of the 6° available. '+(kp*2.4<=1.1?'The response to the angle is too weak to beat the air.':kd<.3?'Without a response to the turning rate the correction arrives too late, so the swings grow or linger.':r.lost?'The gust asks for more than the engines can deflect.':'')
 })

 // Newton's cannon at 200 km.
 sliders('#rkCannonVars',[['Sideways speed (m/s)',1000,11500,50,6000]],v=>{
  const r0=Re+2e5,vc=Math.sqrt(mu/r0),E=v*v/2-mu/r0,a=-mu/(2*E),h=r0*v,p=h*h/mu,e=Math.abs(p/r0-1),low=v<vc,rp=low?2*a-r0:r0,top=E<0?Math.max(r0,low?r0:2*a-r0):8*Re,s=Math.max(9,Math.min(105,270/(1+Math.max(1.4,top/Re)))),cx=310,cy=160-s*(top-r0)/Re/2
  let d='',hit=null;const steps=360
  for(let i=0;i<=steps;i++){const f=i*rad*(360/steps),q=low?1-e*Math.cos(f):1+e*Math.cos(f);if(q<=.02)break;const r=p/q;if(r<Re*.999){hit=f;break}if(r>14*Re)break;d+=(d?'L':'M')+(cx+s*r/Re*Math.sin(f)).toFixed(1)+' '+(cy-s*r/Re*Math.cos(f)).toFixed(1)}
  $('#rkCannon').innerHTML='<circle cx="'+cx+'" cy="'+cy.toFixed(1)+'" r="'+s.toFixed(1)+'" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><path d="'+d+'" fill="none" stroke="var(--red)" stroke-width="4"/><circle cx="'+cx+'" cy="'+(cy-s*r0/Re).toFixed(1)+'" r="5" fill="var(--neg)"/>'
  $('#rkCannonRead').textContent=E>=0?'Past escape speed ('+commas(Math.sqrt(2)*vc)+' m/s). It never returns.':hit!==null?'It falls to the ground '+commas(hit*Re/1000)+' km away, measured along the surface.':'It misses the ground. Lowest height '+commas((Math.min(rp,r0)-Re)/1000)+' km, highest '+commas(((low?r0:2*a-r0)-Re)/1000)+' km, once around in '+(a<3e7?round(2*Math.PI*Math.sqrt(a**3/mu)/60,0)+' minutes.':round(2*Math.PI*Math.sqrt(a**3/mu)/86400,1)+' days.')+(Math.min(rp,r0)-Re<1.2e5?' The air would soon bring it down.':'')
 })

 // The Tern, an invented two-stage crew launcher, flown in a plane over a round Earth.
 const tern={p1:400e3,d1:28e3,T1:7.72e6,isp1:311,Ae:7.1,p2:100e3,d2:7e3,T2:950e3,isp2:348,A:10.75}
 function ascend(kick,q0,q1,pay,limit=3.5,dt=.25){
  const R=tern,w=408/Re,flow2=R.T2/(R.isp2*g0),burn2=R.p2/flow2,target=-mu/(2*(Re+2e5))
  let r=Re,x=0,vr=0,vt=408,m=R.p1+R.d1+R.p2+R.d2+pay*1000,t=0,stage=1,fuel=R.p1,kicked=false,t2=0,maxq=0,maxg=0,qh=0,loss={g:0,d:0,s:0},path=[[0,0]],sep=null,why='',Ef=0
  while(t<900){
   const h=r-Re,a=air(Math.max(0,h)),u=vt-w*r,va=Math.hypot(vr,u),q=.5*a.rho*va*va,M=va/Math.sqrt(1.4*287*a.T),cd=M<.8?.3:M<1.2?.3+.5*(M-.8):M<2?.5-.15*(M-1.2)/.8:.35,D=q*R.A*cd
   if(q>maxq){maxq=q;qh=h}
   let dx,dr,T,flow
   if(stage===1){
    if(!kicked&&va>60){const b=kick*rad;vt=w*r+va*Math.sin(b);vr=va*Math.cos(b);kicked=true;continue}
    const n=va>1?[u/va,vr/va]:[0,1];dx=kicked?n[0]:0;dr=kicked?n[1]:1
    T=R.T1-R.Ae*a.p;const cap=limit*g0*m;let th=Math.min(1,cap/T);flow=th*R.T1/(R.isp1*g0);T*=th
   }else{const f=Math.min(1,t2/burn2),tan=Math.tan(q0*rad)*(1-f)+Math.tan(q1*rad)*f,b=Math.atan(tan);dx=Math.cos(b);dr=Math.sin(b);T=R.T2;const cap=limit*g0*m;const th=Math.min(1,cap/T);flow=th*flow2;T*=th;t2+=dt}
   const acc=T/m;maxg=Math.max(maxg,acc/g0)
   const vi=Math.hypot(vr,vt)||1,gx=mu/(r*r)
   if(va>1){const cos=(dx*u+dr*vr)/va;loss.g+=gx*vr/va*dt;loss.d+=D/m*dt;loss.s+=acc*(1-cos)*dt}
   const ar=acc*dr-(va>1?D/m*vr/va:0)-gx+vt*vt/r,at=acc*dx-(va>1?D/m*u/va:0)-vr*vt/r
   vr+=ar*dt;vt+=at*dt;r+=vr*dt;x+=(vt/r-w)*Re*dt;m-=flow*dt;fuel-=flow*dt;t+=dt
   if(Math.round(t/dt)%8===0)path.push([x/1000,(r-Re)/1000])
   if(r<Re){why='ground';break}
   if(fuel<=0){if(stage===1){stage=2;m-=R.d1+fuel;fuel=R.p2;sep=[x/1000,(r-Re)/1000,Math.hypot(vr,vt-w*r),t]}else{why='empty';break}}
   if(stage===2){Ef=(vr*vr+vt*vt)/2-mu/r;if(Ef>=target){why='cut';break}}
  }
  path.push([x/1000,(r-Re)/1000])
  const E=(vr*vr+vt*vt)/2-mu/r,a=-mu/(2*E),hh=r*vt,e=Math.sqrt(Math.max(0,1+2*E*hh*hh/mu**2)),pe=(a*(1-e)-Re)/1000,ap=(a*(1+e)-Re)/1000
  return {why,pe,ap,maxq,qh,maxg,loss,path,sep,t,left:Math.max(0,fuel),h:(r-Re)/1000,v:Math.hypot(vr,vt)}
 }
 sliders('#rkAscentVars',[['Tip over after liftoff (°)',1,2.4,.05,1.6],['Second stage, first pitch (°)',0,50,1,10],['Second stage, last pitch (°)',-20,20,1,0],['Payload (t)',5,22,.5,14]],(k,a,b,pay)=>{
  const r=ascend(k,a,b,pay),top=Math.max(250,Math.ceil(Math.max(...r.path.map(p=>p[1]))/100)*100),far=Math.max(1000,Math.ceil(r.path[r.path.length-1][0]/500)*500)
  plotChart('#rkAscent',[['Path',r.path,'red'],['Goal',[[0,200],[far,200]],'muted']],[0,far,0,top],'Distance over the ground (km)','Height (km)',r.sep?[[r.sep[0],r.sep[1],'staging','ink']]:[])
  const ok=r.why==='cut'&&r.pe>150
  $('#rkAscentRead').textContent=(r.why==='ground'?'The rocket turned over too early and flew into the ground after '+commas(r.t)+' s.':r.why==='empty'?'The tanks ran dry at '+commas(r.v)+' m/s and '+commas(r.h)+' km. It falls back.':ok?'Orbit! Lowest point '+commas(r.pe)+' km, highest '+commas(r.ap)+' km, with '+round(r.left/1000,1)+' t of propellant left.':'Fast enough, but on a poor path. The lowest point of the orbit would be '+commas(r.pe)+' km.')+' Strongest air pressure '+round(r.maxq/1000,0)+' kPa at '+round(r.qh/1000,0)+' km. Highest push '+round(r.maxg,1)+' g. Losses: gravity '+commas(r.loss.g)+', drag '+commas(r.loss.d)+', steering '+commas(r.loss.s)+' m/s.'
 })

 sliders('#rkAzVars',[['Latitude of the launch site (°)',0,70,.5,28.5],['Tilt of the orbit wanted (°)',0,100,.5,51.6]],(lat,inc)=>{
  const s=Math.cos(inc*rad)/Math.cos(lat*rad),ok=Math.abs(s)<=1,az=ok?Math.asin(s)/rad:90,spin=465*Math.cos(lat*rad),vo=7788,vx=vo*Math.sin(az*rad)-spin,vy=vo*Math.cos(az*rad),need=Math.hypot(vx,vy),cx=310,cy=150,R=120
  $('#rkAz').innerHTML='<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="var(--soft)" stroke="var(--line)" stroke-width="2"/>'+svgTag(cx,20,'N','muted','middle')+svgTag(cx+R+12,cy+5,'E','muted')+svgTag(cx,cy+R+22,'S','muted','middle')+svgTag(cx-R-12,cy+5,'W','muted','end')+svgArrow(cx,cy,cx+(R-8)*Math.sin(az*rad),cy-(R-8)*Math.cos(az*rad))
  $('#rkAzRead').textContent=ok?'Launch toward '+round((az+360)%360,1)+'° on the compass. The turning Earth already gives '+round(spin,0)+' m/s eastward, so the rocket must add '+commas(need)+' m/s. '+(need<vo?'That is '+commas(vo-need)+' m/s less than orbital speed.':'That is '+commas(need-vo)+' m/s more, because the orbit runs against the spin.'):'Impossible directly. An orbit always passes over latitudes up to its own tilt, and the launch site must lie under it. From here the smallest tilt is '+round(lat,1)+'°. Changing it afterward costs '+commas(2*7788*Math.sin((lat-inc)/2*rad))+' m/s.'
 })

 sliders('#rkHohVars',[['Height of the starting orbit (km)',160,2000,10,200],['Height of the goal (km)',160,36000,20,420],['Change of tilt at the top (°)',0,60,.5,0]],(h1,h2,inc)=>{
  const r1=Re+h1*1000,r2=Re+h2*1000,a=(r1+r2)/2,v1=Math.sqrt(mu/r1),v2=Math.sqrt(mu/r2),vp=Math.sqrt(mu*(2/r1-1/a)),va=Math.sqrt(mu*(2/r2-1/a)),d1=Math.abs(vp-v1),d2=Math.sqrt(va*va+v2*v2-2*va*v2*Math.cos(inc*rad)),T=Math.PI*Math.sqrt(a**3/mu),s=140/Math.max(r1,r2),cx=310,cy=160
  $('#rkHoh').innerHTML='<circle cx="'+cx+'" cy="'+cy+'" r="'+(s*Re).toFixed(1)+'" fill="var(--soft)" stroke="var(--line)"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(s*r1).toFixed(1)+'" fill="none" stroke="var(--neg)" stroke-width="3"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(s*r2).toFixed(1)+'" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="M'+(cx+s*r1).toFixed(1)+' '+cy+'A'+(s*a).toFixed(1)+' '+(s*Math.sqrt(r1*r2)).toFixed(1)+' 0 0 0 '+(cx-s*r2).toFixed(1)+' '+cy+'" fill="none" stroke="var(--red)" stroke-width="4"/><circle cx="'+(cx+s*r1).toFixed(1)+'" cy="'+cy+'" r="6" fill="var(--red)"/><circle cx="'+(cx-s*r2).toFixed(1)+'" cy="'+cy+'" r="6" fill="var(--red)"/>'
  $('#rkHohRead').textContent='First burn '+commas(d1)+' m/s, second '+commas(d2)+' m/s, together '+commas(d1+d2)+' m/s. The coast takes '+(T<7200?round(T/60,0)+' minutes':round(T/3600,1)+' hours')+'. Orbital speed goes from '+commas(v1)+' to '+commas(v2)+' m/s.'+(inc>20?' Most of the second burn only turns the orbit.':'')
 })

 sliders('#rkPhaseVars',[['Station ahead of you (°)',5,340,5,90],['Height of your orbit (km)',160,415,5,220]],(ang,h)=>{
  const rs=Re+420e3,rc=Re+h*1000,ns=Math.sqrt(mu/rs**3),nc=Math.sqrt(mu/rc**3),wait=ang*rad/(nc-ns),per=2*Math.PI/nc,cx=310,cy=160,p=(r,a)=>[cx+r*Math.cos(a*rad),cy-r*Math.sin(a*rad)],a=p(118,0),b=p(140,ang)
  $('#rkPhase').innerHTML='<circle cx="310" cy="160" r="96" fill="var(--soft)" stroke="var(--line)"/><circle cx="310" cy="160" r="140" fill="none" stroke="var(--ink)" stroke-width="2"/><circle cx="310" cy="160" r="118" fill="none" stroke="var(--neg)" stroke-width="2" stroke-dasharray="5 5"/><circle cx="'+a[0].toFixed(1)+'" cy="'+a[1].toFixed(1)+'" r="8" fill="var(--neg)"/><rect x="'+(b[0]-8).toFixed(1)+'" y="'+(b[1]-8).toFixed(1)+'" width="16" height="16" fill="var(--red)"/>'+svgTag(20,24,'Square: station','red')+svgTag(20,48,'Dot: you','neg')
  $('#rkPhaseRead').textContent='You go around in '+round(per/60,1)+' minutes, the station in '+round(2*Math.PI/ns/60,1)+'. You gain '+round(360*(1-ns/nc),1)+'° each time around and catch up after '+round(wait/3600,1)+' hours, or '+round(wait/per,1)+' orbits.'+(h>395?' So close in height, the chase takes days.':h<185?' So low, the thin air starts to matter.':'')
 })

 sliders('#rkLifeVars',[['People',1,8,1,4],['Days',1,200,1,6],['Water recovered (%)',0,98,1,0],['Oxygen recovered from breath (%)',0,75,1,0],['Cabin volume (m³)',4,400,2,10]],(n,d,rw,ro,V)=>{
  const o=.84*n*d*(1-ro/100),w=3.6*n*d*(1-rw/100),f=1.8*n*d,l=ro>0?0:1.4*n*d,rate=2414*n/V/133.32,total=o*1.4+w*1.1+f+l,rows=[['Oxygen',o*1.4,'red'],['Water',w*1.1,'neg'],['Food',f,'muted'],['CO₂ absorber',l,'ink']],top=Math.max(...rows.map(r=>r[1]),1)
  $('#rkLife').innerHTML=rows.map(([name,kg,c],i)=>svgTag(10,38+i*44,name)+'<rect x="140" y="'+(20+i*44)+'" width="'+(360*kg/top).toFixed(1)+'" height="26" fill="var(--'+c+')"/>'+svgTag(150+360*kg/top,39+i*44,commas(kg)+' kg')).join('')
  $('#rkLifeRead').textContent='Supplies with their containers: '+commas(total)+' kg, or '+commas(total/n)+' kg for each person. If the air scrubber stops, carbon dioxide passes the one-hour limit of 3 mmHg after '+(3/rate<2?round(180/rate,0)+' minutes':round(3/rate,1)+' hours')+' and reaches a dangerous 40 mmHg after '+round(40/rate,0)+' hours.'+(d>60&&rw<50?' On so long a stay, recycling water pays for itself many times over.':'')
 })

 const choose=(n,k)=>{let c=1;for(let i=0;i<k;i++)c=c*(n-i)/(i+1);return c}
 sliders('#rkAbortVars',[['Engines on the first stage',1,33,1,9],['Failures of one engine (in 10,000 flights)',1,200,1,30],['Engines it can lose and still reach orbit',0,3,1,0],['Other failures (in 10,000 flights)',1,200,1,50],['Escape succeeds (%)',0,99,1,90]],(n,f,k,o,s)=>{
  const p=f/1e4;let good=0;for(let i=0;i<=Math.min(k,n);i++)good+=choose(n,i)*p**i*(1-p)**(n-i)
  const lose=1-good*(1-o/1e4),crew=lose*(1-s/100)
  const bar=(y,v,c)=>'<rect x="20" y="'+y+'" width="'+Math.max(2,Math.min(580,580*(Math.log10(Math.max(v,1e-5))+5)/5)).toFixed(1)+'" height="30" fill="var(--'+c+')"/>'
  $('#rkAbort').innerHTML=svgTag(20,24,'Mission lost: 1 flight in '+commas(1/lose))+bar(34,lose,'muted')+svgTag(20,104,'Crew lost: 1 flight in '+commas(1/crew),'red')+bar(114,crew,'red')+svgSeg(20+580*(Math.log10(1/270)+5)/5,28,20+580*(Math.log10(1/270)+5)/5,150,'neg',3,'6 4')+svgTag(20,176,'Dashed: 1 in 270. Each fifth of the scale is a factor of ten.','neg')
  $('#rkAbortRead').textContent='The chance that some engine fails is 1 in '+commas(1/(1-(1-p)**n))+'. '+(k?'Being able to lose '+k+' cuts the danger from engines to 1 in '+commas(1/Math.max(1e-9,1-good))+'. ':'With no engine to spare, every one of those ends the mission. ')+(crew<1/270?'The ascent alone meets a limit of 1 in 270, though a real mission must fit orbit and landing under it as well.':'That is worse than 1 in 270.')
 })

 // Entry into the atmosphere of a spherical, nonrotating Earth.
 function enter(v0,ang,beta,ld,dt=.1){
  let v=v0,g=-ang*rad,h=122000,t=0,peak=0,heat=0,load=0,ph=0,path=[],why='down'
  while(t<3000){
   const r=Re+h,rho=air(h).rho,D=.5*rho*v*v/beta,gr=mu/(r*r),q=1.7415e-4*Math.sqrt(rho/4.5)*v**3
   const tot=D*Math.sqrt(1+ld*ld)/g0;if(tot>peak){peak=tot;ph=h}heat=Math.max(heat,q);load+=q*dt
   if(Math.round(t/dt)%20===0)path.push([v/1000,h/1000])
   const dv=-D-gr*Math.sin(g),dg=(D*ld)/v+(v/r-gr/v)*Math.cos(g)
   v+=dv*dt;g+=dg*dt;h+=v*Math.sin(g)*dt;t+=dt
   if(v<400||h<8000)break
   if(h>126000){why='skip';break}
  }
  return {why,peak,heat,load,ph,path,t}
 }
 sliders('#rkEntryVars',[['Entry speed (km/s)',7,11.5,.1,7.8],['Angle below the horizon (°)',.5,10,.1,1.5],['Mass ÷ drag area (kg/m²)',50,1000,10,370],['Lift ÷ drag',0,.5,.01,0]],(v,a,b,ld)=>{
  const r=enter(v*1000,a,b,ld)
  plotChart('#rkEntry',[['Capsule',r.path,'red']],[0,12,0,130],'Speed (km/s)','Height (km)')
  $('#rkEntryRead').textContent=(r.why==='skip'?'It skips out of the atmosphere again. ':'')+'Greatest deceleration '+round(r.peak,1)+' g at '+round(r.ph/1000,0)+' km. Greatest heating '+round(r.heat/1e4,0)+' W/cm² on a blunt nose, total '+round(r.load/1e7,1)+' kJ/cm². '+(r.why==='skip'?'':r.peak>12?'This is beyond what a tired crew should face.':r.peak>6?'Hard, but survivable lying on the back.':'Gentle enough for a crew.')
 })

 const holds=[
  ['The night was freezing. The seals between the booster segments are at 0 °C. They have never flown below 12 °C, and earlier cold flights showed leaking gas.',['Go. Nobody has proved that they will fail','No-go until the seals are back in the tested range','Go, with extra cameras on the joints'],1,'Outside the tested range the burden of proof turns around. Someone must show that it is safe. In January 1986 managers asked engineers to prove that Challenger was unsafe, and seven people died.'],
  ['With 40 minutes left, balloons report stronger winds at 11 km than the steering program was loaded for.',['Go, since the ground wind is calm','Hold, compute the loads for the new wind, and go only if they stay in limits','Launch with the engines at lower power'],1,'The greatest bending loads come near the strongest air pressure, at 10 to 14 km. Calm air at the pad says nothing about them.'],
  ['Three of four hydrogen sensors in the tail read zero. The fourth reads above the limit, then drops back.',['Outvote it and go','Hold and find out whether the sensor or the leak is real','Switch it off'],1,'A small leak can touch one sensor only. Voting works against sensors that fail and does not work against facts that are local.'],
  ['The crew is aboard. The escape system reports that one of two firing circuits is dead. All else is ready.',['Go, one circuit is enough','No-go. The rule asks for both, and the rule was written on a calm day','Ask the crew whether they mind'],1,'Launch commit criteria are decided months ahead by people without a clock running. Waiving one in the last minutes needs a real reason, and hurry is none.'],
  ['A fishing boat has entered the closed sea area, 20 km off the coast. The launch window lasts one second.',['Go. The chance of a hit is tiny','No-go today. Try again at the next window','Go, and warn the boat by radio'],1,'The people in the boat did not accept the risk. The range safety officer’s limit for the public is far stricter than the limit for the crew.'],
  ['At T minus 2 seconds the engines are running. One of nine shows 91% of its expected chamber pressure and is still climbing slowly.',['Let the computer shut all of them down','Go, the other eight are fine','Release and decide in flight'],0,'The hold-down clamps exist for this moment. A computer compares every engine with its limits before release. An aborted start is an inconvenience. A bad engine in the air is an emergency.']
 ]
 let holdNo=0
 function showHold(){
  const c=holds[holdNo]
  $('#rkCount').textContent=c[0]
  bank('#rkCountPick',c[1],i=>{$('#rkCountRead').textContent=(i===c[2]?'Good call. ':'Think again. ')+c[3]},-1)
  $('#rkCountRead').textContent='You are the launch director. Decide before you read on.'
 }
 $('#rkCountNext').onclick=()=>{holdNo=(holdNo+1)%holds.length;showHold()}
 showHold()

 sliders('#rkSizeVars',[['First-stage propellant (t)',100,900,10,400],['Second-stage propellant (t)',20,250,5,100],['Payload (t)',2,40,.5,14],['Liftoff thrust (MN)',2,16,.1,7]],(p1,p2,pay,T)=>{
  const d1=.07*p1,d2=.07*p2,m2=p2+d2+pay,m0=m2+p1+d1,v2=348*g0*Math.log(m2/(d2+pay)),v1=302*g0*Math.log(m0/(m2+d1)),tw=T*1e6/(m0*1000*g0),loss=1550+900*Math.max(0,1.3-tw)-250*Math.min(.5,Math.max(0,tw-1.3)),need=7788-408+loss,s=580/12000
  $('#rkSize').innerHTML='<rect x="20" y="30" width="'+(s*v1).toFixed(1)+'" height="44" fill="var(--neg)"/><rect x="'+(20+s*v1).toFixed(1)+'" y="30" width="'+(s*v2).toFixed(1)+'" height="44" fill="var(--red)"/>'+svgSeg(20+s*need,18,20+s*need,86,'ink',4)+svgTag(20,110,'First stage '+commas(v1),'neg')+svgTag(220,110,'Second stage '+commas(v2),'red')+svgTag(450,110,'Needed '+commas(need))
  $('#rkSizeRead').textContent='Liftoff mass '+commas(m0)+' t. Thrust is '+round(tw,2)+' times the weight. '+(tw<=1?'It does not leave the pad.':v1+v2<need?'It falls short of orbit by '+commas(need-v1-v2)+' m/s.':'It reaches orbit with '+commas(v1+v2-need)+' m/s to spare. Payload is '+round(100*pay/m0,1)+'% of the liftoff mass.')+(tw>1&&tw<1.2?' The climb is slow, and gravity takes a large toll.':tw>1.7?' So much thrust presses hard on the structure and the crew.':'')
 })

 practice('#rkPractice',[
  ['An engine burns 250 kg/s and the exhaust leaves at 3,000 m/s. What is the thrust, with exit and outside pressure equal?','kilonewtons',750,2,'Mass flow times exhaust speed.','250 × 3,000 = 750,000 N.'],
  ['A stage has a specific impulse of 350 s. What is its effective exhaust speed?','m/s',3432,5,'Multiply by 9.807 m/s².','350 × 9.807 = 3,432.'],
  ['A stage of 60 t burns down to 15 t at an exhaust speed of 3,400 m/s. What change of speed does it give?','m/s',4713,15,'Use the natural logarithm of the mass ratio.','3,400 × ln 4 = 3,400 × 1.386 = 4,713.'],
  ['What mass ratio gives 3,000 m/s at an exhaust speed of 3,000 m/s?','(a pure number)',2.718,.02,'Turn the rocket equation around: e to the power Δv/v.','e¹ = 2.718.'],
  ['A rocket of 500 t has 6.5 MN of thrust at liftoff. How strongly does it accelerate upward?','m/s²',3.19,.05,'Thrust divided by mass, minus gravity.','13.0 − 9.81 = 3.19.'],
  ['A tank 4 m across holds 5 bar. The wall may carry 250 MPa. How thick must it be?','millimeters',4,.05,'Use pD/(2σ). 5 bar is 0.5 MPa.','0.5 × 4,000 / 500 = 4.'],
  ['What is the circular orbital speed 400 km up? (μ = 3.986 × 10¹⁴, Earth’s radius 6,371 km)','m/s',7672,15,'√(μ/r), with r in meters.','√(3.986 × 10¹⁴ / 6.771 × 10⁶) = 7,672.'],
  ['You must turn an orbit of 7,700 m/s by 5°. What does it cost?','m/s',672,4,'2v sin(half the angle).','2 × 7,700 × sin 2.5° = 672.'],
  ['Each of nine engines works on 99.5% of flights. On what share of flights do all nine work?','percent',95.6,.2,'Multiply 0.995 by itself nine times.','0.995⁹ = 0.956.'],
  ['A mission fails 1 time in 50. The escape system saves the crew in 80% of failures. In how many flights is one crew lost?','flights',250,1,'Multiply the two chances.','1/50 × 1/5 = 1/250.'],
  ['Four people breathe 0.84 kg of oxygen each per day for 10 days. How much is that?','kilograms',33.6,.2,'People times days times rate.','4 × 10 × 0.84 = 33.6.'],
  ['A capsule of 9 t lands under parachutes at 7 m/s and stops in 0.35 m at a steady rate. How many g does the crew feel from the stop?','g',7.14,.1,'a = v²/(2d), then divide by 9.81.','49 / 0.7 = 70 m/s², which is 7.1 g.']
 ])
})();
