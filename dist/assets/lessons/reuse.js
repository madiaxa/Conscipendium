'use strict';
;(function(){
 const g0=9.80665,Re=6371000,rad=Math.PI/180
 // Standard-atmosphere layers to 86 km, then a thin exponential tail.
 const layers=[[0,288.15,-.0065,101325],[11000,216.65,0,22632],[20000,216.65,.001,5474.9],[32000,228.65,.0028,868.02],[47000,270.65,0,110.91],[51000,270.65,-.0028,66.94],[71000,214.65,-.002,3.9564]]
 function air(h){
  if(h>84000){const rho=7e-6*Math.exp(-(h-84000)/6200);return {T:187,p:rho*287*187,rho}}
  let L=layers[0];for(const l of layers)if(h>=l[0])L=l
  const [b,T0,a,p0]=L,T=T0+a*(h-b),p=a?p0*(T/T0)**(-g0/(287.053*a)):p0*Math.exp(-g0*(h-b)/(287.053*T0))
  return {T,p,rho:p/(287.053*T)}
 }
 // The first stage of the Tern, an invented rocket, falling engines first.
 const stage={dry:28e3,T:858e3,Ae:.79,isp:311,A:10.75},flow=stage.T/(stage.isp*g0)
 const cd=M=>M<.8?1:M<1.2?1+.7*(M-.8)/.4:M<3?1.7-.2*(M-1.2)/1.8:1.5
 const push=p=>stage.T-stage.Ae*p,dragOf=(a,v)=>.5*a.rho*v*v*stage.A*cd(v/Math.sqrt(1.4*287*a.T))

 // What does a flight cost? All prices are invented, in millions of dollars.
 const spend={stage:40,rest:25,fixed:150,load:16.5}
 sliders('#ruCostVars',[['Flights of each first stage',1,40,1,10],['Work between flights ($ million)',1,30,1,5],['Payload given up (%)',0,60,1,20],['Launches in a year',2,60,1,20]],(n,fix,lost,N)=>{
  const once=spend.stage+spend.rest+spend.fixed/N,again=k=>spend.stage/k+(k>1?fix*(k-1)/k:0)+spend.rest+spend.fixed/N,load=spend.load*(1-lost/100),old=once/spend.load,per=k=>again(k)/load,pts=Array.from({length:40},(_,i)=>[i+1,per(i+1)]),top=Math.ceil(Math.max(per(1),old)*1.05)
  let even=0;for(let k=1;k<=200&&!even;k++)if(per(k)<=old)even=k
  plotChart('#ruCost',[['Reused',pts,'red'],['Thrown away',[[1,old],[40,old]],'neg']],[1,40,0,top],'Flights of each first stage','Cost of a ton in orbit ($ million)',[[n,per(n),'','red']])
  $('#ruCostRead').textContent='A flight costs $'+round(again(n),1)+' million instead of $'+round(once,1)+' million, and carries '+round(load,1)+' t instead of '+round(spend.load,1)+' t. A ton costs $'+round(per(n),2)+' million instead of $'+round(old,2)+' million. '+(even?even===1?'Reuse is cheaper for each ton from the first flight.':'Counted for each ton, reuse pays from flight '+even+' of the same stage.':'Counted for each ton, reuse never pays with these settings.')
 })

 // The way back, flown in a plane over a flat Earth that turns with the air.
 const trips=[{name:'Land on a ship at sea',x:93570,h:65037,vx:2204,vy:892,fuel:20e3,goal:610,boost:0,entry:400},{name:'Fly back to the launch site',x:60000,h:52950,vx:1656,vy:872,fuel:58e3,goal:0,boost:2000,entry:300}]
 function back(s,boost,entry,glide){
  let {x,h,vx,vy,fuel}=s,t=0,m=stage.dry+fuel,maxq=0,maxg=0,heat=0,path=[[x/1000,h/1000]],marks={},b=boost,e=entry
  const dt=.2
  while(h>4000&&t<900){
   const a=air(h),v=Math.hypot(vx,vy),D=dragOf(a,v)/m;let T=0,ux=0,uy=0
   if(t>12&&b>0&&fuel>0){T=3;ux=-1;b-=3*push(a.p)/m*dt;if(!marks.turn)marks.turn=[x/1000,h/1000]}
   else if(vy<0&&h<60000&&e>0&&fuel>0){T=3;ux=-vx/v;uy=-vy/v;e-=3*push(a.p)/m*dt;if(!marks.entry)marks.entry=[x/1000,h/1000]}
   const F=T*push(a.p)/m,k=T?.15:1,L=T?0:glide*.5*a.rho*v*v*stage.A/m,g=g0*(Re/(Re+h))**2
   vx+=(F*ux-k*D*vx/v-L*vy/v)*dt;vy+=(F*uy-k*D*vy/v+L*vx/v-g)*dt;x+=vx*dt;h+=vy*dt;t+=dt;fuel=Math.max(0,fuel-T*flow*dt);m=stage.dry+fuel
   maxq=Math.max(maxq,.5*a.rho*v*v);maxg=Math.max(maxg,k*D/g0);heat=Math.max(heat,Math.sqrt(a.rho)*v**3)
   if(Math.round(t/dt)%10===0)path.push([x/1000,h/1000])
  }
  // The last four kilometers are nearly straight.
  x+=vx/Math.max(1,-vy)*h*.6;path.push([x/1000,0])
  return {x:x/1000,v:Math.hypot(vx,vy),t,fuel,maxq,maxg,heat,path,marks,dry:b>1||e>1}
 }
 function showTrip(i){
  const s=trips[i],bare=back(trips[0],0,0,0).heat
  sliders('#ruBackVars',[['Turning burn (m/s)',0,2600,10,s.boost],['Entry burn (m/s)',0,1200,20,s.entry],['Glide (− short, + long)',-10,10,1,0]],(b,e,c)=>{
   const r=back(s,b,e,c*.025),miss=r.x-s.goal,x0=Math.min(0,Math.floor(r.x/20)*20),x1=i?Math.max(140,Math.ceil(r.x/20)*20):660,marks=[[s.x/1000,s.h/1000,'separation','ink'],[s.goal,0,i?'launch site':'ship','neg']]
   if(r.marks.entry)marks.push([...r.marks.entry,'entry burn','ink'])
   plotChart('#ruBack',[['Path of the stage',r.path,'red']],[x0,x1,0,120],'Distance from the launch site (km)','Height (km)',marks)
   const near=Math.abs(miss)<1,ready=r.fuel>=6000
   $('#ruBackRead').textContent='It comes down '+(near?'less than 1 km from':round(Math.abs(miss),1)+' km '+(miss<0?(i?'behind':'short of'):(i?'away from':'beyond')))+' the '+(i?'launch site':'ship')+'. Four kilometers up it still moves at '+commas(r.v)+' m/s and has '+round(r.fuel/1000,1)+' t of propellant. '+(r.dry?'The tanks ran dry during a burn. ':ready?'That is enough for a landing burn. ':'A landing burn needs about 6 t, so it would crash. ')+'Strongest air pressure '+commas(r.maxq/1000)+' kPa, strongest braking '+round(r.maxg,1)+' g, greatest heating '+commas(100*r.heat/bare)+'% of a fall without burns. '+(near&&ready?r.heat>.4*bare?'The heating is still too strong for the engine section. Keep it at or below 40%.':r.maxq>15e4?'The air pressure is still too strong. Keep it at or below 150 kPa.':'This stage can land.':'')
  })
 }
 bank('#ruBackPick',trips.map(t=>t.name),showTrip)

 // Five hundred landings with chance errors. The same random numbers are used each time.
 const bell=(()=>{let a=20261222;const u=()=>{a=(a*1664525+1013904223)%4294967296;return (a+.5)/4294967296};return Array.from({length:500},()=>Array.from({length:6},()=>Math.sqrt(-2*Math.log(u()))*Math.cos(2*Math.PI*u())))})()
 sliders('#ruFunnelVars',[['Surprise in the wind (m/s)',0,20,1,5],['Fins can shift the fall by (m)',0,5000,100,3000],['Landing burn can shift it by (m)',0,300,10,100],['Error of the measured position (m)',.5,30,.5,1]],(wind,fins,burn,nav)=>{
  const trim=(x,y,reach)=>{const d=Math.hypot(x,y),k=d>reach?(d-reach)/d:0;return [x*k,y*k]}
  let good=0,deck=0,dots='',far=0,free=0
  for(const n of bell){
   const s=Math.hypot(700,60*wind);let x=n[0]*s,y=n[1]*s;if(Math.hypot(x,y)<26)free++
   ;[x,y]=trim(x,y,fins);const s2=Math.hypot(12,3*wind,nav);x+=n[2]*s2;y+=n[3]*s2
   ;[x,y]=trim(x,y,burn);const s3=Math.hypot(1.5,nav);x+=n[4]*s3;y+=n[5]*s3
   const d=Math.hypot(x,y);if(d<=10)good++;if(Math.max(Math.abs(x),Math.abs(y))<=26)deck++
   if(Math.abs(y)<=48&&Math.abs(x)<=95)dots+='<circle cx="'+(310+x*3.1).toFixed(1)+'" cy="'+(166+y*3.1).toFixed(1)+'" r="3" fill="var(--red)" fill-opacity=".55"/>';else far++
  }
  $('#ruFunnel').innerHTML='<rect x="'+(310-26*3.1)+'" y="'+(166-26*3.1)+'" width="'+52*3.1+'" height="'+52*3.1+'" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><circle cx="310" cy="166" r="31" fill="none" stroke="var(--neg)" stroke-width="3" stroke-dasharray="7 5"/>'+dots+svgTag(10,24,'Deck, 52 m wide','ink')+svgTag(10,54,'Ring, 10 m','neg')+svgTag(610,24,far+' of 500 outside this view',far?'red':'muted','end')
  $('#ruFunnelRead').textContent=round(good/5,1)+'% come down within 10 m of the center, and '+round(deck/5,1)+'% on the deck. Without any steering '+round(free/5,1)+'% would have hit it by luck. '+(good/5>=99?'This meets the goal of 99% within 10 m.':deck/5>=99?'Nearly all reach the deck, but not close enough to its center.':'Find the first link in the chain that is too weak for the errors that reach it.')
 })

 // The landing burn, straight down from 6 km.
 const top=6000,speed0=358
 function drop(rule,{real=1,delay=0,fuel=9000,n=1}={}){
  let h=top,v=speed0,m=stage.dry+fuel,t=0,lit=null,used=0,maxg=0,path=[[v,h]];const dt=.02
  while(h>0&&t<120){
   const a=air(h),D=dragOf(a,v)
   let th=rule(h,v,m,a);if(th>0&&lit===null)lit=t
   const on=lit!==null&&t>=lit+delay&&used<fuel;if(!on)th=0
   const T=n*push(a.p)*th*real,acc=(T+(on?.4:1)*D)/m;if(on)maxg=Math.max(maxg,acc/g0)
   v-=(acc-g0)*dt;h-=v*dt;t+=dt;const b=n*flow*th*dt;used+=b;m-=b
   if(Math.round(t/dt)%10===0)path.push([v,Math.max(0,h)])
   if(v<=0&&h>0)return {stop:h,v:0,used,burn:t-lit,maxg,path}
  }
  path.push([v,0]);return {stop:0,v,used,burn:lit===null?0:t-lit,maxg,path,dry:used>=fuel}
 }
 function start(th,o){let lo=0,hi=top;for(let i=0;i<30;i++){const mid=(lo+hi)/2;drop(h=>h<=mid?th:0,o).stop>0?hi=mid:lo=mid}return hi}
 let lightN=1,lightV=[2500,100]
 function showLight(){
  const [ig,p]=lightV,r=drop(h=>h<=ig?p/100:0,{n:lightN}),best=start(p/100,{n:lightN})
  plotChart('#ruLight',[['Fall and burn',r.path,'red']],[0,400,0,top],'Speed (m/s)','Height (m)',[[0,0,'goal','neg']])
  $('#ruLightRead').textContent=(r.stop>4?'It stops '+commas(r.stop)+' m above the deck. The push is greater than the weight, so it would climb again. You lit the engine too early.':r.v>4?'It hits the deck at '+commas(r.v)+' m/s. '+(ig<best||best>=top-1?best>=top-1?'This push is too weak to stop from 6 km.':'You lit the engine too late.':''):'It reaches the deck at '+round(r.v,1)+' m/s. That is a landing.')+' The burn lasted '+round(r.burn,1)+' s, used '+round(r.used/1000,1)+' t and pressed with up to '+round(r.maxg,1)+' g.'
 }
 sliders('#ruLightVars',[['Light the engine at (m)',300,5500,10,2500],['Push (% of full)',40,100,5,100]],(...v)=>{lightV=v;showLight()})
 bank('#ruLightPick',['One engine','Three engines'],i=>{lightN=i?3:1;showLight()})

 // A fixed plan compared with a rule that looks at height and speed all the time.
 const plan=start(.7,{n:3})
 sliders('#ruLoopVars',[['Real push compared with the plan (%)',80,110,1,96],['Engine answers late by (s)',0,1,.05,.2]],(real,late)=>{
  const o={real:real/100,delay:late,n:3},fixed=drop(h=>h<=plan?.7:0,o);let lit=false
  const loop=drop((h,v,m,a)=>{const want=(v*v-4)/(2*Math.max(h,.5)),th=(m*(want+g0)-.4*dragOf(a,v))/(3*push(a.p));if(h<=plan)lit=true;return lit?Math.max(.4/3,Math.min(1,th)):0},o)
  plotChart('#ruLoop',[['Looking',loop.path,'red'],['Fixed plan',fixed.path,'neg']],[0,300,0,1500],'Speed (m/s)','Height (m)',[[0,0,'','ink']])
  const say=r=>r.stop>4?'stops '+commas(r.stop)+' m too high':r.v>5.4?'hits the deck at '+commas(r.v)+' m/s':'touches down at '+round(r.v,1)+' m/s'
  $('#ruLoopRead').textContent='The fixed plan '+say(fixed)+'. The stage that looks and corrects '+say(loop)+'.'
 })

 // Sideways and down at once, with a quadratic acceleration law.
 sliders('#ruDivertVars',[['Sideways distance to the target (m)',0,900,10,200],['Height (m)',500,3000,50,1500],['Speed down (m/s)',60,250,5,180],['Time until touchdown (s)',6,40,.5,17]],(X,H,V,T)=>{
  const m=32e3,law=(r,v,vf,af)=>{const A=-12*r/T**2-6*(v+vf)/T+af,p=vf-v-A*T,q=af-A,c2=(q*T/2-p)/(T**3/6),c1=(q-c2*T*T)/T;return [A,c1,c2]},[a0,a1,a2]=law(-X,0,0,0),[b0,b1,b2]=law(H,-V,-1,1)
  let tilt=0,hi=0,lo=9,under=false;const pts=[]
  for(let i=0;i<=120;i++){const t=T*i/120,x=-X+a0*t*t/2+a1*t**3/6+a2*t**4/12,y=H-V*t+b0*t*t/2+b1*t**3/6+b2*t**4/12,ax=a0+a1*t+a2*t*t,ay=b0+b1*t+b2*t*t+g0,F=m*Math.hypot(ax,ay)/778e3;pts.push([x,Math.max(0,y)]);tilt=Math.max(tilt,ay>0?Math.atan2(Math.abs(ax),ay)/rad:180);hi=Math.max(hi,F);lo=Math.min(lo,ay<0?0:F);if(y<-1)under=true}
  plotChart('#ruDivert',[['Path',pts,'red']],[-1000,100,0,3000],'Sideways (m)','Height (m)',[[0,0,'target','neg']])
  const bad=[];if(under)bad.push('the path goes through the ground');if(tilt>15)bad.push('the stage must lean '+(tilt>90?'past the horizontal':commas(tilt)+'°')+', and the limit is 15°');if(hi>1.005)bad.push('it needs '+commas(100*hi)+'% of one engine’s push');if(lo<.4)bad.push('at one moment it needs '+commas(100*lo)+'%, less than the engine’s lowest setting of 40%')
  $('#ruDivertRead').textContent=bad.length?'This plan cannot be flown: '+bad.join(', and ')+'.':'This plan can be flown. The stage leans up to '+round(tilt,1)+'°, and the engine runs between '+commas(100*lo)+'% and '+commas(100*hi)+'%.'
 })

 // Land the stage by hand.
 let sim,frame=0,last=0
 function resetFly(){sim={x:-110,h:2400,u:10,v:-190,fuel:8000,tilt:0,want:0,power:0,over:false};stopFly();$('#ruFlyPower').value='0';$('#ruFlyTilt').value='0';$('#ruFlyPowerValue').textContent='off';$('#ruFlyTiltValue').textContent='0°';drawFly();$('#ruFlyRead').textContent='The engine is off. Watch the needed push. Light the engine when it comes near 75%, then keep the engine close to the needed value.'}
 function needed(s){const m=stage.dry+s.fuel,a=air(Math.max(0,s.h)),v=-s.v;return v<=0?0:100*(m*((v*v-1)/(2*Math.max(.5,s.h))+g0)-.4*dragOf(a,v))/push(a.p)}
 function stepFly(s,dt){
  s.tilt+=Math.max(-6*dt,Math.min(6*dt,s.want-s.tilt))
  const a=air(Math.max(0,s.h)),m=stage.dry+s.fuel,on=s.power>=40&&s.fuel>0,F=on?push(a.p)*s.power/100/m:0,b=s.tilt*rad,V=Math.hypot(s.u-6,s.v),D=(on?.4:1)*dragOf(a,V)/m
  s.u+=(F*Math.sin(b)-D*(s.u-6)/Math.max(1,V))*dt;s.v+=(F*Math.cos(b)-D*s.v/Math.max(1,V)-g0)*dt;if(on)s.fuel=Math.max(0,s.fuel-flow*s.power/100*dt);s.x+=s.u*dt;s.h+=s.v*dt;if(s.h<=0){s.h=0;s.over=true}
  return s
 }
 function judge(s){
  const bad=[];if(-s.v>5)bad.push('down at '+round(-s.v,1)+' m/s, over the limit of 5');if(Math.abs(s.u)>2)bad.push('sideways at '+round(Math.abs(s.u),1)+' m/s, over the limit of 2');if(Math.abs(s.tilt)>5)bad.push('leaning '+round(Math.abs(s.tilt),0)+'°, over the limit of 5');if(Math.abs(s.x)>22)bad.push(commas(Math.abs(s.x))+' m from the center, off the deck')
  return bad.length?'The landing failed: '+bad.join(', ')+'. Reset and try again.':'Landed at '+round(-s.v,1)+' m/s, '+round(Math.abs(s.x),1)+' m from the center, with '+commas(s.fuel)+' kg of propellant left.'
 }
 function drawFly(){
  const s=sim,span=s.h>700?2800:s.h>200?800:240,k=250/span,X=x=>310+x*k*1.4,Y=h=>262-h*k,size=Math.max(26,Math.min(90,41*k*1.6)),n=needed(s),L=s.power>=40&&s.fuel>0&&!s.over?size*.8*s.power/100:0
  $('#ruFly').innerHTML='<path d="M0 270H620V330H0Z" fill="var(--soft)"/><path d="M0 270H620" stroke="var(--neg)" stroke-width="3"/><rect x="'+(X(-26)).toFixed(1)+'" y="262" width="'+(52*k*1.4).toFixed(1)+'" height="10" fill="var(--ink)"/><g transform="translate('+X(s.x).toFixed(1)+' '+Y(s.h).toFixed(1)+') rotate('+s.tilt.toFixed(1)+')"><path d="M-5 0L0 '+L.toFixed(1)+'L5 0Z" fill="var(--red)"/><path d="M-4 0V'+(-size).toFixed(1)+'H4V0Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/><path d="M-10 '+(-size+4).toFixed(1)+'H10M-4 -2L-10 2M4 -2L10 2" stroke="var(--ink)" stroke-width="2.5"/></g>'+svgTag(12,26,'Height '+commas(s.h)+' m')+svgTag(12,54,'Down '+round(-s.v,0)+' m/s',-s.v>5&&s.h<30?'red':'ink')+svgTag(608,26,'Off center '+commas(s.x)+' m','ink','end')+svgTag(608,54,'Sideways '+round(s.u,1)+' m/s','ink','end')+svgTag(12,312,'Needed push '+(n>400?'over 400':commas(Math.max(0,n)))+'%',n>95?'red':'ink')+svgTag(608,312,'Propellant '+round(s.fuel/1000,1)+' t',s.fuel<1500?'red':'ink','end')
 }
 function stopFly(){if(frame)cancelAnimationFrame(frame);frame=0;$('#ruFlyGo').textContent='Start the landing'}
 function runFly(now){
  const gap=Math.min(.1,(now-last)/1000)*.5;last=now
  for(let i=0;i<4&&!sim.over;i++)stepFly(sim,gap/4)
  drawFly()
  if(sim.over||sim.h>2800||Math.abs(sim.x)>450){stopFly();$('#ruFlyRead').textContent=sim.over?judge(sim):'The stage left the landing area.';sim.over=true;return}
  frame=requestAnimationFrame(runFly)
 }
 range($('#ruFlyVars'),'ruFlyPower','Engine',0,100,1,0,v=>{sim.power=v},v=>v<40?'off':v+'%')
 range($('#ruFlyVars'),'ruFlyTilt','Lean (− left, + right)',-12,12,1,0,v=>{sim.want=v},v=>v+'°')
 $('#ruFlyGo').onclick=()=>{if(frame){stopFly();return}if(sim.over)resetFly();last=performance.now();$('#ruFlyGo').textContent='Pause';$('#ruFlyRead').textContent='Falling, at half of real speed.';frame=requestAnimationFrame(runFly)}
 $('#ruFlyReset').onclick=resetFly
 resetFly()
 addEventListener('pagehide',stopFly)

 // A tower catch, seen from above. The Gannet and its limits are invented.
 sliders('#ruCatchVars',[['Sideways error (m)',-4,4,.1,.8],['Roll error (°)',0,40,1,5],['Lean (°)',0,8,.5,1],['Speed down (m/s)',0,4,.1,1],['Travel of the cushions (m)',.1,2,.1,.6]],(x,roll,lean,v,s)=>{
  const R=4.5,reach=1.5,left=Math.max(0,Math.abs(x)-reach)*Math.sign(x),shift=x-left,slip=R*(1-Math.cos(roll*rad)),foot=55*Math.sin(lean*rad),load=275e3*(g0+v*v/(2*s))/1e6
  const k=17,cx=400+left*0,cy=170,Y=y=>cy+y*k,c=Y(shift+left),pins=[-1,1].map(d=>[cx+R*k*Math.sin(roll*rad)*d,c+R*k*Math.cos(roll*rad)*d]),arm=d=>{const y=Y(shift)+d*(R*k+9);return '<path d="M110 '+(y-8).toFixed(1)+'H560V'+(y+8).toFixed(1)+'H110Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'}
  $('#ruCatch').innerHTML='<rect x="20" y="100" width="90" height="140" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/>'+arm(-1)+arm(1)+'<circle cx="'+cx+'" cy="'+c.toFixed(1)+'" r="'+R*k+'" fill="var(--paper)" stroke="var(--red)" stroke-width="4"/>'+pins.map(p=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="8" fill="var(--red)"/>').join('')+svgTag(26,176,'Tower')+svgTag(cx,c+6,'Booster','ink','middle')+svgTag(130,34,'Arms','ink')+svgTag(610,34,'Catch pins','red','end')
  const bad=[];if(Math.abs(left)>.3)bad.push('the arms can follow only 1.5 m to each side, so one arm strikes the booster');if(slip>.35)bad.push('the roll moves the pins '+round(slip,2)+' m inward, off the rails');if(foot>4)bad.push('the lean swings the engines '+round(foot,1)+' m out of line, toward the tower');if(load>5)bad.push('the load of '+round(load,1)+' MN is over the arms’ limit of 5 MN')
  $('#ruCatchRead').textContent=(bad.length?'No catch: '+bad.join(', and ')+'.':'Caught.')+' The arms carry '+round(load,1)+' MN while they stop the fall. At rest the booster weighs '+round(275e3*g0/1e6,1)+' MN.'
 })

 const calls=[
  ['The booster has finished its turning burn. Its predicted landing point lies in the sea, 1 km off the coast. The tower reports that one arm answers slowly.',['Aim at the tower and hope that the arm recovers','Leave the landing point in the sea','Shut the engines down at once'],1,'The path leads to the sea unless someone decides otherwise. Nothing needs to be done to be safe. A tower with a slow arm is not ready, and a lost booster costs less than a lost tower.'],
  ['Thirty seconds before the catch, everything is good. Then one of the three landing engines does not light.',['Break off, because an engine failed','Continue if the computer has lit a spare engine and the push is right','Ask the crew in the control room to choose a spare'],1,'Thirty seconds are too short for a discussion. The rule was written before the flight and the computer applies it. In December 2026 a real booster replaced a dead landing engine this way and was caught.'],
  ['The ship at sea reports waves that lift its deck by 3 m every eight seconds. The limit is 2 m. The rocket is on the pad and the payload is urgent.',['Launch and accept the loss of the stage if necessary, if the customer pays for it','Launch and hope for calmer water','Change the limit to 3 m for today'],0,'This can be an honest choice, because nobody is on the ship and the price is known. Hoping is not a plan. A limit that changes on launch day protects nothing.'],
  ['The turning burn ended early because the tanks held less propellant than calculated. The booster could still reach the tower if the landing burn uses the reserve.',['Use the reserve, it exists for such cases','Divert to the water','Decide later, near the ground'],1,'The reserve covers wind and engine trouble in the last seconds. If you spend it before, the catch has none left. In November 2026 a booster in a similar position was sent to the sea.'],
  ['Two position measurements differ. Satellite navigation places the stage 12 m east of where the radio beacon on the ship says it is.',['Take the average','Trust the satellites, they are never wrong','Ask which measurement is relative to the deck, and prefer that one near the end'],2,'The stage must hit the deck, not a place on the map. The ship drifts and turns. Near the end only the distance between the two counts.'],
  ['The stage has landed. A small fire burns at the engines, and the deck camera shows one leg lower than the others.',['Send the crew aboard with extinguishers','Keep everybody away, empty the tanks by remote command and use the water jets','Move the ship to the harbor quickly'],1,'The tanks still hold oxygen, fuel and gas under pressure. A stage with a weak leg can fall at any moment. The most valuable thing about an empty ship is that it is empty.']]
 let callNo=0
 function showCall(){
  const c=calls[callNo]
  $('#ruGo').textContent=(callNo+1)+' of '+calls.length+'. '+c[0]
  bank('#ruGoPick',c[1],i=>{$('#ruGoRead').textContent=(i===c[2]?'Good call. ':'Think again. ')+c[3]},-1)
  $('#ruGoRead').textContent='Decide before you read on.'
 }
 $('#ruGoNext').onclick=()=>{callNo=(callNo+1)%calls.length;showCall()}
 showCall()

 // Heating cycles of a chamber wall: thermal strain and the Coffin–Manson rule, copper alloy.
 const cycles=d=>{const strain=17e-6*d-.0025;return strain<=0?1e5:.5*(strain/.5)**(-1/.6)}
 sliders('#ruWearVars',[['Hottest minus coldest part of the wall (°C)',400,1000,10,800],['Engine starts in each flight',1,5,1,3],['Safety factor on life',1,8,1,4]],(d,n,f)=>{
  const N=cycles(d),flights=Math.floor(N/n/f),pts=Array.from({length:61},(_,i)=>400+i*10).map(q=>[q,cycles(q)/n/f]),most=Math.min(200,Math.max(40,Math.ceil(flights*1.4/20)*20))
  plotChart('#ruWear',[['Allowed flights',pts,'red']],[400,1000,0,most],'Temperature difference (°C)','Flights',[[d,cycles(d)/n/f,'','red']])
  $('#ruWearRead').textContent='Cracks are expected after about '+commas(N)+' starts. With '+n+(n===1?' start':' starts')+' in each flight and a safety factor of '+f+' the engine may fly '+commas(flights)+(flights===1?' time.':' times.')+' A wall 50 °C cooler would allow '+commas(Math.floor(cycles(d-50)/n/f))+'.'
 })

 sliders('#ruFleetVars',[['Launches in a year',5,300,5,100],['Days from landing to next launch',5,120,1,30],['Flights allowed for each stage',1,40,1,20],['Chance of losing a stage in a flight (%)',0,10,.5,1.5]],(L,T,n,p)=>{
  const q=p/100,life=q?(1-(1-q)**n)/q:n,need=L*T/365,made=L/life,most=Math.max(10,Math.ceil(L*120/365/10)*10)
  plotChart('#ruFleet',[['Stages in the cycle',[[5,L*5/365],[120,L*120/365]],'red']],[5,120,0,most],'Days from landing to next launch','Stages',[[T,need,'','red']])
  $('#ruFleetRead').textContent='On average '+round(need,1)+' stages are somewhere between landing and launch, so plan for at least '+Math.ceil(need*1.2+1)+'. A stage flies '+round(life,1)+' times on average. The factory must build '+round(made,1)+(L/n>=1?'':'')+' new ones each year. Without reuse it would build '+commas(L)+'.'
 })

 // Energy carriers for one airliner. The mass without fuel or tanks for it is 62 t.
 const carriers=[['Jet fuel',43,.8,.36,0,'neg'],['Liquid methane',50,.42,.36,.25,'neg'],['Liquid hydrogen',120,.071,.36,1.8,'neg'],['Hydrogen, fuel cell',120,.071,.45,1.8,'neg'],['Ammonia',18.6,.68,.36,.15,'neg'],['Battery',.9,2,.72,0,'red']]
 sliders('#ruFuelVars',[['Distance (km)',200,10000,100,1500],['Lift-to-drag ratio',12,26,.5,17],['Battery (watt-hours per kg)',150,1000,10,250]],(km,LD,wh)=>{
  const base=62,rows=carriers.map(([name,E,den,eta,tank,c])=>{
   const e=name==='Battery'?wh*.0036:E,k=km*1000*g0/(eta*e*1e6*LD);let m
   if(name==='Battery')m=k<1?base*k/(1-k):Infinity
   else{const x=Math.exp(k)-1;m=x*tank<1?base*x/(1-x*tank):Infinity}
   const all=m*(1+tank);return {name,all,m,vol:m/den,c}
  })
  $('#ruFuel').innerHTML=rows.map((r,i)=>{const y=14+i*52,w=Math.min(230,230*Math.min(all(r),60)/60),over=!(r.all<=60);return svgTag(8,y+24,r.name)+'<rect x="222" y="'+(y+4)+'" width="'+Math.max(2,w).toFixed(1)+'" height="28" fill="var(--'+r.c+')"/>'+svgTag(222+Math.max(2,w)+8,y+25,over?(r.all<999?commas(r.all)+' t':'impossible'):round(r.all,1)+' t',over?'red':'ink')}).join('')
  function all(r){return Number.isFinite(r.all)?r.all:60}
  const good=rows.filter(r=>r.all<=20&&r.vol<=60).map(r=>r.name.toLowerCase()),b=rows[5],h=rows[2]
  $('#ruFuelRead').textContent='The bars show the mass of the energy store with its tanks. Jet fuel for '+commas(km)+' km weighs '+round(rows[0].m,1)+' t and fills '+round(rows[0].vol,1)+' m³. Liquid hydrogen weighs '+round(h.m,1)+' t without its tanks and fills '+round(h.vol,1)+' m³. '+(Number.isFinite(b.all)?'The battery weighs '+commas(b.all)+' t'+(b.all>20?', more than the 20 t this airplane can carry.':', which it could carry.'):'No battery of this kind can fly so far, however large it is.')
 })

 // Life-cycle values: ICAO CORSIA default values, June 2025, in grams of CO2 equivalent per megajoule.
 const feeds=[['Used cooking oil',13.9,0],['Animal fat',22.5,0],['Forest residues',8.3,0],['Sorted city waste',5.2,0],['Sugarcane (Brazil)',24.1,8.7],['Corn (USA)',54.1,18.3],['Soybean oil (USA)',40.4,22.5],['Palm oil, open ponds',60,36.6]]
 let feedNo=0,feedV=[50,10]
 function showFeed(){
  const [share,t]=feedV,[name,made,land]=feeds[feedNo],own=made+land,mix=89-(89-own)*share/100,W=v=>380*v/100,tons=v=>v*43*t/1000
  $('#ruCarbon').innerHTML=[['Fossil jet fuel',89,0],[name,made,land],['Your blend',mix,0]].map(([n,a,b],i)=>{const y=12+i*64;return svgTag(8,y+16,n)+'<rect x="8" y="'+(y+24)+'" width="'+W(a).toFixed(1)+'" height="24" fill="var(--'+(i===2?'red':'neg')+')"/>'+(b?'<rect x="'+(8+W(a)).toFixed(1)+'" y="'+(y+24)+'" width="'+W(b).toFixed(1)+'" height="24" fill="var(--soft)" stroke="var(--neg)" stroke-width="2"/>':'')+svgTag(18+W(a+b),y+43,round(a+b,1)+' g/MJ')}).join('')
  $('#ruCarbonRead').textContent='Over its whole life this fuel causes '+round(own,1)+' g for each megajoule'+(land?', of which '+round(land,1)+' g come from changes in land use (the outlined part)':'')+'. That is '+commas(Math.abs(100*(1-own/89)))+'% '+(own<89?'less':'more')+' than fossil fuel. A flight that burns '+t+' t with a share of '+share+'% causes '+round(tons(mix),1)+' t of CO₂ equivalent instead of '+round(tons(89),1)+' t.'
 }
 sliders('#ruCarbonVars',[['Share in the tank (%)',0,100,5,50],['Fuel burned on the flight (t)',1,100,1,10]],(...v)=>{feedV=v;showFeed()})
 bank('#ruCarbonPick',feeds.map(f=>f[0]),i=>{feedNo=i;showFeed()})

 // Kerosene from water, carbon dioxide and electricity.
 sliders('#ruChainVars',[['Electricity for 1 kg of hydrogen (kWh)',42,65,1,52],['Electricity to capture 1 kg of CO₂ (kWh)',0,3,.1,1],['Carbon and hydrogen that end up as fuel (%)',60,98,1,90],['CO₂ from making 1 kWh of electricity (g)',0,800,5,30]],(h2,co2,y,grid)=>{
  const a=.432*h2/(y/100),b=3.14*co2/(y/100),c=1,all=a+b+c,eff=11.94/all,g=all*grid/43,limit=89*43/all,parts=[['Hydrogen',a,'red'],['CO₂',b,'neg'],['Synthesis',c,'muted']],W=580/Math.max(50,all);let x=20,d=''
  parts.forEach(([n,v,col],i)=>{d+='<rect x="'+x.toFixed(1)+'" y="16" width="'+(v*W).toFixed(1)+'" height="44" fill="var(--'+col+')"/><rect x="'+[20,220,360][i]+'" y="80" width="16" height="16" fill="var(--'+col+')"/>'+svgTag([44,244,384][i],94,n);x+=v*W})
  $('#ruChain').innerHTML=d+'<rect x="20" y="116" width="'+(11.94*W).toFixed(1)+'" height="44" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'+svgTag(30+11.94*W,145,'Energy in the fuel')
  $('#ruChainRead').textContent='One kilogram of fuel takes '+round(all,1)+' kWh and contains 11.9 kWh, or '+commas(100*eff)+'% of it. It causes '+round(g,0)+' g of CO₂ for each megajoule. '+(g<89*.3?'That is less than 30% of fossil fuel, a strong saving.':g<89?'That is '+commas(100*g/89)+'% of fossil fuel.':'That is worse than the 89 g of fossil fuel.')+' It breaks even at '+commas(limit)+' g for each kilowatt-hour.'
 })

 // Methane and oxygen for a launch site from sunlight.
 sliders('#ruSunVars',[['Methane for one launch (t)',50,1200,10,1000],['Launches in a month',1,60,1,4],['Electricity for 1 kg of hydrogen (kWh)',42,65,1,52]],(ch4,n,h2)=>{
  const kwh=.503*h2/.95+2.74*1/.95+.8,cold=3.6*.5,per=ch4*(kwh+cold)/1000,month=per*n,avg=month*1000/730,peak=avg/.25,area=peak/60
  $('#ruSun').innerHTML='<rect x="20" y="30" width="'+Math.min(580,Math.sqrt(area)*42).toFixed(1)+'" height="'+Math.min(230,Math.sqrt(area)*42).toFixed(1)+'" fill="var(--tint)" stroke="var(--red)" stroke-width="3"/><rect x="560" y="228" width="42" height="42" fill="none" stroke="var(--ink)" stroke-width="2.5"/>'+svgTag(545,256,'1 km²','ink','end')+svgTag(20,20,'Solar field, '+round(area,1)+' km²','red')
  $('#ruSunRead').textContent='One launch takes '+round(per,1)+' GWh of electricity. '+n+(n===1?' launch':' launches')+' a month need '+commas(avg)+' MW day and night. A solar field with '+commas(peak)+' MW at noon would supply that on average over the year, on about '+round(area,1)+' km².'+(area>30?' The drawing no longer shows the field to scale.':'')
 })

 // Thrust from each kilogram of air for two engines without a compressor. Air at 220 K.
 const ram=(M,hot)=>{const t=220*(1+.2*M*M);return Math.max(0,297*M*(Math.sqrt(hot/t)-1))},scram=M=>{const v=297*M;return Math.max(0,Math.sqrt(.96*v*v+3e6)-v)}
 sliders('#ruBreatheVars',[['Flight speed (Mach)',.5,14,.1,3],['Hottest gas the ramjet allows (K)',1600,2800,50,2200]],(M,hot)=>{
  const span=(a,b,f)=>Array.from({length:81},(_,i)=>a+(b-a)*i/80).map(x=>[x,f(x)]),end=Math.sqrt(5*(hot/220-1)),t=220*(1+.2*M*M),r=ram(M,hot),s=M>=5?scram(M):0
  plotChart('#ruBreathe',[['Ramjet',span(0,end,x=>ram(x,hot)),'red'],['Scramjet',span(5,14,scram),'neg']],[0,14,0,1200],'Flight speed (Mach)','Push from 1 kg of air each second (N)',[[M,r,'','red'],...(s?[[M,s,'','neg']]:[])])
  $('#ruBreatheRead').textContent='Air stopped from Mach '+round(M,1)+' reaches '+commas(t)+' K. '+(r>0?'Each kilogram of air gives the ramjet '+commas(r)+' N.':'The stopped air is already hotter than the limit, so the ramjet cannot add heat and gives no push.')+' '+(s?'The scramjet gives '+commas(s)+' N, while the air it swallows carries '+commas(297*M)+' N of momentum toward it.':'Below about Mach 5 the scramjet does not work.')
 })

 // Payload share of an electric spacecraft: propellant falls and power plant grows with exhaust speed.
 const haul=(c,dv,days,al)=>{const k=1-Math.exp(-dv/c),plant=k*(c*1e3)**2*al/1e3/(2*.65*days*86400);return {fuel:k,plant,load:1-k-plant}}
 sliders('#ruTripVars',[['Exhaust speed (km/s)',3,100,1,10],['Change of speed needed (km/s)',2,20,.5,6],['Days with the engine on',50,1000,10,300],['Power plant (kg for each kW)',2,100,1,30]],(c,dv,days,al)=>{
  const pts=Array.from({length:98},(_,i)=>[i+3,100*haul(i+3,dv,days,al).load]).filter(p=>p[1]>=0),now=haul(c,dv,days,al);let best=3;for(let x=3;x<=100;x++)if(haul(x,dv,days,al).load>haul(best,dv,days,al).load)best=x
  const top=haul(best,dv,days,al).load
  plotChart('#ruTrip',[['Payload',pts,'red']],[0,100,0,100],'Exhaust speed (km/s)','Share of the starting mass (%)',now.load>0?[[c,100*now.load,'','red']]:[])
  $('#ruTripRead').textContent='Propellant takes '+commas(100*now.fuel)+'% of the starting mass and the power plant '+commas(100*now.plant)+'%. '+(now.load>0?commas(100*now.load)+'% is left for tanks and payload. ':'Nothing is left for the payload. ')+(top>0?'The best exhaust speed here is '+best+' km/s, with '+commas(100*top)+'% left.':'With these settings no exhaust speed works.')
 })

 // Ideal hover power divided by 0.7 for losses.
 const hover=(m,A)=>{const F=m*g0;return F*Math.sqrt(F/(2*1.225*A))/.7}
 sliders('#ruHoverVars',[['Mass (kg)',500,5000,50,2200],['Total area of the rotors (m²)',2,150,1,20],['Battery (watt-hours per kg)',150,600,10,250]],(m,A,wh)=>{
  const P=hover(m,A),wake=2*Math.sqrt(m*g0/(2*1.225*A)),min=m*.3*wh*.8/P*60,pts=Array.from({length:149},(_,i)=>[i+2,hover(m,i+2)/1e3]),top=Math.ceil(hover(m,6)/1e6*5)*200
  plotChart('#ruHover',[['Power to hover',pts,'red']],[0,150,0,top],'Total area of the rotors (m²)','Power (kW)',[[A,P/1e3,'','red']])
  $('#ruHoverRead').textContent='Hovering takes '+commas(P/1e3)+' kW, and the air below moves down at '+commas(wake)+' m/s. A battery that makes up 30% of the mass and gives 80% of its energy lasts '+round(min,min<10?1:0)+' minutes.'
 })

 // Turn rate of an invented jet, the Swallow: wing loading 3,500 Pa, CLmax 1.6, limit 9 g.
 const jet={ws:3500,cl:1.6,cd:.02,k:.12,g:9}
 const turning=(V,h,tw)=>{const a=air(h),q=.5*a.rho*V*V,n1=q*jet.cl/jet.ws,s=(tw*Math.min(1,(a.rho/1.225)**.8)-q*jet.cd/jet.ws)*q/(jet.k*jet.ws),hold=s>0?Math.sqrt(s):0,rate=n=>n>1?g0*Math.sqrt(n*n-1)/V/rad:0;return {pull:Math.min(n1,jet.g),stall:n1<jet.g,keep:Math.min(n1,jet.g,hold),rate}}
 sliders('#ruTurnVars',[['Speed (m/s)',70,400,5,250],['Height (km)',0,14,.5,3],['Push compared with weight',.2,1.4,.05,.9]],(V,hk,tw)=>{
  const h=hk*1000,x=Array.from({length:111},(_,i)=>70+i*3),now=turning(V,h,tw),r1=now.rate(now.pull),r2=now.rate(now.keep);let best=70,most=0;for(let v=70;v<=400;v++){const o=turning(v,h,tw),r=o.rate(o.pull);if(r>most){most=r;best=v}}
  plotChart('#ruTurn',[['Hardest turn',x.map(v=>{const o=turning(v,h,tw);return [v,o.rate(o.pull)]}),'red'],['Turn it can keep up',x.map(v=>{const o=turning(v,h,tw);return [v,o.rate(o.keep)]}),'neg']],[50,400,0,40],'Speed (m/s)','Turn rate (degrees a second)',[[V,r1,'','red'],[V,r2,'','neg']])
  $('#ruTurnRead').textContent=r1?'At this speed the '+(now.stall?'wing stalls':'structure sets the limit')+' at '+round(now.pull,1)+' g. The jet turns '+round(r1,1)+'° each second on a circle with a radius of '+commas(V/(r1*rad))+' m. '+(r2?'Without losing speed or height it can keep up '+round(r2,1)+'° a second.':'It cannot turn at all without losing speed or height.')+' The hardest turn at this height is at '+best+' m/s.':'The jet is too slow at this height to hold itself up.'
 })

 // The nose of an unstable airplane after a bump, with a computer that answers late.
 function nose(T2,G,D,lag){
  const a=(Math.log(2)/T2)**2,dt=.005,n=Math.round(lag/dt),X=[2],W=[0],out=[];let x=2,w=0
  for(let i=0;i<=800;i++){const j=Math.max(0,i-n),u=i<n?0:-G*a*X[j]-D*Math.sqrt(a)*W[j];out.push([i*dt,x]);w+=(a*x+u)*dt;x+=w*dt;X.push(x);W.push(w);if(Math.abs(x)>25){out.push([(i+1)*dt,Math.sign(x)*25.01]);break}}
  return out
 }
 sliders('#ruSteadyVars',[['Without help the error doubles in (s)',.1,1,.05,.25],['Push against the angle',0,8,.5,0],['Push against the turning',0,5,.5,0],['Computer answers after (ms)',0,200,10,20]],(T2,G,D,ms)=>{
  const p=nose(T2,G,D,ms/1000),end=p[p.length-1],lost=Math.abs(end[1])>25,late=p.filter(q=>q[0]>3).map(q=>Math.abs(q[1])),rest=late.length?Math.max(...late):99
  plotChart('#ruSteady',[['Error of the nose',p,'red']],[0,4,-25,25],'Time after the bump (s)','Angle (°)')
  $('#ruSteadyRead').textContent=lost?'Out of control. The nose is 25° off after '+round(end[0],1)+' s.':rest<.25?'Steady. After three seconds the bump of 2° is gone.':rest<2?'The error shrinks, but the nose is still '+round(rest,1)+'° off after three seconds.':'The nose stays off or keeps swinging by '+round(rest,1)+'°.'
 })

 // Turning a spacecraft: speed up for half the angle, slow down for the other half.
 const turners=[['Reaction wheels',.4,60,0],['Control moment gyros',250,4800,0],['Small thrusters',2000,1e9,1]]
 let turner=0,spinV=[90,20]
 function showSpin(){
  const [deg,I0]=spinV,I=I0*1000,[name,tq,H,jetOn]=turners[turner],th=deg*rad,al=tq/I,wmax=H/I,tup=Math.min(Math.sqrt(th/al),wmax/al),w=al*tup,coast=(th-w*tup)/w,all=2*tup+coast,pts=Array.from({length:101},(_,i)=>{const t=all*i/100,s=Math.min(t,all-t);const half=s<tup?al*s*s/2:al*tup*tup/2+w*(s-tup);return [t,(t<=all/2?half:th-half)/rad]})
  const unit=all>7200?['hours',3600]:all>180?['minutes',60]:['seconds',1],T=all/unit[1],lim=T>10?Math.ceil(T/10)*10:Math.ceil(T)
  plotChart('#ruSpin',[[name,pts.map(p=>[p[0]/unit[1],p[1]]),'red']],[0,lim,0,180],'Time ('+unit[0]+')','Angle turned (°)',[[T,deg,'','red']])
  $('#ruSpinRead').textContent=name+' take '+round(T,1)+' '+unit[0]+'. The fastest turning is '+(w/rad<.1?round(w/rad*60,2)+'° a minute':round(w/rad,1)+'° a second')+'. '+(coast>1?'The device reaches its limit, so the ship coasts for part of the turn. ':'')+(jetOn?'The turn burns '+round(tq*2*tup/5/2900,1)+' kg of propellant.':'It uses electricity and no propellant.')
 }
 sliders('#ruSpinVars',[['Angle to turn (°)',5,180,5,90],['Moment of inertia (1,000 kg·m²)',1,500,1,20]],(...v)=>{spinV=v;showSpin()})
 bank('#ruSpinPick',turners.map(t=>t[0]),i=>{turner=i;showSpin()})

 practice('#ruPractice',[
  ['A stage costs 40 million dollars to build and 4 million to prepare for each later flight. It flies 10 times. What does the stage cost for each flight on average?','million dollars',7.6,.06,'Add the building cost and nine preparations, then divide by ten.','(40 + 9 × 4) / 10 = 7.6.'],
  ['A stage is 60 km up and rises at 800 m/s. Without air, how long until it reaches the ground? Use g = 9.7 m/s².','seconds',221.0,1.5,'Solve 0 = 60,000 + 800t − 4.85t².','t = (800 + √(640,000 + 1,164,000)) / 9.7 = (800 + 1,343.1) / 9.7 = 220.9.'],
  ['The same stage is 50 km from the launch site and moves away at 1,500 m/s. What change of speed brings it back to the site, without air?','m/s',1726,8,'It must fly 50 km back in the time you just found.','50,000 / 220.9 = 226 m/s back, plus 1,500 m/s to cancel = 1,726.'],
  ['A stage with 70 t of mass changes its speed by 1,726 m/s with an exhaust speed of 3,050 m/s. How much propellant does it burn?','tons',30.3,.3,'Use the rocket equation for the final mass.','70 × (1 − e to the power −0.566) = 70 × 0.432 = 30.3.'],
  ['A stage falls at 240 m/s and brakes at a net 14 m/s². At what height must the engine light?','meters',2057,10,'v²/(2a).','57,600 / 28 = 2,057.'],
  ['The engine answers 0.3 s late in that landing. How many meters of braking distance are lost?','meters',72,1,'Speed times time.','240 × 0.3 = 72.'],
  ['Landing errors in both directions follow a normal distribution with a standard deviation of 3 m. Within which radius do 99% of landings fall? The factor is 3.03.','meters',9.1,.1,'Multiply.','3 × 3.03 = 9.1.'],
  ['A booster of 250 t is caught while it sinks at 2 m/s. The cushions give way by 0.5 m. What load do the arms carry?','meganewtons',3.45,.04,'Mass times the sum of gravity and v²/(2s).','250,000 × (9.81 + 4) = 3.45 million newtons.'],
  ['An operator launches 120 times a year. A stage needs 21 days from landing to the next launch. How many stages are in the cycle on average?','stages',6.9,.1,'Launches a day times days.','120 / 365 × 21 = 6.9.'],
  ['A battery holds 250 Wh/kg and makes up 40% of an airplane. Efficiency is 0.72 and the lift-to-drag ratio 17. How far can it fly at most?','kilometers',449,6,'Range = efficiency × energy for each kilogram × battery share × L/D / g.','0.72 × 900,000 × 0.4 × 17 / 9.81 = 449,000 m.'],
  ['One kilogram of synthetic jet fuel takes 29 kWh. The electricity causes 100 g of CO₂ for each kilowatt-hour. How much is that for each megajoule of fuel, at 43 MJ/kg?','grams',67.4,.6,'Multiply, then divide by 43.','2,900 / 43 = 67.4, against 89 for fossil fuel.'],
  ['Sabatier’s reaction needs 0.5 kg of hydrogen for 1 kg of methane. At 52 kWh for each kilogram of hydrogen, how much electricity goes into the hydrogen for 800 t of methane?','gigawatt-hours',20.8,.2,'Tons of hydrogen times megawatt-hours for each ton.','400 t × 52 MWh = 20,800 MWh.'],
  ['Hydrogen leaves a nuclear heater at 2,700 K. The best exhaust speed is √(7.7 × 4,157 × T) m/s. How fast is it?','m/s',9296,60,'Multiply, then take the square root.','7.7 × 4,157 × 2,700 = 86.4 million, and its root is 9,296.'],
  ['An electric engine turns 60% of 100 kW into the jet, which leaves at 20 km/s. How large is the push?','newtons',6,.1,'Push = 2 × jet power / exhaust speed.','2 × 60,000 / 20,000 = 6.'],
  ['A jet flies at 200 m/s and pulls 5 g. What is the radius of its turn?','meters',832,8,'R = V² / (g √(n² − 1)).','40,000 / (9.81 × 4.90) = 832.'],
  ['A satellite moves at 7,600 m/s and must tilt its orbit by 5°. What change of speed does that take?','m/s',663,5,'Twice the speed times the sine of half the angle.','2 × 7,600 × sin 2.5° = 663.']
 ])
})();
