'use strict';
;(function(){
 const rad=Math.PI/180,g0=9.80665,muE=3.986004e14,muM=4.9028e12,Re=6371000,Rm=1737400,D=384400e3
 const long=h=>h<2?round(h*60,0)+' minutes':h<72?round(h,1)+' hours':h<24*900?round(h/24,1)+' days':round(h/8766,1)+' years'

 // Distances to the scale of a ball that stands for the Earth.
 const places=[['Space station',420],['Moon',384400],['Mars at its closest',55e6],['Mars at its farthest',401e6]]
 let placeNo=1,scaleV=[24,3]
 function showScale(){
  const [name,km]=places[placeNo],[ball,v]=scaleV,m=km/12742*ball/100,E=20,x1=40+E/2,gap=placeNo===1?E*30.17:540
  $('#mnScale').innerHTML='<circle cx="40" cy="60" r="10" fill="var(--neg)"/>'+(placeNo===0?'<circle cx="40" cy="60" r="10.7" fill="none" stroke="var(--red)" stroke-width="1"/>':svgSeg(x1+4,60,Math.min(40+gap,600)-8,60,'line',2,'4 5')+'<circle cx="'+Math.min(40+gap,600).toFixed(1)+'" cy="60" r="'+(placeNo===1?2.7:3)+'" fill="var(--red)"/>')+svgTag(20,104,'Earth','neg')+svgTag(600,104,name,'red','end')+svgTag(310,24,placeNo===1?'Drawn to true scale':placeNo===0?'The orbit hugs the surface':'Far beyond this drawing','muted','middle')
  $('#mnScaleRead').textContent='If the Earth is a ball '+round(ball,0)+' cm across, '+(placeNo===0?'the space station flies '+round(m*1000,0)+' mm above it.':(placeNo===1?'the Moon':name)+' is '+(m<1000?round(m,1)+' m':round(m/1000,1)+' km')+' away.')+' At a steady '+round(v,1)+' km/s the real trip would take '+long(km/v/3600)+'. A radio message needs '+(km/299792<60?round(km/299792,2)+' seconds':round(km/299792/60,1)+' minutes')+' each way.'
 }
 sliders('#mnScaleVars',[['Size of the Earth (cm)',5,100,1,24],['Speed (km/s)',.5,20,.5,3]],(...v)=>{scaleV=v;showScale()})
 bank('#mnScalePick',places.map(p=>p[0]),i=>{placeNo=i;showScale()},1)

 // From one position and velocity to the whole orbit.
 sliders('#mnStateVars',[['Height now (km)',150,20000,50,300],['Speed now (m/s)',3000,11500,10,8600],['Climb angle (°)',-40,40,1,10]],(h,v,g)=>{
  const r=Re+h*1000,E=v*v/2-muE/r,H=r*v*Math.cos(g*rad),p=H*H/muE,e=Math.sqrt(Math.max(0,1+2*E*H*H/muE**2)),c=(p/r-1)/Math.max(1e-9,e),f0=(g>=0?1:-1)*Math.acos(Math.max(-1,Math.min(1,c)))
  const rp=p/(1+e),ra=e<1?p/(1-e):Infinity,big=Math.min(e<1?ra:12*Re,12*Re),s=118/Math.max(big,1.3*Re),cx=310,cy=160
  let d='';for(let i=0;i<=240;i++){const f=-Math.PI+i*Math.PI/120,q=1+e*Math.cos(f);if(q<=.03)continue;const rr=p/q;if(rr>14*Re){continue}const a=f-f0+Math.PI/2;d+=(d&&rr<14*Re?'L':'M')+(cx+s*rr*Math.cos(a)).toFixed(1)+' '+(cy-s*rr*Math.sin(a)).toFixed(1)}
  $('#mnState').innerHTML='<circle cx="310" cy="160" r="'+(s*Re).toFixed(1)+'" fill="var(--soft)" stroke="var(--ink)"/><path d="'+d+'" fill="none" stroke="var(--red)" stroke-width="3"/><circle cx="310" cy="'+(160-s*r).toFixed(1)+'" r="6" fill="var(--neg)"/>'
  $('#mnStateRead').textContent=E>=0?'The energy is positive. This is an escape path with eccentricity '+round(e,3)+'.':'Lowest point '+commas((rp-Re)/1000)+' km, highest '+commas((ra-Re)/1000)+' km, eccentricity '+round(e,3)+', once around in '+long(2*Math.PI*Math.sqrt((-muE/2/E)**3/muE)/3600)+'. '+(rp<Re?'This path meets the ground.':rp<Re+1.2e5?'This path dips into the atmosphere.':'It is a lasting orbit.')
 })

 // Kepler's equation by Newton's method.
 function kepler(M,e){let E=e>.7?Math.PI:M;const steps=[E];for(let i=0;i<12;i++){const d=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));E-=d;steps.push(E);if(Math.abs(d)<1e-10)break}return {E,n:steps.length-1}}
 sliders('#mnKeplerVars',[['Eccentricity',0,.95,.01,.6],['Time since the low point (% of a turn)',0,100,1,20]],(e,t)=>{
  const M=t/100*2*Math.PI,{E,n}=kepler(M,e),a=190,b=a*Math.sqrt(1-e*e),cx=310,cy=170,k=Math.min(1,145/b),P=x=>[cx+k*a*Math.cos(x),cy-k*b*Math.sin(x)],F=[cx+k*a*e,cy],q=P(E)
  let wedges='';for(let i=0;i<12;i+=2){const A=kepler(i*Math.PI/6,e).E,B=kepler((i+1)*Math.PI/6,e).E;let d='M'+F[0].toFixed(1)+' '+F[1];for(let j=0;j<=12;j++){const w=P(A+(B-A)*j/12);d+='L'+w[0].toFixed(1)+' '+w[1].toFixed(1)}wedges+='<path d="'+d+'Z" fill="var(--soft)" stroke="var(--line)"/>'}
  const f=2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2)),deg=(f/rad+360)%360
  $('#mnKepler').innerHTML=wedges+'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+(k*a).toFixed(1)+'" ry="'+(k*b).toFixed(1)+'" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="'+F[0].toFixed(1)+'" cy="'+cy+'" r="9" fill="var(--neg)"/><circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="7" fill="var(--red)"/>'
  const r=1-e*Math.cos(E),ratio=(1+e)/(1-e)
  $('#mnKeplerRead').textContent='The ship is '+round(deg,0)+'° past its low point, at '+round(r,2)+' times half the long axis. At the low point it moves '+round(ratio,1)+' times as fast as at the high point. The computer needed '+n+(n===1?' step':' steps')+'. The shaded slices all have the same area and take the same time.'
 })

 // Planar three-body problem in the frame that turns with the Moon.
 const mr=.0121506,nn=Math.sqrt((muE+muM)/D**3),VU=D*nn
 const pull=([x,y,u,v])=>{const a=x+mr,b=x-1+mr,r1=Math.hypot(a,y)**3,r2=Math.hypot(b,y)**3;return [u,v,2*v+x-(1-mr)*a/r1-mr*b/r2,-2*u+y-(1-mr)*y/r1-mr*y/r2]}
 function coast(V,phi,days=9){
  const r=(Re+185e3)/D,p=phi*rad,w=V/VU-r;let s=[-mr+r*Math.cos(p),r*Math.sin(p),-w*Math.sin(p),w*Math.cos(p)],t=0,near=9,tn=0,back=9,tb=0,end='',dive=0,path=[]
  const T=days*86400*nn
  for(let i=0;i<4000&&t<T;i++){
   const re=Math.hypot(s[0]+mr,s[1]),rm=Math.hypot(s[0]-1+mr,s[1]);if(rm<near){near=rm;tn=t}if(t>tn+.2&&t>1&&re<back){back=re;tb=t}
   path.push([s[0],s[1],t]);if(rm<Rm/D){end='moon';break}if(t>.5&&t>tn&&re<2.5e7/D){
    // Close to the Earth only its pull matters: read the lowest point and the entry angle from a conic.
    const X=s[0]+mr,Y=s[1],ux=(s[2]-Y)*VU,uy=(s[3]+X)*VU,R=re*D,H=Math.abs(X*uy-Y*ux)*D,E=(ux*ux+uy*uy)/2-muE/R,q=H*H/muE/(1+Math.sqrt(Math.max(0,1+2*E*H*H/muE**2))),ri=Re+122e3
    back=q/D;tb=t;end='earth';if(q<ri)dive=Math.acos(Math.min(1,H/ri/Math.sqrt(2*(E+muE/ri))))/rad;break}
   const h=Math.min(.02,.03*Math.min(re**1.5,rm**1.5/Math.sqrt(mr))),add=(k,f)=>s.map((q,j)=>q+f*k[j]),k1=pull(s),k2=pull(add(k1,h/2)),k3=pull(add(k2,h/2)),k4=pull(add(k3,h))
   s=s.map((q,j)=>q+h/6*(k1[j]+2*k2[j]+2*k3[j]+k4[j]));t+=h
  }
  return {near:near*D/1000-Rm/1000,tn:tn/nn/3600,back:back*D/1000-Re/1000,tb:tb/nn/3600,end,dive,path}
 }
 let frameNo=0,transV=[10950,-125]
 function showTrans(){
  const r=coast(...transV),still=frameNo===1,T=r.tn/24/27.3217*2*Math.PI,moon=still?[Math.cos(T),Math.sin(T)]:[1-mr,0]
  const pts=r.path.map(([x,y,t])=>still?[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)]:[x,y]).filter(p=>Math.hypot(...p)<1.7)
  const all=[...pts,[-.15,0],moon,[moon[0]+.06,moon[1]]],lo=k=>Math.min(...all.map(p=>p[k])),hi=k=>Math.max(...all.map(p=>p[k])),s=Math.min(540/(hi(0)-lo(0)),270/Math.max(.4,hi(1)-lo(1))),X=x=>310+s*(x-(lo(0)+hi(0))/2),Y=y=>170-s*(y-(lo(1)+hi(1))/2)
  let d='',last=[-99,-99];pts.forEach((p,i)=>{const px=X(p[0]),py=Y(p[1]);if(Math.hypot(px-last[0],py-last[1])<1.5&&i<pts.length-1)return;last=[px,py];d+=(d?'L':'M')+px.toFixed(1)+' '+py.toFixed(1)})
  const ex=X(still?0:-mr),ey=Y(0),mx=X(moon[0]),my=Y(moon[1])
  $('#mnTrans').innerHTML='<path d="'+d+'" fill="none" stroke="var(--red)" stroke-width="3"/><circle cx="'+ex.toFixed(1)+'" cy="'+ey.toFixed(1)+'" r="8" fill="var(--neg)"/><circle cx="'+mx.toFixed(1)+'" cy="'+my.toFixed(1)+'" r="6" fill="var(--ink)"/>'+svgTag(ex-14,ey+6,'Earth','neg','end')+svgTag(mx-12,my+6,'Moon','ink','end')
  const hit=r.end==='moon',miss=r.near>40000
  $('#mnTransRead').textContent=(hit?'It strikes the Moon after '+round(r.tn,0)+' hours.':miss?'It never comes closer than '+commas(r.near)+' km to the Moon’s surface.':'It passes '+commas(r.near)+' km above the Moon after '+round(r.tn,0)+' hours.')+(hit?'':miss||r.end!=='earth'?r.back<400e3&&!miss?' On the way back it misses the Earth by '+commas(r.back)+' km.':' It does not come home within nine days.':r.dive?' After '+round(r.tb/24,1)+' days it meets the air at '+round(r.dive,1)+'° below the horizon. '+(r.dive<5?'That is too flat, and it would skip off.':r.dive<8?'That is a free return into the safe corridor.':'It comes home without a burn, but far too steeply. A small correction on the way back would repair that.'):' It comes home without a burn after '+round(r.tb/24,1)+' days and passes '+commas(r.back)+' km above the Earth. A small correction on the way back would bring it into the air.')
 }
 sliders('#mnTransVars',[['Speed after the burn (m/s)',10900,11050,1,10950],['Place of the burn (°)',-135,-125,.01,-125]],(...v)=>{transV=v;showTrans()})
 bank('#mnTransPick',['Turning with the Moon','Seen from the stars'],i=>{frameNo=i;showTrans()})

 // Regions closed to a ship by its Jacobi constant.
 sliders('#mnPointsVars',[['Jacobi constant',2.98,3.3,.002,3.25]],C=>{
  const s=180,cx=310,cy=170,step=4,om=(x,y)=>x*x+y*y+2*(1-mr)/Math.max(.02,Math.hypot(x+mr,y))+2*mr/Math.max(.005,Math.hypot(x-1+mr,y))
  let d='';for(let py=0;py<340;py+=step){let from=null;for(let px=0;px<=620;px+=step){const shut=px<620&&om((px+step/2-cx)/s,(cy-py-step/2)/s)<C;if(shut&&from===null)from=px;if(!shut&&from!==null){d+='M'+from+' '+py+'H'+Math.min(620,px)+'v'+step+'H'+from+'Z';from=null}}}
  const pts=[['L1',.8369,0],['L2',1.1557,0],['L3',-1.0051,0],['L4',.4878,.866],['L5',.4878,-.866]],g1=C<3.1883,g2=C<3.1722,g3=C<3.0121
  $('#mnPoints').innerHTML='<path d="'+d+'" fill="var(--muted)" opacity=".35"/><circle cx="'+(cx-s*mr).toFixed(1)+'" cy="'+cy+'" r="9" fill="var(--neg)"/><circle cx="'+(cx+s*(1-mr)).toFixed(1)+'" cy="'+cy+'" r="5" fill="var(--ink)"/>'+pts.map(([n,x,y])=>'<circle cx="'+(cx+s*x).toFixed(1)+'" cy="'+(cy-s*y).toFixed(1)+'" r="4" fill="var(--red)"/>'+svgTag(cx+s*x+(n==='L1'?-6:6),cy-s*y+(y>.1?18:-8),n,'red',n==='L1'?'end':'start')).join('')
  $('#mnPointsRead').textContent=!g1?'All gates are shut. A ship near the Earth stays near the Earth.':!g2?'The gate at L1 is open. A ship can pass between Earth and Moon and cannot leave the pair.':!g3?'The gates at L1 and L2 are open. A ship can cross to the Moon and slip away behind it.':C>2.988?'The gate at L3 is open too. Only the neighborhoods of L4 and L5 are closed.':'No region is closed any more. Energy alone no longer limits the ship.'
 })

 // Position and speed along one line, estimated from noisy ranges.
 function track(noise,gap,push,hours=24){
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},gauss=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(2*Math.PI*rnd())
  let x=1500,v=.3,ex=0,ev=0,P=[4e6,0,.25],q=push*1e-6,dt=60,err=[],band=[],n=0
  for(let k=0;k<=hours*60;k++){
   if(k%Math.round(gap)===0){const z=x+noise*gauss(),S=P[0]+noise*noise,K=[P[0]/S,P[1]/S],y=z-ex;ex+=K[0]*y;ev+=K[1]*y;P=[P[0]*(1-K[0]),P[1]*(1-K[0]),P[2]-K[1]*P[1]];n++}
   if(k%10===0){err.push([k/60,x-ex]);band.push([k/60,Math.sqrt(P[0])])}
   const a=q*Math.sin(k/200);x+=v*dt+a*dt*dt/2;v+=a*dt;ex+=ev*dt
   const Q=q*q*3e3;P=[P[0]+2*dt*P[1]+dt*dt*P[2]+Q*dt**3/3,P[1]+dt*P[2]+Q*dt*dt/2,P[2]+Q*dt]
  }
  return {err,band,n,sx:Math.sqrt(P[0]),sv:Math.sqrt(P[2])}
 }
 sliders('#mnFixVars',[['Error of one measurement (m)',5,1000,5,300],['Minutes between measurements',5,240,5,30],['Unknown push (millionths of a m/s²)',0,50,1,3]],(noise,gap,push)=>{
  const r=track(noise,gap,push),top=1,cl=v=>Math.max(-top,Math.min(top,v/1000))
  plotChart('#mnFix',[['Error',r.err.map(([t,e])=>[t,cl(e)]),'red'],['Claimed',r.band.map(([t,b])=>[t,cl(b)]),'neg'],['',[[0,0],[0,0]],'paper'],['',r.band.map(([t,b])=>[t,cl(-b)]),'neg']],[0,24,-top,top],'Hours of tracking','Error of the estimated position (km)')
  $('#mnFixRead').textContent='After '+r.n+' measurements the filter claims a position good to '+commas(r.sx)+' m and a speed good to '+round(r.sv*1000,1)+' mm/s. '+(r.sx<noise?'That is better than any single measurement.':'The measurements are too rare to beat the unknown push.')
 })

 // An altitude estimate that throws away surprising measurements.
 function altitude(rim,limit){
  const truth=[],est=[];let e=9300-rim,thrown=0,gap=0
  for(let t=0;t<=320;t++){
   const h=9400-30*t-(t<120?rim:0);if(Math.abs(h-e)<limit)e+=.25*(h-e);else thrown++
   e-=30;truth.push([t,h/1000]);est.push([t,e/1000]);if(e<=0){gap=h;break}
  }
  return {truth,est,thrown,gap}
 }
 sliders('#mnRejectVars',[['Height of the crater rim (m)',0,4000,100,3000],['Largest surprise the filter accepts (m)',200,5000,100,1000]],(rim,limit)=>{
  const r=altitude(rim,limit)
  plotChart('#mnReject',[['True height',r.truth.map(([t,h])=>[t,Math.max(0,h)]),'neg'],['Computer',r.est.map(([t,h])=>[t,Math.max(0,h)]),'red']],[0,320,0,10],'Time (s)','Height above the ground (km)')
  const gap=r.gap
  $('#mnRejectRead').textContent=gap>150?'The computer believes that it has landed while the ship is still '+round(gap/1000,1)+' km up. It rejected '+r.thrown+' correct measurements. The ship hovers there until its propellant runs out.':'The filter follows the jump and lands with the ground where it expects it.'+(r.thrown?' It rejected '+r.thrown+' measurements on the way.':'')+(limit>3500?' But with so wide a limit, one bad echo would be believed as well.':'')
 })

 sliders('#mnLoiVars',[['Speed far from the Moon (m/s)',600,1400,10,850],['Height of the pass (km)',50,1000,10,110],['Braking burn (m/s)',0,1200,5,300]],(vi,h,dv)=>{
  const r=Rm+h*1000,vp=Math.sqrt(vi*vi+2*muM/r),v=vp-dv,E=v*v/2-muM/r,e=r*v*v/muM-1,vc=Math.sqrt(muM/r),low=v<vc,ra=E<0?-muM/E-r:Infinity,s=Math.min(60,130/Math.max(1.2,(E<0?Math.max(ra,r):6*Rm)/Rm))/Rm,cx=E<0&&ra>2*r?390:310,cy=160
  let d='';const a=Math.abs(e);for(let i=0;i<=240;i++){const f=-Math.PI+i*Math.PI/120,q=1+e*Math.cos(f);if(q<=.05)continue;const rr=r*(1+e)/q;if(rr>9*Rm&&E>=0||rr>40*Rm)continue;d+=(d?'L':'M')+(cx+s*rr*Math.cos(f)).toFixed(1)+' '+(cy-s*rr*Math.sin(f)).toFixed(1)}
  $('#mnLoi').innerHTML='<circle cx="'+cx+'" cy="160" r="'+(s*Rm).toFixed(1)+'" fill="var(--soft)" stroke="var(--ink)"/><path d="'+d+'" fill="none" stroke="var(--red)" stroke-width="3"/><circle cx="'+(cx+s*r).toFixed(1)+'" cy="160" r="6" fill="var(--neg)"/>'
  $('#mnLoiRead').textContent='At the pass the ship moves at '+commas(vp)+' m/s. '+(E>=0?'After the burn it is still faster than the escape speed of '+commas(Math.SQRT2*vc)+' m/s and leaves the Moon. It needs at least '+commas(vp-Math.SQRT2*vc)+' m/s.':low&&ra<Rm?'Too much braking. The orbit meets the surface on the far side.':'Captured. Orbit from '+commas((Math.min(r,ra)-Rm)/1000)+' to '+commas((Math.max(r,ra)-Rm)/1000)+' km, once around in '+long(2*Math.PI*Math.sqrt((-muM/2/E)**3/muM)/3600)+'. A circle would need a burn of '+commas(vp-vc)+' m/s.')
 })

 // Mass sent toward the Moon for two ways of landing the same crew.
 const grow=(pay,dv,ve,e)=>{const R=Math.exp(dv/ve),k=e/(1-e),d=1-k*(R-1);return d>.02?pay*R/d:Infinity}
 sliders('#mnModesVars',[['Capsule that returns to Earth (t)',3,12,.5,6],['Cabin of the small lander (t)',1,6,.1,2.2],['Specific impulse of all engines (s)',290,450,5,314],['Tanks and engines (% of a stage)',6,20,1,12]],(cap,cab,isp,ep)=>{
  const ve=isp*g0,e=ep/100,up=grow(cap,1900+950,ve,e),direct=grow(up,900+2150,ve,e),asc=grow(cab,1900,ve,e),land=grow(asc,2150,ve,e),home=grow(cap,950,ve,e),lor=grow(home+land,900,ve,e)-0
  const top=Math.max(isFinite(direct)?direct:lor*2,lor),w=v=>Math.max(2,Math.min(440,440*v/top))
  $('#mnModes').innerHTML=svgTag(10,44,'One ship lands')+'<rect x="150" y="22" width="'+w(isFinite(direct)?direct:top)+'" height="34" fill="var(--neg)"/>'+svgTag(10,104,'Small lander')+'<rect x="150" y="82" width="'+w(lor).toFixed(1)+'" height="34" fill="var(--red)"/><rect x="150" y="82" width="'+w(land).toFixed(1)+'" height="34" fill="var(--ink)" opacity=".45"/>'+svgTag(150,144,'Dark part: the lander itself, with its propellant','muted')
  $('#mnModesRead').textContent=(isFinite(direct)?'If the whole ship lands, '+round(direct,0)+' t must leave the Earth for the Moon.':'If the whole ship lands, no size of rocket is enough with these tanks.')+(isFinite(lor)?' With a small lander it is '+round(lor,0)+' t, of which '+round(land,0)+' t are the lander. ':' ')+(isFinite(direct)&&isFinite(lor)?(lor<direct?'Leaving the return ship in orbit saves '+round(100*(1-lor/direct),0)+'%.':'Here the lander is so heavy that nothing is saved.')+' A rocket that sends 45 t would need '+Math.ceil(direct/45)+(direct>45?' launches':' launch')+' for the first plan and '+Math.ceil(lor/45)+' for the second.':'')
 })

 const targets=[['Moon',384400e3],['Mars at its closest',55e9],['Mars at its farthest',401e9],['Jupiter',780e9],['Pluto',5.5e12]]
 let targetNo=0,linkV=[20,.6,34]
 function showLink(){
  const [P,dt,dr]=linkV,[name,d]=targets[targetNo],lam=.0357,G=x=>.6*(Math.PI*x/lam)**2,db=x=>10*Math.log10(x),loss=(4*Math.PI*d/lam)**2,Pr=P*G(dt)*G(dr)/loss,rate=Pr/(1.38e-23*25)/2.5,beam=70*lam/dt
  const items=[['Transmitter',db(P)],['Dish on the ship',db(G(dt))],['Distance',-db(loss)],['Dish on the Earth',db(G(dr))]],Y=v=>30+(v-60)/-300*220;let x=30,level=0,g=''
  items.forEach(([n,v])=>{const a=Y(Math.max(level,level+v)),b=Y(Math.min(level,level+v));g+='<rect x="'+x+'" y="'+a.toFixed(1)+'" width="110" height="'+Math.max(3,b-a).toFixed(1)+'" fill="var(--'+(v<0?'red':'neg')+')"/>'+svgTag(x+55,v<0?b+20:a-6,(v>0?'+':'−')+round(Math.abs(v),0),'ink','middle')+svgTag(x+55,310,n==='Dish on the ship'?'Ship dish':n==='Dish on the Earth'?'Earth dish':n,'muted','middle');level+=v;x+=145})
  $('#mnLink').innerHTML=g
  $('#mnLinkRead').textContent=name+': the Earth dish collects '+Pr.toExponential(1).replace('e-',' × 10⁻').replace(/⁻(\d+)/,(m,k)=>'⁻'+[...k].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''))+' watts. That can carry about '+(rate>1e9?round(rate/1e9,1)+' billion':rate>1e6?round(rate/1e6,1)+' million':rate>1e3?round(rate/1e3,1)+' thousand':round(rate,1))+' bits per second'+(rate>1e9?' in theory, far more than the radio’s share of the spectrum allows':'')+'. The beam is '+round(beam,2)+'° wide, so the ship must point its dish to within about '+round(beam/4,2)+'°.'
 }
 sliders('#mnLinkVars',[['Transmitter power (W)',1,200,1,20],['Dish on the ship (m)',.1,4,.1,.6],['Dish on the Earth (m)',10,70,1,34]],(...v)=>{linkV=v;showLink()})
 bank('#mnLinkPick',targets.map(t=>t[0]),i=>{targetNo=i;showLink()})

 sliders('#mnNightVars',[['Mass that stores heat (kg)',10,500,10,100],['Heat leak (W for each degree)',.01,2,.01,.3],['Heat supplied (W)',0,200,1,0],['Battery (Wh per kg)',100,300,10,180]],(m,k,P,B)=>{
  const C=m*900,out=[];let T=293,cold=null;for(let h=0;h<=354;h++){out.push([h,T]);if(T<253&&cold===null)cold=h;T+=(P-k*(T-95))*3600/C*(1)}
  const end=out[354][1],need=k*(253-95)
  plotChart('#mnNight',[['Temperature',out.map(([h,v])=>[h,Math.min(399,Math.max(60,v))]),'red'],['Electronics limit',[[0,253],[354,253]],'neg']],[0,354,50,400],'Hours of darkness','Temperature (K)')
  $('#mnNightRead').textContent=(cold===null?'It survives the night and ends at '+round(end,0)+' K.':'It falls below the limit after '+long(cold)+' and ends at '+round(end,0)+' K.')+' Holding the limit takes '+round(need,0)+' W without pause. '+(P?'Batteries for '+round(P,0)+' W all night would weigh '+commas(P*354/B/.8)+' kg.':'No heat is supplied now.')
 })

 // Powered descent from orbit: Sandpiper, 15 t, specific impulse 311 s.
 function descend(T,F){
  let h=15000,v=1695,w=0,m=15000,t=0,x=0,dv=0,peak=0,low=15000,path=[[0,15]],sat=0
  const ve=311*g0,dt=.5
  while(t<T-1){
   const go=T-t,g=muM/(Rm+h)**2-v*v/(Rm+h),ax=(18-v)/go,ah=6*(150-h)/go**2-(2*-5+4*w)/go,ay=ah+g;let a=Math.hypot(ax,ay),k=1
   peak=Math.max(peak,a*m);if(a*m>F){k=F/(a*m);sat+=dt}
   v+=ax*k*dt;w+=(ay*k-g)*dt;h+=w*dt;x+=v*dt;m*=Math.exp(-a*k*dt/ve);dv+=a*k*dt;t+=dt;low=Math.min(low,h)
   if(Math.round(t/dt)%10===0)path.push([x/1000,h/1000]);if(h<=0)break
  }
  path.push([x/1000,Math.max(0,h/1000)])
  return {dv,peak,low,h,v,w,m,x,t,path,sat}
 }
 sliders('#mnGuideVars',[['Time for the descent (s)',300,1100,10,900],['Greatest thrust (kN)',25,70,1,45]],(T,F)=>{
  const r=descend(T,F*1000),used=15000-r.m,ok=r.h>60&&Math.abs(r.v-18)<12&&r.low>50,over=used>8400
  plotChart('#mnGuide',[['Path',r.path,'red']],[0,Math.max(500,Math.ceil(r.x/1e5)*100),0,16],'Distance flown (km)','Height (km)')
  $('#mnGuideRead').textContent=(ok?'It arrives 150 m above the site after '+commas(r.t)+' s. ':'It does not arrive. The engine cannot give the thrust that this plan asks for, and the ship reaches '+(r.h<=0?'the ground':'the end')+' at '+commas(r.v)+' m/s. ')+'Speed change used '+commas(r.dv)+' m/s, propellant '+commas(used)+' of 8,400 kg. The plan asks for up to '+round(r.peak/1000,0)+' kN. '+(ok?(over?'The tanks would be empty before this.':'Left for the last meters: '+commas(8400-used)+' kg, or about '+commas((8400-used)/(r.m*1.622/(311*g0)))+' s of hovering.'):'Allow more time or a stronger engine.')
 })

 // The last 160 meters, flown by hand.
 let sim,frame,last
 const limits={down:3,side:1.2,tilt:6}
 const ground=x=>x>250&&x<400?-26*Math.sin(Math.PI*(x-250)/150)+(x<262||x>388?5:0):x>=400&&x<460?2.5+2.5*Math.sin(x*1.1):0
 function resetSim(){sim={x:0,h:160,u:18,v:-5,m:7070,fuel:600,tilt:0,want:0,power:27,t:0,over:false};stopSim();$('#mnLandTilt').value='0';$('#mnLandPower').value='27';$('#mnLandTiltValue').textContent='0°';$('#mnLandPowerValue').textContent='27%';drawSim();$('#mnLandRead').textContent='Lean back to slow down, stand upright to stop drifting, and use the engine to hold your height. Pass the crater and the boulders, then land on the plain.'}
 function stepSim(s,dt){
  s.tilt+=Math.max(-8*dt,Math.min(8*dt,s.want-s.tilt))
  const F=s.fuel>0&&s.power>0?45000*Math.max(.1,s.power/100):0,a=F/s.m,b=s.tilt*rad
  s.u-=a*Math.sin(b)*dt;s.v+=(a*Math.cos(b)-1.622)*dt;const burn=F/3050*dt;s.fuel=Math.max(0,s.fuel-burn);s.m-=burn;s.x+=s.u*dt;s.h+=s.v*dt;s.t+=dt
  if(s.h<=ground(s.x)){s.h=ground(s.x);s.over=true}
  return s
 }
 function verdict(s){
  const bad=[];if(-s.v>limits.down)bad.push('down at '+round(-s.v,1)+' m/s, over the limit of 3');if(Math.abs(s.u)>limits.side)bad.push('sliding sideways at '+round(Math.abs(s.u),1)+' m/s, over the limit of 1.2');if(Math.abs(s.tilt)>limits.tilt)bad.push('leaning '+round(Math.abs(s.tilt),0)+'°, over the limit of 6')
  const place=s.x>250&&s.x<400?'in the crater':s.x>=400&&s.x<460?'among the boulders':'on the plain';if(place!=='on the plain')bad.push(place)
  return bad.length?'Contact '+place+'. The landing failed: '+bad.join('; ')+'. Reset and try again.':'Contact on the plain at '+round(-s.v,1)+' m/s down and '+round(Math.abs(s.u),1)+' m/s sideways, with '+commas(s.fuel)+' kg of propellant left. The ship stands. Engine stop.'
 }
 function drawSim(){
  const s=sim,X=x=>20+580*x/760,Y=h=>250-h*1.2;let d='M20 '+Y(0);for(let x=0;x<=760;x+=4)d+='L'+X(x).toFixed(1)+' '+Y(ground(x)).toFixed(1)
  const left=s.fuel/(s.m*1.622/3050),fx=X(s.x),fy=Y(s.h),L=s.fuel>0&&s.power>0&&!s.over?8+s.power*.3:0
  $('#mnLand').innerHTML='<path d="'+d+'V316H20Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><g transform="translate('+fx.toFixed(1)+' '+(fy-3).toFixed(1)+') rotate('+(-s.tilt).toFixed(1)+')"><path d="M-6 0L0 '+L.toFixed(1)+'L6 0Z" fill="var(--red)"/><path d="M-9 -12H9V-4H-9ZM-6 -20H6V-12H-6ZM-9 -4L-14 3M9 -4L14 3" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/></g>'+svgTag(30,278,'Height '+round(Math.max(0,s.h),0)+' m')+svgTag(30,304,'Down '+round(-s.v,1)+' m/s',-s.v>limits.down&&s.h<20?'red':'ink')+svgTag(592,278,'Forward '+round(s.u,1)+' m/s','ink','end')+svgTag(592,304,'Hover time '+round(left,0)+' s',left<30?'red':'ink','end')
 }
 function stopSim(){if(frame)cancelAnimationFrame(frame);frame=0;$('#mnLandGo').textContent='Start the landing'}
 function runSim(now){
  const gap=Math.min(.1,(now-last)/1000);last=now
  for(let i=0;i<4&&!sim.over;i++)stepSim(sim,gap/4)
  drawSim()
  if(sim.over||sim.x>760||sim.h>210||sim.x<-15){stopSim();$('#mnLandRead').textContent=sim.over?verdict(sim):sim.h>210?'You are climbing away from the Moon. Use less engine.':'You left the landing area. Kill the forward speed earlier by leaning back.';sim.over=true;return}
  frame=requestAnimationFrame(runSim)
 }
 range($('#mnLandVars'),'mnLandPower','Engine',0,100,1,27,v=>{sim.power=v},v=>v+'%')
 range($('#mnLandVars'),'mnLandTilt','Lean back (+) or forward (−)',-30,30,1,0,v=>{sim.want=v},v=>v+'°')
 $('#mnLandGo').onclick=()=>{if(frame){stopSim();return}if(sim.over)resetSim();last=performance.now();$('#mnLandGo').textContent='Pause';$('#mnLandRead').textContent='Flying.';frame=requestAnimationFrame(runSim)}
 $('#mnLandReset').onclick=resetSim
 resetSim()
 addEventListener('pagehide',stopSim)

 // Will the lander tip over its downhill foot?
 sliders('#mnLegsVars',[['Speed down (m/s)',0,5,.1,1.5],['Speed sideways, downhill (m/s)',0,3,.1,.5],['Slope (°)',0,25,1,6],['Feet from the axis (m)',1,6,.1,4],['Balance point above the ground (m)',1,8,.1,3]],(v,u,slope,w,h)=>{
  const g=1.622,L=Math.hypot(w,h),tip=Math.atan2(w,h)/rad,rise=L*(1-Math.cos(Math.max(0,tip-slope)*rad)),turn=.75*(u*h/L)**2/2,ok=tip>slope&&turn<g*rise,stroke=v*v/(2*(4*g)),s=22
  const cx=310,cy=235,X=(a,b)=>[cx+s*(a*Math.cos(slope*rad)+b*Math.sin(slope*rad)),cy+s*(a*Math.sin(slope*rad)-b*Math.cos(slope*rad))],P=(a,b)=>X(a,b).map(n=>n.toFixed(1)).join(' ')
  $('#mnLegs').innerHTML='<path d="M'+P(-14,0)+'L'+P(14,0)+'" stroke="var(--muted)" stroke-width="3"/><path d="M'+P(-w,0)+'L'+P(-1.5,h)+'L'+P(1.5,h)+'L'+P(w,0)+'" fill="none" stroke="var(--ink)" stroke-width="4"/><path d="M'+P(-1.7,h-.8)+'L'+P(1.7,h-.8)+'L'+P(1.7,h+1.4)+'L'+P(-1.7,h+1.4)+'Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>'+(()=>{const q=X(0,h);return svgArrow(q[0],q[1],q[0],q[1]+70)+'<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="6" fill="var(--red)"/>'})()
  $('#mnLegsRead').textContent=(tip<=slope?'It falls over even if it lands without moving.':ok?'It stays upright.':'It tips over its downhill foot.')+' At rest it would stand on slopes up to '+round(tip,0)+'°. The legs must give way by '+round(stroke,2)+' m to stop the fall at 4 lunar g.'+(ok&&turn>.6*g*rise?' There is little margin left.':'')
 })

 // Relative motion near a circular orbit 110 km above the Moon (Clohessy–Wiltshire).
 sliders('#mnMeetVars',[['Start behind the target (km)',1,60,1,28],['Start below the target (km)',0,30,1,15],['Time to meet (minutes)',10,110,1,45]],(back,below,T)=>{
  const r=Rm+110e3,n=Math.sqrt(muM/r**3),t=T*60,x0=-below*1000,y0=-back*1000,s=Math.sin(n*t),c=Math.cos(n*t),u0=0,w0=-1.5*n*x0
  // Position after time t is A(x0,y0) + B(vx,vy); solve B v = −A.
  const A=[(4-3*c)*x0,6*(s-n*t)*x0+y0],B=[[s/n,2*(1-c)/n],[-2*(1-c)/n,(4*s-3*n*t)/n]],det=B[0][0]*B[1][1]-B[0][1]*B[1][0],vx=(-A[0]*B[1][1]+A[1]*B[0][1])/det,vy=(-A[1]*B[0][0]+A[0]*B[1][0])/det
  const at=q=>{const S=Math.sin(n*q),C=Math.cos(n*q);return [(4-3*C)*x0+S/n*vx+2*(1-C)/n*vy,6*(S-n*q)*x0+y0-2*(1-C)/n*vx+(4*S-3*n*q)/n*vy]}
  const ex=3*n*s*x0+c*vx+2*s*vy,ey=-6*n*(1-c)*x0-2*s*vx+(4*c-3)*vy,d1=Math.hypot(vx-u0,vy-w0),d2=Math.hypot(ex,ey)
  const pts=Array.from({length:61},(_,i)=>at(t*i/60)).map(([a,b])=>[b/1000,a/1000]),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x1=Math.max(5,...xs)+2,xa=Math.min(...xs)-3,ya=Math.min(-5,...ys)-3,yb=Math.max(5,...ys)+3
  plotChart('#mnMeet',[['Path',pts,'red']],[xa,x1,ya,yb],'Ahead of the target (km)','Above the target (km)',[[0,0,'target','neg'],[-back,-below,'start','ink']])
  $('#mnMeetRead').textContent='First burn '+round(d1,1)+' m/s, braking at the target '+round(d2,1)+' m/s, together '+round(d1+d2,1)+' m/s. One orbit takes '+round(2*Math.PI/n/60,0)+' minutes.'+(ey*0+d1+d2>150?' That is wasteful. Allow another time.':'')
 })

 // Entry at lunar-return speed with a rolling capsule, lift-to-drag 0.3.
 const rho=h=>h<11000?1.225*(1-2.2558e-5*h)**4.2559:h<86000?.3639*Math.exp(-(h-11000)/6550):.3639*Math.exp(-75000/6550)*Math.exp(-(h-86000)/6000)
 function come(ang,first,then){
  let v=11000,g=-ang*rad,h=122000,x=0,t=0,peak=0,path=[],phase=0,why='down',sec=0,before=0
  while(t<2500){
   const q=.5*rho(h)*v*v/370,gr=muE/(Re+h)**2,tot=q*1.044/g0;if(tot>peak)peak=tot
   if(phase===0&&tot>2)phase=1;if(phase===1&&tot<before)phase=2;before=tot
   const l=.3*(phase===1?1:Math.cos((phase?then:first)*rad))
   v+=(-q-gr*Math.sin(g))*.2;g+=(q*l/v+(v/(Re+h)-gr/v)*Math.cos(g))*.2;h+=v*Math.sin(g)*.2;x+=v*Math.cos(g)*.2*Re/(Re+h);t+=.2
   if(Math.round(t*5)%15===0)path.push([x/1000,h/1000]);if(h<10000||v<250)break;if(h>123000){why='skip';break}
  }
  path.push([x/1000,Math.max(0,h/1000)]);return {peak,path,x,why,v,t}
 }
 sliders('#mnReturnVars',[['Entry angle (°)',4.5,9,.1,6.4],['Roll until the push reaches 2 g (°)',0,180,5,0],['Roll after the peak (°)',0,180,5,0]],(a,f,b)=>{
  const r=come(a,f,b),far=Math.min(9000,Math.max(2000,Math.ceil(r.x/1000)*1000))
  plotChart('#mnReturn',[['Path',r.path.filter(p=>p[0]<=far),'red']],[0,far,0,130],'Distance flown (km)','Height (km)')
  $('#mnReturnRead').textContent=(r.why==='skip'?'It leaves the atmosphere again at '+round(r.v/1000,1)+' km/s. '+(r.v>7900?'The crew faces a long orbit with little air and power.':'It will come back far from the ships.'):'It comes down '+commas(r.x/1000)+' km from the entry point.')+' Greatest deceleration '+round(r.peak,1)+' g. '+(r.peak>10?'Too much for a crew.':r.why==='skip'?'Point the lift down for a while to stay in.':r.peak>7?'Hard, as on the return of an early lunar flight.':'A good ride.')
 })

 const worlds=[['Moon',1.62,0,1.68,'No air. The engine must remove all the speed.'],['Mars',3.71,.016,3.55,'Air that is thick enough to burn you and too thin to stop you.'],['Venus',8.87,65,7.33,'The air is so dense that a small parachute, or even a disk, is enough. The ground is at 735 K.'],['Titan',1.35,5.4,1.8,'Dense, cold air and weak gravity. A descent takes hours, and a small helicopter flies easily.'],['Europa',1.31,0,1.43,'No air, and intense radiation from Jupiter’s belts.'],['Mercury',3.7,0,3,'No air, stronger gravity and a scorching or freezing surface.'],['A 500 m asteroid',6e-5,0,.0002,'Almost no gravity. Landing is docking, and the danger is bouncing off.']]
 let worldNo=1,worldV=[1000,15]
 function showWorld(){
  const [m,dia]=worldV,[name,g,rh,vo,text]=worlds[worldNo],shell=.0045*m+1.5,v0=rh?Math.min(vo*1000,Math.sqrt(2*m*g/(rh*1.4*shell))):vo*1000,A=Math.PI*dia*dia/4,v1=rh?Math.min(v0,Math.sqrt(2*m*g/(rh*(1.4*shell+.6*A)))):vo*1000,dv=v1*(rh?1.15:1.2)+(g>.01?60*g/1.62**.5*.3:.1),rows=[['Orbital speed',vo*1000],['After braking in air',v0],['Under the parachute',v1]],W=v=>330*Math.max(0,Math.log10(Math.max(v,.1))+1)/5
  $('#mnWorlds').innerHTML=rows.map(([n,v],i)=>svgTag(10,40+i*48,n)+'<rect x="190" y="'+(20+i*48)+'" width="'+Math.max(2,W(v)).toFixed(1)+'" height="28" fill="var(--'+['muted','neg','red'][i]+')"/>'+svgTag(198+W(v),40+i*48,(v<10?round(v,1):commas(v))+' m/s')).join('')
  $('#mnWorldsRead').textContent=name+': '+text+' Surface gravity '+(g<.01?'0.00006':round(g,2))+' m/s². '+(rh?v1<8?'Under the parachute it lands at '+round(v1,1)+' m/s, which legs or a cushion can take.':'The parachute leaves '+commas(v1)+' m/s. Rockets, or something cleverer, must do the rest.':'A parachute is useless. Engines need about '+(dv<5?round(dv,1):commas(dv))+' m/s with a margin.')
 }
 sliders('#mnWorldsVars',[['Mass of the lander (kg)',100,20000,100,1000],['Parachute diameter (m)',0,30,1,15]],(...v)=>{worldV=v;showWorld()})
 bank('#mnWorldsPick',worlds.map(w=>w[0]),i=>{worldNo=i;showWorld()},1)

 const calls=[
  ['Powered descent, 10 km up. The computer shows a program alarm. The code means “no free memory, low-priority jobs dropped”. Attitude, speed and height all look right.',['Abort at once. An alarm is an alarm','Go, as long as the alarm does not come continuously and guidance stays good','Switch the computer off and on'],1,'The team had met this in a simulation weeks before, aborted wrongly and then written down which alarms allow a landing. The preparation, and not quick wit, saved the landing.'],
  ['Thirty-six seconds after launch all three fuel cells drop out and the telemetry turns to nonsense. The rocket flies straight on.',['Abort now','Ask the crew to move one switch that puts the signal electronics on its backup supply','Wait for a full diagnosis'],1,'The rocket had its own computer and was fine. A young controller remembered the pattern from a test a year earlier. Know which system flies the vehicle and which only reports on it.'],
  ['Fifty-six hours out, one oxygen tank reads empty and the other is falling. Two of three fuel cells are dead. The crew reports a bang and gas streaming into space.',['Assume a faulty sensor, since four failures at once are unlikely','Shut the valves to the dead cells, move the crew to the lander and plan the way home around the Moon','Fire the main engine to come straight back'],1,'Many strange readings with one simple cause are more likely than many failures. The bang and the gas were independent evidence. The main engine sat beside the explosion, so nobody trusted it.'],
  ['During the braking burn the radar height suddenly differs from the computed height by 3 km. The ship has just crossed the edge of a large crater.',['Let the software ignore the radar, because it jumped','Compare the jump with the map before deciding which to believe','Trust the radar always'],1,'A jump can be a fault or the terrain. In 2023 a lander rejected its good radar for this reason, and it believed that it had landed while it was 5 km up.'],
  ['The burn that lowers the orbit should last 84 seconds. The unit that measures acceleration shows zero from the start.',['Let the burn continue until the unit shows the right speed','Stop on a clock limit and find out why','Double the thrust'],1,'In 2023 a probe burned for 127 seconds because its measuring unit was never switched on. Every burn needs a second, independent reason to stop.'],
  ['Two hours before landing you learn that the laser altimeter gives noisy heights. The cameras work. The propellant would allow four more orbits.',['Land now, the crew is ready','Use the orbits to test a fallback, and land only if it meets the written limits','Land with the laser and hope'],1,'Time in orbit is one of the few things you have. Two commercial landers reached the surface with weak altimetry in 2024 and 2025, and both fell on their sides.'],
  ['The surface crew is two hours behind. They want to skip the check of the hatch seal before ascent to catch the rendezvous window.',['Agree, the window matters more','Refuse. There is another window in two hours, and a leak has no second chance','Let them decide alone'],1,'Compare what can be repeated with what cannot. An orbiting ship comes by again. The people on the surface feel the pressure of time most and see the whole picture least.'],
  ['Your own console shows a small, steady rise in cabin pressure that nobody else mentions. The flight director is polling for the burn. It is your turn.',['Say “Go” and mention it later','Say “No-go” or “Hold”, give the number and what you need','Stay silent until you are sure'],1,'State the fact, the limit and your request. A poll is made for this. If you turn out to be wrong, good teams thank you and move on.']
 ]
 let callNo=0
 function showCall(){
  const c=calls[callNo]
  $('#mnConsole').textContent=c[0]
  bank('#mnConsolePick',c[1],i=>{$('#mnConsoleRead').textContent=(i===c[2]?'Good call. ':'Think again. ')+c[3]},-1)
  $('#mnConsoleRead').textContent='The loop is quiet. What do you say?'
 }
 $('#mnConsoleNext').onclick=()=>{callNo=(callNo+1)%calls.length;showCall()}
 showCall()

 practice('#mnPractice',[
  ['What is the speed of a circular orbit 100 km above the Moon? (μ = 4.903 × 10¹² m³/s², radius 1,737 km)','m/s',1634,4,'√(μ/r), with r from the Moon’s center.','√(4.903 × 10¹² / 1.837 × 10⁶) = 1,634.'],
  ['How long does one turn at that height take?','minutes',117.7,1,'2πr divided by the speed.','2π × 1,837,000 / 1,634 = 7,064 s, or 117.7 minutes.'],
  ['A ship 300 km above the Earth moves at 7,730 m/s. It speeds up to 10,840. What Δv is that?','m/s',3110,5,'Subtract.','10,840 − 7,730 = 3,110.'],
  ['A radio signal goes to the Moon, 384,400 km away, and back. How long does that take?','seconds',2.56,.03,'Twice the distance over 299,792 km/s.','768,800 / 299,792 = 2.56.'],
  ['A lander of 7,000 kg hovers above the Moon (1.62 m/s²). What thrust does it need?','kilonewtons',11.34,.1,'Mass times gravity.','7,000 × 1.62 = 11,340 N.'],
  ['Its engine throws gas at 3,050 m/s. How much propellant does hovering use each second?','kilograms',3.72,.05,'Thrust divided by exhaust speed.','11,340 / 3,050 = 3.72.'],
  ['It falls at 5 m/s from 40 m up and must stop at the ground. What deceleration is needed?','m/s²',.3125,.01,'v²/(2h).','25 / 80 = 0.31.'],
  ['A lander has Δv of 2,500 m/s and an exhaust speed of 3,050 m/s. What mass ratio does it need?','(a pure number)',2.27,.02,'e to the power Δv/v.','e^0.820 = 2.27.'],
  ['The distance to a ship doubles. By what factor does the received radio power fall?','times',4,.01,'Inverse square law.','2² = 4.'],
  ['Two measurements of the same distance have errors of 30 m and 40 m. What is the error of their best combination?','meters',24,.2,'1/σ² adds up.','1/900 + 1/1,600 = 1/576, and √576 = 24.'],
  ['A battery must give 40 W for 354 hours. How much energy is that?','kilowatt-hours',14.16,.1,'Power times time.','40 × 354 = 14,160 Wh.'],
  ['A point on the lunar equator turns through 360° in 27.32 days. How far does the ground move under an orbit during one turn of 118 minutes?','degrees',1.08,.02,'Multiply 360° by the ratio of the times.','360 × 0.0819 / 27.32 = 1.08.']
 ])
})();
