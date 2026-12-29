'use strict';
;(function(){
 const rad=Math.PI/180

 // One cylinder of the Juniper: bore 74 mm, stroke 87 mm, rod 140 mm, compression ratio 11.
 const J={bore:.074,stroke:.087,rod:.14,r:11}
 const area=Math.PI*J.bore**2/4,swept=area*J.stroke,clear=swept/(J.r-1)
 const drop=a=>{const R=J.stroke/2,s=R*Math.sin(a*rad);return R+J.rod-R*Math.cos(a*rad)-Math.sqrt(J.rod**2-s*s)}
 const vol=a=>clear+area*drop(a)
 // Pressure in bar over two turns: a filled-in textbook cycle, not a measurement.
 function pressure(a){
  const close=210,open=500,burnEnd=395
  if(a<close)return a<180?.95:.95+.12*(a-180)/30
  if(a<345)return 1.07*(vol(close)/vol(a))**1.32
  if(a<=burnEnd){const x=(a-345)/(burnEnd-345),b=(1-Math.cos(Math.PI*x))/2;return 1.07*(vol(close)/vol(a))**1.32*(1+3.1*b)}
  if(a<open)return pressure(burnEnd)*(vol(burnEnd)/vol(a))**1.28
  if(a<560)return pressure(open-.01)+(1.1-pressure(open-.01))*(1-Math.exp(-(a-open)/14))
  return 1.1
 }
 const strokes=[['Intake','The intake valve is open. The piston moves down and air flows in with the fuel.'],['Compression','Both valves are closed. The piston squeezes the mixture into the small space at the top.'],['Power','The mixture has burned. The hot gas pushes the piston down and turns the crank.'],['Exhaust','The exhaust valve is open. The piston pushes the burned gas out.']]
 let angle=0,timer=0
 function drawCylinder(){
  const a=angle%720,n=Math.floor(a/180)%4,p=pressure(a),y=70+drop(a)*1150,cx=170,cy=290,R=50,px=cx+R*Math.sin(a*rad),py=cy-R*Math.cos(a*rad)
  const lift=(from,to)=>a>from&&a<to?16*Math.sin(Math.PI*(a-from)/(to-from)):0
  const inn=lift(0,210),out=lift(500,720),burn=n===2||(a>350&&a<540)
  let s='<rect x="112" y="50" width="116" height="'+(y-50).toFixed(1)+'" fill="var(--'+(burn?'red':n===3?'muted':'neg')+')" opacity="'+(burn?.45:.22)+'"/>'
  s+='<path d="M112 50V212M228 50V212" stroke="var(--ink)" stroke-width="6"/><path d="M106 50H234" stroke="var(--ink)" stroke-width="6"/>'
  s+='<path d="M143 '+(24+inn)+'V'+(50+inn)+'M127 '+(53+inn)+'H159" stroke="var(--neg)" stroke-width="5"/><path d="M197 '+(24+out)+'V'+(50+out)+'M181 '+(53+out)+'H213" stroke="var(--red)" stroke-width="5"/><path d="M170 34V58" stroke="var(--muted)" stroke-width="4"/>'
  s+='<rect x="116" y="'+y.toFixed(1)+'" width="108" height="34" rx="4" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/>'+svgSeg(cx,y+20,px,py,'ink',7)+'<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="none" stroke="var(--line)" stroke-width="2"/>'+svgSeg(cx,cy,px,py,'red',7)+'<circle cx="'+cx+'" cy="'+cy+'" r="8" fill="var(--ink)"/><circle cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="7" fill="var(--ink)"/>'
  const X=q=>300+q*290/720,Y=v=>290-v*3.4
  let path='';for(let q=0;q<=720;q+=3)path+=(q?'L':'M')+X(q).toFixed(1)+' '+Y(pressure(q)).toFixed(1)
  s+=svgSeg(300,290,590,290,'muted',1.5)+[180,360,540].map(q=>svgSeg(X(q),60,X(q),290,'line',1)).join('')+'<path d="'+path+'" fill="none" stroke="var(--red)" stroke-width="3"/><circle cx="'+X(a).toFixed(1)+'" cy="'+Y(p).toFixed(1)+'" r="6" fill="var(--ink)"/>'+svgTag(300,40,'Pressure in the cylinder')+strokes.map((q,i)=>svgTag(X(i*180+90),314+i%2*25,q[0],i===n?'red':'muted','middle')).join('')
  $('#egCycle').innerHTML=s
  $('#egCycleRead').textContent=strokes[n][0]+', '+Math.round(a)+' degrees. '+strokes[n][1]+' Pressure '+round(p,1)+' bar, so the gas pushes on the piston with '+commas(Math.max(0,p-1)*1e5*area)+' N.'
 }
 function halt(){clearInterval(timer);timer=0;const b=$('#egCyclePlay');if(b)b.textContent='Turn the crank'}
 sliders('#egCycleVars',[['Crank angle over two turns (degrees)',0,720,5,40]],a=>{angle=a;drawCylinder()})
 $('#egCyclePlay').onclick=()=>{
  if(timer){halt();return}
  $('#egCyclePlay').textContent='Stop'
  timer=setInterval(()=>{angle=(angle+5)%720;$('#egCycleVarsParam0').value=angle;$('#egCycleVarsParam0Value').textContent=String(angle);drawCylinder()},50)
 }
 addEventListener('pagehide',halt)

 // Pressure and volume. An ideal Otto loop with a knock limit made for teaching.
 const ideal=(r,k)=>1-r**(1-k)
 function loop(r,p1,ron){
  const V=J.bore**2*Math.PI/4*J.stroke,v1=V*r/(r-1),v2=v1/r,T1=330,m=p1*1e5*v1/(287*T1)
  const k=1.3,cv=287/(k-1),q=43e6/15.7*.8,p2=p1*r**k,T2=T1*r**(k-1),T3=T2+q/cv,p3=p2*T3/T2,p4=p3*r**-k
  const work=m*q*ideal(r,k),limit=(10.2+.25*(ron-91))*p1**-.35
  return {v1,v2,p1,p2,p3,p4,k,work,imep:work/V/1e5,limit,knock:r>limit}
 }
 sliders('#egLoopVars',[['Compression ratio',6,18,.5,11],['Pressure when the valve closes (bar)',.4,2.4,.1,1],['Octane number of the fuel',87,102,1,95]],(r,p1,ron)=>{
  const c=loop(r,p1,ron),xs=Array.from({length:50},(_,i)=>c.v2+(c.v1-c.v2)*i/49),L=v=>v*1e6
  const down=[[L(c.v2),c.p2],...xs.map(v=>[L(v),c.p3*(c.v2/v)**c.k]),[L(c.v1),c.p1]]
  plotChart('#egLoop',[['Burned gas',down,'red'],['Squeezing',xs.map(v=>[L(v),c.p1*(c.v1/v)**c.k]),'neg']],[0,500,0,Math.ceil(c.p3/40)*40],'Volume above the piston (cm³)','Pressure (bar)',[])
  $('#egLoopRead').textContent='Of the heat released, '+Math.round(100*ideal(r,1.3))+'% becomes work in this ideal loop. One power stroke gives '+commas(c.work)+' J and the highest pressure is '+Math.round(c.p3)+' bar. '+(c.knock?'With this fuel the mixture would knock. The limit here is a ratio of about '+round(c.limit,1)+'.':'The fuel can take it. Knock begins at a ratio of about '+round(c.limit,1)+'.')
 })

 // Torque of the 1.5 liter engine. Mean pressures in bar.
 const Vd=4*swept
 const rub=n=>.6+.08*n+.018*n*n // n in thousands of turns per minute
 const fill=(n,tune)=>.93-.045*(n-tune)**2/(1+.06*(n-tune)**2)
 const mean=(n,kind)=>{
  const f=kind===0?fill(n,2.2):kind===1?fill(n,5.6):Math.max(fill(n,2.2),fill(n,5.6),fill(n,Math.max(2.2,Math.min(5.6,n))))
  const boost=kind===3?1+.75*Math.min(1,Math.max(0,(n-.9)/.9))*(n>4.8?1-.16*(n-4.8):1):1
  return 14.2*f*boost*(kind===3?.95:1)-rub(n)
 }
 const twist=(n,kind)=>mean(n,kind)*1e5*Vd/(4*Math.PI)
 let kindNow=0
 bank('#egTorquePick',['Tuned for low speed','Tuned for high speed','Variable valve timing','Variable timing and turbo'],i=>{
  kindNow=i
  sliders('#egTorqueVars',[['Engine speed (thousand rpm)',1,6.5,.1,3]],n=>{
   const xs=Array.from({length:56},(_,k)=>1+k*.1),T=twist(n,kindNow),P=x=>twist(x,kindNow)*x*1000*2*Math.PI/60/1000
   let best=xs.reduce((a,b)=>P(b)>P(a)?b:a),top=xs.reduce((a,b)=>twist(b,kindNow)>twist(a,kindNow)?b:a)
   plotChart('#egTorque',[['Torque (N·m)',xs.map(x=>[x,twist(x,kindNow)]),'red'],['Power (kW)',xs.map(x=>[x,P(x)]),'neg']],[1,6.5,0,280],'Engine speed (thousand rpm)','',[[n,T,'','red'],[n,P(n),'','neg']])
   $('#egTorqueRead').textContent='At '+commas(n*1000)+' rpm: '+Math.round(T)+' N·m and '+Math.round(P(n))+' kW. This engine reaches '+Math.round(twist(top,kindNow))+' N·m near '+commas(top*1000)+' rpm and '+Math.round(P(best))+' kW near '+commas(best*1000)+' rpm.'
  })
 })

 // Efficiency at a given power and engine speed.
 function burn(P,n){
  const b=P*1000*2/(Vd*n*1000/60)/1e5,max=mean(n,2),load=b/max
  if(load>1)return null
  const pump=.75*(1-load),eta=.4*b/(b+rub(n)+pump)*(load>.9?1-.6*(load-.9):1)
  return {b,eta,litres:P/eta/8.9,load}
 }
 sliders('#egMapVars',[['Power the car needs (kW)',3,80,1,12],['Engine speed (thousand rpm)',1,6.5,.1,4]],(P,n)=>{
  const c=burn(P,n),xs=Array.from({length:111},(_,i)=>1+i*.05),pts=xs.map(x=>[x,(burn(P,x)?.eta??NaN)*100]).filter(p=>Number.isFinite(p[1])),best=pts.length?pts.reduce((a,b)=>b[1]>a[1]?b:a):null
  plotChart('#egMap',[['Efficiency at this power',pts,'red']],[1,6.5,0,40],'Engine speed (thousand rpm)','Efficiency (%)',c?[[n,c.eta*100,'now','ink']]:[])
  $('#egMapRead').textContent=c?'Load '+Math.round(c.load*100)+'% of what the engine can give at this speed. Efficiency '+Math.round(c.eta*100)+'%, fuel '+round(c.litres,1)+' liters an hour. The best for this power is '+Math.round(best[1])+'%, near '+commas(best[0]*1000)+' rpm.':'The engine cannot give '+P+' kW at this speed. Shift down so that it turns faster.'
 })

 // Raw exhaust and what a warm three-way catalyst leaves of it. Shapes only.
 function gases(x){
  const s=(v,c,w)=>1/(1+Math.exp(-(v-c)/w))
  const co=Math.max(.06,1-(x-.8)/.215),hc=Math.max(.25,.25+3.2*(x-1.1)**2*(x>1.1?7:1)),nox=Math.exp(-(((x-1.05)/.11)**2))
  return {co,hc,nox,co2:co*(1-.985*s(x,.988,.0035)),hc2:hc*(1-.975*s(x,.984,.004)),nox2:nox*(1-.985*s(-x,-1.006,.0025))}
 }
 sliders('#egLamVars',[['Air compared with the exact need, λ',.85,1.2,.005,1.05]],x=>{
  const c=gases(x),xs=Array.from({length:141},(_,i)=>.85+i*.0025)
  plotChart('#egLam',[['CO',xs.map(v=>[v,100*gases(v).co2]),'neg'],['Unburned fuel',xs.map(v=>[v,100*gases(v).hc2]),'muted'],['NOx',xs.map(v=>[v,100*gases(v).nox2]),'red']],[.85,1.2,0,100],'λ','After the catalyst (scale 0 to 100)',[])
  const n=v=>round(100*v,0)
  $('#egLamRead').textContent='Carbon monoxide '+n(c.co)+' before and '+n(c.co2)+' after the catalyst. Unburned fuel '+n(c.hc)+' and '+n(c.hc2)+'. Nitrogen oxides '+n(c.nox)+' and '+n(c.nox2)+'. '+(x<.985?'Too little oxygen is left to burn the first two.':x>1.005?'Oxygen is left over, so the catalyst no longer takes it from the nitrogen oxides.':'All three are low. This is the window.')
 })

 // Shaking forces, in units of one piston's mass × crank radius × (turning rate)².
 const layouts=[
  ['One cylinder',[[0,0,0]],720],['Inline 2',[[0,0,0],[360,0,1]],360],['Inline 3',[[0,0,0],[120,0,1],[240,0,2]],240],['Inline 4',[[0,0,0],[180,0,1],[180,0,2],[0,0,3]],180],['Inline 6',[[0,0,0],[120,0,1],[240,0,2],[240,0,3],[120,0,4],[0,0,5]],120],['Flat 4',[[0,-90,0],[180,90,.4],[180,-90,1.4],[0,90,1.8]],180],['V8 at 90°',[0,1,2,3].flatMap(i=>[-45,45].map(b=>[[0,90,270,180][i],b,i])),90]
 ]
 const LAM=.31
 function shake(cyl,th){
  let f1=[0,0],f2=[0,0],m=[0,0];const mid=cyl.reduce((s,c)=>s+c[2],0)/cyl.length
  for(const [phase,bank,z] of cyl){
   const a=(th+phase-bank)*rad,u=[Math.sin(bank*rad),Math.cos(bank*rad)],one=Math.cos(a),two=LAM*Math.cos(2*a)
   for(let i=0;i<2;i++){f1[i]+=one*u[i];f2[i]+=two*u[i];m[i]+=(one+two)*u[i]*(z-mid)}
  }
  return [f1,f2,m]
 }
 const peak=(cyl,k)=>{let top=0;for(let a=0;a<360;a+=2)top=Math.max(top,Math.hypot(...shake(cyl,a)[k]));return top<1e-9?0:top}
 bank('#egBalPick',layouts.map(l=>l[0]),i=>{
  const [name,cyl,gap]=layouts[i],xs=Array.from({length:121},(_,k)=>k*3),across=name==='Flat 4'?0:1
  plotChart('#egBal',[['Once a turn',xs.map(a=>[a,shake(cyl,a)[0][across]]),'neg'],['Twice a turn',xs.map(a=>[a,shake(cyl,a)[1][across]]),'red']],[0,360,-2.2,2.2],'Crank angle (degrees)','Force left over',[])
  const [a,b,c]=[0,1,2].map(k=>peak(cyl,k)),show=v=>v<.005?'none':round(v,2)
  $('#egBalRead').textContent=name+'. Shaking once a turn: '+show(a)+'. Twice a turn: '+show(b)+'. Rocking end to end: '+show(c)+'. A power stroke comes every '+gap+' degrees.'
 },3)

 // First sizing of a four-stroke engine.
 sliders('#egSizeVars',[['Power wanted (kW)',5,300,5,75],['Speed at that power (thousand rpm)',2,9,.1,5.5],['Mean pressure, BMEP (bar)',6,26,.5,11],['Cylinders',1,8,1,4],['Stroke divided by bore',.7,1.4,.05,1.15]],(P,n,b,z,k)=>{
  const V=P*1000*2/(b*1e5*n*1000/60),one=V/z,B=(4*one/(Math.PI*k))**(1/3),S=k*B,up=2*S*n*1000/60,A=Math.PI*B*B/4
  const peakP=7*b,gas=peakP*1e5*A,m=.45*(B/.074)**3,inert=m*S/2*(n*1000*2*Math.PI/60)**2*1.31
  $('#egSizeRead').innerHTML='<b>'+round(V*1000,2)+' liters</b> in all. Each cylinder has a bore of '+Math.round(B*1000)+' mm and a stroke of '+Math.round(S*1000)+' mm. The piston averages <b>'+round(up,1)+' m/s</b>. Burning gas at about '+Math.round(peakP)+' bar pushes on it with '+round(gas/1000,1)+' kN, and stopping it at the top takes '+round(inert/1000,1)+' kN. '+(up>25?'That piston speed belongs in a racing engine that is rebuilt often. Turn more slowly, shorten the stroke or use more cylinders.':up>20?'The piston speed is high for an engine that should last.':up<9?'The engine is lightly stressed. It will last, and it will be large and heavy for its power.':'The piston speed is reasonable for a road engine.')+(b>14?' This mean pressure needs a turbocharger or another blower.':'')+(one>.0007?' Large cylinders burn slowly and knock more easily with gasoline.':one<.0002?' Small cylinders lose much of their heat to the walls.':'')
 })

 // Assembly. Each job names the jobs that must come first and why.
 const jobs=[
  ['Measure and clean every part',[],''],
  ['Lay in bearings and crankshaft',[0],'Dirt under a bearing or a wrong size would ruin the crankshaft within minutes. Measure and clean first.'],
  ['Fit pistons and rods',[1],'The rods clamp onto the crankshaft, so the crankshaft has to be in place.'],
  ['Bolt on the cylinder head',[2],'The head closes the cylinders. The pistons go in from that side.'],
  ['Set the valve timing',[3],'The camshafts sit in the head, and the chain joins them to the crankshaft. Fit the head first.'],
  ['Fit oil pump and oil pan',[2],'You still need to reach the rod bolts from below. Fit the pistons first.'],
  ['Turn the crank twice by hand',[4],'This test is for the timing. Set the timing first.'],
  ['Pump oil through the engine',[5],'There is no pump and no pan yet, so the oil has nowhere to come from.'],
  ['Start it',[6,7],'Two checks are missing. Turn it by hand so that no valve hits a piston, and fill the bearings with oil.']
 ]
 let done=[]
 const jobView=[3,7,0,5,8,1,6,2,4]
 function showJobs(text){
  jobView.forEach(i=>{const b=$('#egJob'+i);b.setAttribute('aria-pressed',String(done.includes(i)))})
  $('#egBuildRead').textContent=text+(done.length?' Done so far: '+done.map((j,k)=>(k+1)+'. '+jobs[j][0]).join(' ')+'.':'')
 }
 $('#egBuild').innerHTML=jobView.map(i=>'<button type="button" id="egJob'+i+'">'+jobs[i][0]+'</button>').join('')
 jobView.forEach(i=>$('#egJob'+i).onclick=()=>{
  if(done.includes(i))return showJobs('That is already done.')
  if(!jobs[i][1].every(j=>done.includes(j)))return showJobs('Not yet. '+jobs[i][2])
  done.push(i);showJobs(done.length===jobs.length?'It runs.':'Right.')
 })
 $('#egBuildReset').onclick=()=>{done=[];showJobs('Choose the first job.')}
 showJobs('Choose the first job.')

 // A turbofan calculated station by station. Cold gas 1005 J/kg K, hot gas 1150.
 function jet(M,h,opr,T4,bpr){
  const T0=288.15-6.5*h,p0=(T0/288.15)**5.2559,a=Math.sqrt(1.4*287*T0),V0=M*a,T2=T0*(1+.2*M*M),p2=p0*(1+.2*M*M)**3.5*.99
  const cp=1005,ch=1150,e=.9,xc=.2857/e,xt=.2482*e
  const T3=T2*opr**xc,p3=p2*opr
  if(T3>T4-60)return null
  const f=(ch*T4-cp*T3)/(43e6*.995-ch*T4)
  const run=fpr=>{
   const T13=T2*fpr**xc,need=(cp*(T3-T2)+bpr*cp*(T13-T2))/(.99*(1+f)*ch),T5=T4-need
   if(T5<T0*1.02)return null
   const p5=p3*.95*(T5/T4)**(1/xt)
   if(p5<=p0*1.001)return null
   const V9=Math.sqrt(2*ch*T5*(1-(p0/p5)**.2482)*.98),V19=bpr?Math.sqrt(Math.max(0,2*cp*T13*(1-(p0/(p2*fpr*.98))**.2857)*.98)):0
   return {T13,T5,V9,V19,fpr}
  }
  let r=run(1)
  if(bpr){let lo=1.03,hi=4.5;for(let i=0;i<50;i++){const m=(lo+hi)/2,c=run(m);if(!c||c.V19>.8*c.V9)hi=m;else lo=m}r=run(lo)}
  if(!r)return null
  const thrust=((1+f)*r.V9-V0+bpr*(r.V19-V0))/(1+bpr),gain=((1+f)*r.V9**2-V0**2+bpr*(r.V19**2-V0**2))/2
  if(thrust<=0)return null
  const heat=f*43e6
  return {...r,V0,T2,T3,T4,f,thrust,sfc:f/(1+bpr)/thrust*1e6,core:gain/heat,push:thrust*(1+bpr)*V0/gain,all:thrust*(1+bpr)*V0/heat}
 }
 sliders('#egJetVars',[['Pressure ratio',5,60,1,40],['Gas temperature after burning (K)',1100,2000,20,1700],['Bypass ratio',0,14,.5,9],['Flight Mach number',0,.9,.05,.8],['Altitude (km)',0,11,.5,11]],(o,t,b,M,h)=>{
  const c=jet(M,h,o,t,b)
  if(!c){$('#egJet').innerHTML=svgTag(310,150,'No useful thrust','muted','middle');$('#egJetRead').textContent='This engine cannot run. The gas after burning is not hot enough to drive the compressor and the fan.';return}
  const rows=[['Inlet',c.T2,'neg'],['Compressed',c.T3,'neg'],['Burned',c.T4,'red'],['After turbine',c.T5,'red']]
  $('#egJet').innerHTML=rows.map(([n,T,col],i)=>{const y=26+i*48;return svgTag(150,y+19,n,'ink','end')+'<rect x="162" y="'+y+'" width="'+(T*.18).toFixed(1)+'" height="26" rx="3" fill="var(--'+col+')"/>'+svgTag(172+T*.18,y+19,Math.round(T)+' K','muted')}).join('')
  $('#egJetRead').textContent='The core jet leaves at '+Math.round(c.V9)+' m/s'+(b?' and the fan air at '+Math.round(c.V19)+' m/s':'')+'. Each kilogram of air per second gives '+Math.round(c.thrust)+' N of thrust. Making a newton for one second takes '+round(c.sfc,1)+' mg of fuel. '+(M?'Turning heat into jet energy: '+Math.round(c.core*100)+'%. Turning that into push: '+Math.round(c.push*100)+'%. Together: '+Math.round(c.all*100)+'%.':'Standing still, the engine does no useful work on the airplane.')
 })

 // Five breakdowns. Fuel, air, spark, squeeze, timing.
 const faults=[
  ['The engine turns over at normal speed but does not start. There is a strong smell of fuel, and a spark tester shows no spark on any cylinder.',['Fuel','Spark','Compression'],1,'Fuel arrives, so look at what all cylinders share in the ignition, such as the crank position sensor, the main fuse and the wiring.'],
  ['The engine runs roughly. A pressure gauge screwed into the spark plug holes shows 12, 12, 4 and 12 bar.',['Fuel','Spark','Compression'],2,'One cylinder leaks. A valve that does not close, a broken ring or a blown gasket would do it. A leak test shows where the air escapes.'],
  ['It idles well and lacks power on hills. The computer adds more fuel than usual and still reports a lean mixture at full load.',['Fuel','Spark','Compression'],0,'At full load the engine needs the most fuel. A weak pump or a clogged filter can feed idle but not full power.'],
  ['The engine rattles sharply when it pulls hard on a hot day. The noise stops with fuel of higher octane.',['Knock','Low oil pressure','A slack belt'],0,'Heat and load bring the last part of the mixture close to exploding by itself. Check for carbon deposits, an overheated engine and the wrong fuel.'],
  ['The oil warning light comes on at idle when the engine is hot. The oil level is correct.',['Ignore it until the next service','Stop the engine and measure the oil pressure','Add thicker oil and drive on'],1,'Bearings float on oil. Without pressure they touch and fail within minutes. A gauge tells you whether the pump, the bearings or the sensor is at fault.']
 ]
 let caseNo=0
 function showFault(){
  const [text,options,right,why]=faults[caseNo]
  $('#egFaultText').textContent='Case '+(caseNo+1)+' of '+faults.length+'. '+text;$('#egFaultRead').textContent='Choose what to look at first.'
  bank('#egFaultPick',options,i=>{$('#egFaultRead').textContent=(i===right?'Yes. ':'Not the best first step. ')+why},-1)
 }
 $('#egFaultNext').onclick=()=>{caseNo=(caseNo+1)%faults.length;showFault()}
 showFault()

 practice('#egPractice',[
  ['A four-cylinder engine has a bore of 80 mm and a stroke of 90 mm. What is its displacement?','liters',1.81,.02,'Multiply the area of one piston by the stroke, then by the number of cylinders.','π/4 × 8² × 9 = 452 cm³ for one cylinder, and 1,810 cm³ for four.'],
  ['An engine gives 160 N·m at 4,500 rpm. What is its power?','kW',75.4,.8,'Power is torque times the turning rate in radians per second. One turn is 2π radians.','4,500 rpm is 471 radians per second. 160 × 471 = 75,400 W.'],
  ['What is the ideal efficiency of an Otto cycle with a compression ratio of 9, using the exponent 0.4 for cold air?','%',58.5,.6,'Use 1 − 1/r to the power 0.4.','9 to the power 0.4 is 2.41. 1 − 1/2.41 = 0.585.'],
  ['An engine delivers 30 kW and burns 8.4 liters of gasoline an hour. A liter holds 8.9 kWh. What is its efficiency?','%',40.1,.6,'Divide the power delivered by the power in the fuel.','8.4 × 8.9 = 74.8 kW of fuel. 30/74.8 = 40.1%.'],
  ['The stroke is 90 mm and the engine turns at 6,000 rpm. What is the mean piston speed?','m/s',18,.1,'The piston covers two strokes in each turn.','2 × 0.09 × 100 turns per second = 18 m/s.'],
  ['An engine of 2.0 liters gives 200 N·m. What is its mean pressure, BMEP?','bar',12.6,.2,'BMEP is 4π times torque divided by displacement.','4π × 200 / 0.002 = 1,257,000 Pa = 12.6 bar.'],
  ['A jet engine takes in 400 kg of air a second in flight at 240 m/s and sends it out at 390 m/s. What is the thrust? Ignore the fuel.','kN',60,.5,'Thrust is the mass flow times the gain in speed.','400 × (390 − 240) = 60,000 N.'],
  ['What is the efficiency of the push in the last problem?','%',76.2,.7,'Use 2V / (V + V out).','480 / 630 = 76.2%.']
 ])
})();
